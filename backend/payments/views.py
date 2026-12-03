import requests
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from rest_framework.permissions import AllowAny, IsAuthenticated

from orders.models import Order
from orders.permissions import IsBuyer
from .models import Payment
from .mpesa import stk_push
from django.shortcuts import get_object_or_404


class InitiatePaymentSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    phone_number = serializers.CharField(max_length=15)


class InitiatePaymentView(APIView):
    permission_classes = [IsBuyer]

    def post(self, request):
        serializer = InitiatePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order_id = serializer.validated_data["order_id"]
        phone = serializer.validated_data["phone_number"]

        try:
            order = Order.objects.get(pk=order_id, buyer=request.user)
        except Order.DoesNotExist:
            return Response({"detail": "Order not found."}, status=404)

        if order.status != "confirmed":
            return Response(
                {"detail": "Only a confirmed order can be paid."}, status=400
            )

        payment, created = Payment.objects.get_or_create(
            order=order,
            defaults={"amount": order.total_amount, "phone_number": phone},
        )
        if payment.status in ("held", "released"):
            return Response({"detail": "This order is already paid."}, status=400)

        payment.phone_number = phone
        payment.status = Payment.Status.PENDING
        payment.save()

        try:
            result = stk_push(phone, payment.amount, order.id)
        except requests.RequestException:
            return Response(
                {"detail": "Could not reach M-Pesa. Please try again."}, status=502
            )

        if result.get("ResponseCode") == "0":
            payment.checkout_request_id = result["CheckoutRequestID"]
            payment.save()
            return Response(
                {
                    "detail": "Check your phone and enter your M-Pesa PIN.",
                    "payment_id": payment.id,
                }
            )

        payment.status = Payment.Status.FAILED
        payment.save()
        message = result.get("errorMessage") or result.get(
            "ResponseDescription", "Payment request failed."
        )
        return Response({"detail": message}, status=400)

class MpesaCallbackView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        callback = request.data.get("Body", {}).get("stkCallback", {})
        checkout_id = callback.get("CheckoutRequestID")
        result_code = callback.get("ResultCode")
        reply = {"ResultCode": 0, "ResultDesc": "Accepted"}

        with transaction.atomic():
            try:
                payment = Payment.objects.get(checkout_request_id=checkout_id)
            except Payment.DoesNotExist:
                return Response(reply)

            if payment.status != Payment.Status.PENDING:
                return Response(reply)

            if result_code == 0:
                items = callback.get("CallbackMetadata", {}).get("Item", [])
                details = {item["Name"]: item.get("Value") for item in items}
                payment.status = Payment.Status.HELD
                payment.mpesa_receipt = details.get("MpesaReceiptNumber", "")
            else:
                payment.status = Payment.Status.FAILED
            payment.save()

        return Response(reply)

class PaymentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):
        user = request.user
        if user.role == "admin":
            orders = Order.objects.all()
        elif user.role == "producer":
            orders = Order.objects.filter(listing__producer=user)
        else:
            orders = Order.objects.filter(buyer=user)

        order = get_object_or_404(orders, pk=order_id)
        payment = Payment.objects.filter(order=order).first()

        if payment is None:
            return Response({"order_id": order.id, "payment_status": "not_started"})

        return Response(
            {
                "order_id": order.id,
                "payment_status": payment.status,
                "amount": payment.amount,
                "mpesa_receipt": payment.mpesa_receipt,
            }
        )
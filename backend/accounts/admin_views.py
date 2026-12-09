from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .permissions import IsAdminRole

from django.db.models import Sum

from orders.models import Dispute, Order, SellerReport
from payments.models import Payment
from django.db import transaction

class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id", "username", "email", "role", "phone_number", "id_number",
            "location", "is_approved", "is_active", "date_joined",
        ]
        read_only_fields = fields


class PendingProducersView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        return User.objects.filter(
            role=User.Role.PRODUCER, is_approved=False
        ).order_by("date_joined")


class ApproveProducerView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        producer = get_object_or_404(User, pk=pk, role=User.Role.PRODUCER)
        if producer.is_approved:
            return Response(
                {"detail": "This producer is already approved."}, status=400
            )
        producer.is_approved = True
        producer.save()
        return Response(AdminUserSerializer(producer).data)


class SuspendUserView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user.role == User.Role.ADMIN:
            return Response(
                {"detail": "Administrator accounts cannot be suspended."}, status=400
            )
        if not user.is_active:
            return Response(
                {"detail": "This account is already suspended."}, status=400
            )
        user.is_active = False
        user.save()
        return Response(AdminUserSerializer(user).data)



class ReactivateUserView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user.is_active:
            return Response(
                {"detail": "This account is already active."}, status=400
            )
        user.is_active = True
        user.save()
        return Response(AdminUserSerializer(user).data)



class DashboardStatsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        held = Payment.objects.filter(status=Payment.Status.HELD)
        released = Payment.objects.filter(status=Payment.Status.RELEASED)

        data = {
            "producers": User.objects.filter(role=User.Role.PRODUCER).count(),
            "pending_producers": User.objects.filter(
                role=User.Role.PRODUCER, is_approved=False
            ).count(),
            "buyers": User.objects.filter(role=User.Role.BUYER).count(),
            "orders": Order.objects.count(),
            "payments_held": held.count(),
            "amount_held": held.aggregate(total=Sum("amount"))["total"] or 0,
            "payments_released": released.count(),
            "amount_released": released.aggregate(total=Sum("amount"))["total"] or 0,
        }
        return Response(data)



class ResolveDisputeView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        dispute = get_object_or_404(Dispute, pk=pk)
        if dispute.status != Dispute.Status.OPEN:
            return Response(
                {"detail": "This dispute is already resolved."}, status=400
            )

        outcome = request.data.get("outcome")
        if outcome not in ("release", "refund"):
            return Response(
                {"detail": "Outcome must be 'release' or 'refund'."}, status=400
            )

        order = dispute.order
        payment = order.payment
        if payment.status != Payment.Status.HELD:
            return Response(
                {"detail": "Only a held payment can be settled."}, status=400
            )

        with transaction.atomic():
            if outcome == "release":
                order.status = Order.Status.FULFILLED
                payment.status = Payment.Status.RELEASED
            else:
                order.status = Order.Status.CANCELLED
                payment.status = Payment.Status.REFUNDED
            order.save()
            payment.save()
            dispute.status = Dispute.Status.RESOLVED
            dispute.save()

        return Response(
            {
                "dispute": dispute.id,
                "outcome": outcome,
                "order_status": order.status,
                "payment_status": payment.status,
            }
        )


class SellerReportSerializer(serializers.ModelSerializer):
    reporter_name = serializers.CharField(source="reporter.username", read_only=True)
    seller_name = serializers.CharField(source="seller.username", read_only=True)

    class Meta:
        model = SellerReport
        fields = ["id", "reporter_name", "seller_name", "reason", "reviewed", "created_at"]
        read_only_fields = fields


class SellerReportListView(generics.ListAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = SellerReportSerializer
    queryset = SellerReport.objects.select_related("reporter", "seller").order_by(
        "reviewed", "-created_at"
    )


class AdminDisputeSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source="order.id", read_only=True)
    listing_name = serializers.CharField(source="order.listing.product_name", read_only=True)
    producer_name = serializers.CharField(source="order.listing.producer.username", read_only=True)
    buyer_name = serializers.CharField(source="raised_by.username", read_only=True)
    amount = serializers.CharField(source="order.total_amount", read_only=True)

    class Meta:
        model = Dispute
        fields = [
            "id", "order_id", "listing_name", "producer_name", "buyer_name",
            "amount", "reason", "status", "created_at",
        ]
        read_only_fields = fields


class DisputeListView(generics.ListAPIView):
    serializer_class = AdminDisputeSerializer
    permission_classes = [IsAdminRole]
    queryset = Dispute.objects.select_related(
        "order__listing__producer", "raised_by"
    ).order_by("status", "-created_at")
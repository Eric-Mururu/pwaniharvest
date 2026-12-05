from django.db import transaction
from django.utils import timezone
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.models import User
from listings.permissions import IsApprovedProducer
from payments.models import Payment

from .models import Dispute, Order, SellerReport
from .permissions import IsBuyer
from .serializers import OrderSerializer

from django.shortcuts import get_object_or_404
from rest_framework.views import APIView


class OrderViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user
        orders = Order.objects.select_related("listing", "buyer", "listing__producer")
        if user.role == User.Role.PRODUCER:
            return orders.filter(listing__producer=user)
        if user.role == User.Role.ADMIN:
            return orders
        return orders.filter(buyer=user)

    def get_permissions(self):
        if self.action in ("create", "cancel", "confirm_receipt", "dispute"):  # NEW: confirm_receipt added
            return [IsBuyer()]
        if self.action in ("accept", "reject", "deliver"):
            return [IsApprovedProducer()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(buyer=self.request.user)

    @action(detail=True, methods=["post"])
    def accept(self, request, pk=None):
        order = self.get_object()
        if order.status != Order.Status.PENDING:
            return Response({"detail": "Only pending orders can be accepted."}, status=400)
        with transaction.atomic():
            listing = order.listing
            if order.quantity_kg > listing.quantity_kg:
                return Response({"detail": "Not enough stock left for this order."}, status=400)
            listing.quantity_kg -= order.quantity_kg
            if listing.quantity_kg == 0:
                listing.is_available = False
            listing.save()
            order.status = Order.Status.CONFIRMED
            order.save()
        return Response(self.get_serializer(order).data)

    @action(detail=True, methods=["post"])
    def deliver(self, request, pk=None):
        order = self.get_object()

        if order.status != Order.Status.CONFIRMED:
            return Response(
                {"detail": "Only a confirmed order can be marked delivered."},
                status=400,
            )

        payment = getattr(order, "payment", None)
        if payment is None or payment.status != Payment.Status.HELD:
            return Response(
                {"detail": "The buyer's payment must be held before delivery."},
                status=400,
            )

        order.status = Order.Status.DELIVERED
        order.delivered_at = timezone.now()
        order.save()
        return Response(self.get_serializer(order).data)

    # NEW: the buyer's "I received my order" button (checks only for now)
    @action(detail=True, methods=["post"])
    def confirm_receipt(self, request, pk=None):
        order = self.get_object()

        if order.status != Order.Status.DELIVERED:
            return Response(
                {"detail": "Only a delivered order can be confirmed."},
                status=400,
            )

        payment = getattr(order, "payment", None)
        if payment is None or payment.status != Payment.Status.HELD:
            return Response(
                {"detail": "There is no held payment for this order."},
                status=400,
            )

        with transaction.atomic():
            order.status = Order.Status.FULFILLED
            order.save()
            payment.status = Payment.Status.RELEASED
            payment.save()

        return Response(self.get_serializer(order).data)

    def cancel_if_pending(self):
        order = self.get_object()
        if order.status != Order.Status.PENDING:
            return Response({"detail": "Only pending orders can be cancelled."}, status=400)
        order.status = Order.Status.CANCELLED
        order.save()
        return Response(self.get_serializer(order).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        return self.cancel_if_pending()

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        return self.cancel_if_pending()

    @action(detail=True, methods=["post"])
    def dispute(self, request, pk=None):
        order = self.get_object()

        if order.status != Order.Status.DELIVERED:
            return Response(
                {"detail": "You can only dispute an order that has been delivered."},
                status=400,
            )
        if order.disputes.filter(status=Dispute.Status.OPEN).exists():
            return Response(
                {"detail": "This order already has an open dispute."}, status=400
            )

        reason = request.data.get("reason", "").strip()
        if not reason:
            return Response({"detail": "Please explain the problem."}, status=400)

        dispute = Dispute.objects.create(
            order=order, raised_by=request.user, reason=reason
        )
        return Response(
            {"id": dispute.id, "status": dispute.status, "reason": dispute.reason},
            status=201,
        )



class ReportSellerView(APIView):
    permission_classes = [IsBuyer]

    def post(self, request):
        seller_id = request.data.get("seller")
        if not str(seller_id).isdigit():
            return Response({"detail": "Send the seller's id."}, status=400)

        seller = get_object_or_404(User, pk=seller_id, role=User.Role.PRODUCER)

        reason = request.data.get("reason", "").strip()
        if not reason:
            return Response({"detail": "Please explain the problem."}, status=400)

        report = SellerReport.objects.create(
            reporter=request.user, seller=seller, reason=reason
        )
        return Response(
            {"id": report.id, "seller": seller.username, "reason": report.reason},
            status=201,
        )
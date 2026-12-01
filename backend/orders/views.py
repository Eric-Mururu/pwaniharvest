from django.db import transaction
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.models import User
from listings.permissions import IsApprovedProducer

from .models import Order
from .permissions import IsBuyer
from .serializers import OrderSerializer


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
        if self.action in ("create", "cancel"):
            return [IsBuyer()]
        if self.action in ("accept", "reject"):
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
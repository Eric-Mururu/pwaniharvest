from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .permissions import IsAdminRole

from django.db.models import Sum

from orders.models import Order
from payments.models import Payment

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
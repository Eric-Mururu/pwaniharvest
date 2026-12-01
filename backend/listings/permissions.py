from rest_framework.permissions import BasePermission

from accounts.models import User


class IsApprovedProducer(BasePermission):
    message = "Only approved producers can do this."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.role == User.Role.PRODUCER
            and user.is_approved
        )


class IsOwner(BasePermission):
    message = "You can only change your own listings."

    def has_object_permission(self, request, view, obj):
        return obj.producer == request.user
from django.contrib import admin

from .models import Order
from .models import Dispute, Order

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "listing", "buyer", "quantity_kg", "total_amount", "status", "created_at")
    list_filter = ("status",)


@admin.register(Dispute)
class DisputeAdmin(admin.ModelAdmin):
    list_display = ("id", "order", "raised_by", "status", "created_at")
    list_filter = ("status",)
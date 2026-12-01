from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("PwaniHarvest", {"fields": ("role", "phone_number", "id_number", "location", "is_approved")}),
    )
    list_display = ("username", "role", "is_approved", "is_active")
    list_filter = ("role", "is_approved", "is_active")
from django.contrib import admin

from .models import Listing


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ("product_name", "producer", "category", "price_per_kg", "quantity_kg", "is_available")
    list_filter = ("category", "is_available")
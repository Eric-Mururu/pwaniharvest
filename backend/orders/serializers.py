from decimal import Decimal

from rest_framework import serializers

from .models import Order


class OrderSerializer(serializers.ModelSerializer):
    listing_name = serializers.CharField(source="listing.product_name", read_only=True)
    listing_photo = serializers.ImageField(source="listing.photo", read_only=True)
    producer_name = serializers.CharField(source="listing.producer.username", read_only=True)
    buyer_name = serializers.CharField(source="buyer.username", read_only=True)
    pickup_location = serializers.CharField(source="listing.pickup_location", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "listing", "listing_name", "listing_photo", "producer_name",
            "buyer", "buyer_name", "pickup_location", "quantity_kg", "unit_price",
            "total_amount", "status", "created_at", "delivered_at",
        ]
        read_only_fields = ["buyer", "unit_price", "total_amount", "status", "created_at", "delivered_at"]

    def validate(self, data):
        listing = data["listing"]
        quantity = data["quantity_kg"]

        if quantity <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        if not (listing.is_available and listing.producer.is_approved and listing.producer.is_active):
            raise serializers.ValidationError("This listing is not available.")
        if quantity > listing.quantity_kg:
            raise serializers.ValidationError("Not enough stock for that quantity.")
        return data

    def create(self, validated_data):
        listing = validated_data["listing"]
        validated_data["unit_price"] = listing.price_per_kg
        total = listing.price_per_kg * validated_data["quantity_kg"]
        validated_data["total_amount"] = total.quantize(Decimal("0.01"))
        return super().create(validated_data)
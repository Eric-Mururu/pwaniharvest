from rest_framework import serializers
from django.core.files.base import ContentFile
from PIL import Image
from io import BytesIO

from .models import Listing

MAX_PHOTO_SIZE = 2 * 1024 * 1024  # 2 MB
MAX_PHOTO_WIDTH = 1200


class ListingSerializer(serializers.ModelSerializer):
    producer_name = serializers.CharField(source="producer.username", read_only=True)

    class Meta:
        model = Listing
        fields = [
            "id", "producer", "producer_name", "product_name", "category",
            "description", "quantity_kg", "price_per_kg", "sub_county",
            "pickup_location", "photo", "is_available", "created_at",
        ]
        read_only_fields = ["producer", "created_at"]
        extra_kwargs = {"is_available": {"default": True}}

    def validate_price_per_kg(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than zero.")
        return value

    def validate_quantity_kg(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_photo(self, value):
        if value and value.size > MAX_PHOTO_SIZE:
            raise serializers.ValidationError("Photo must be smaller than 2 MB.")
        if not value:
            return value

        try:
            with Image.open(value) as image:
                image.load()
                if image.width > MAX_PHOTO_WIDTH:
                    height = round(image.height * MAX_PHOTO_WIDTH / image.width)
                    image = image.resize(
                        (MAX_PHOTO_WIDTH, height),
                        Image.Resampling.LANCZOS,
                    )

                image = image.convert("RGB")
                output = BytesIO()
                image.save(output, "WEBP", quality=82, method=6)
        except (OSError, ValueError):
            raise serializers.ValidationError("Upload a valid image.")

        name = f"{value.name.rsplit('.', 1)[0]}.webp"
        return ContentFile(output.getvalue(), name=name)
        return value
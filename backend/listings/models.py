from django.conf import settings
from django.db import models


class Listing(models.Model):
    class Category(models.TextChoices):
        FISH = "fish", "Fish and seafood"
        FRUIT = "fruit", "Fruit"
        VEGETABLE = "vegetable", "Vegetables"
        GRAIN = "grain", "Grains and legumes"
        OTHER = "other", "Other"

    producer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="listings",
    )
    product_name = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=Category.choices)
    description = models.TextField(blank=True)
    quantity_kg = models.DecimalField(max_digits=10, decimal_places=2)
    price_per_kg = models.DecimalField(max_digits=10, decimal_places=2)
    sub_county = models.CharField(max_length=50)
    pickup_location = models.CharField(max_length=100)
    photo = models.ImageField(upload_to="listings/", blank=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.product_name} by {self.producer.username}"
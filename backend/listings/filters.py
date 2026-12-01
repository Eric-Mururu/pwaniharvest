import django_filters

from .models import Listing


class ListingFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name="price_per_kg", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price_per_kg", lookup_expr="lte")
    sub_county = django_filters.CharFilter(lookup_expr="iexact")

    class Meta:
        model = Listing
        fields = ["category", "is_available"]
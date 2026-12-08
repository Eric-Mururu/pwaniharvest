from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import ProtectedError
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


from .filters import ListingFilter
from .models import Listing
from .permissions import IsApprovedProducer, IsOwner
from .serializers import ListingSerializer


class ListingViewSet(viewsets.ModelViewSet):
    serializer_class = ListingSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]  
    filterset_class = ListingFilter  
    search_fields = ["product_name", "description", "pickup_location"]  
    ordering_fields = ["price_per_kg", "quantity_kg", "created_at"]  

    def get_queryset(self):
        queryset = Listing.objects.filter(
            producer__is_approved=True,
            producer__is_active=True,
        )
        if self.action == "list":
            queryset = queryset.filter(is_available=True)
        return queryset

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        if self.action in ("create", "mine"):  
            return [IsApprovedProducer()]
        return [IsApprovedProducer(), IsOwner()]

    def perform_create(self, serializer):
        serializer.save(producer=self.request.user)

    @action(detail=False, methods=["get"]) 
    def mine(self, request):  
        listings = Listing.objects.filter(producer=request.user)  
        serializer = self.get_serializer(listings, many=True)  
        return Response(serializer.data)  
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "This listing has orders, so it cannot be deleted. Mark it unavailable instead."},
                status=400,
            )
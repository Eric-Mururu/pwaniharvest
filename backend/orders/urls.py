from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import OrderViewSet, ReportSellerView

router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")

urlpatterns = router.urls + [
    path("reports/", ReportSellerView.as_view(), name="report-seller"),
]
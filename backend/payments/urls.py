from django.urls import path
from .views import InitiatePaymentView, MpesaCallbackView, PaymentStatusView

urlpatterns = [
    path("payments/initiate/", InitiatePaymentView.as_view(), name="initiate-payment"),
    path("payments/callback/", MpesaCallbackView.as_view(), name="mpesa-callback"),
    path("payments/status/<int:order_id>/", PaymentStatusView.as_view(), name="payment-status"),
]
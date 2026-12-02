from django.urls import path
from .views import InitiatePaymentView, MpesaCallbackView

urlpatterns = [
    path("payments/initiate/", InitiatePaymentView.as_view(), name="initiate-payment"),
    path("payments/callback/", MpesaCallbackView.as_view(), name="mpesa-callback"),
]
from django.urls import path

from .admin_views import (
    ApproveProducerView,
    DashboardStatsView,
    PendingProducersView,
    ReactivateUserView,
    SuspendUserView,
)

urlpatterns = [
    path("producers/pending/", PendingProducersView.as_view(), name="pending-producers"),
    path("producers/<int:pk>/approve/", ApproveProducerView.as_view(), name="approve-producer"),
    path("users/<int:pk>/suspend/", SuspendUserView.as_view(), name="suspend-user"),
    path("users/<int:pk>/reactivate/", ReactivateUserView.as_view(), name="reactivate-user"),
    path("stats/", DashboardStatsView.as_view(), name="admin-stats"),
]
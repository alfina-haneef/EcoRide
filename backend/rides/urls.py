from django.urls import path
from .views import RideListCreateView, RideDetailView, RideAlertListCreateView, RideRequestListCreateView

urlpatterns = [
    path('', RideListCreateView.as_view(), name='ride-list-create'),
    path('<int:pk>/', RideDetailView.as_view(), name='ride-detail'),
    path('alerts/', RideAlertListCreateView.as_view(), name='ride-alert-list-create'),
    path('requests/', RideRequestListCreateView.as_view(), name='ride-request-list-create'),
]

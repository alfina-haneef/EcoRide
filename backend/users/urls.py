from django.urls import path
from .views import RegisterView, CustomTokenObtainPairView, UserDetailView, DashboardStatsView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('login/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', UserDetailView.as_view(), name='user-detail'),
    path('dashboard/', DashboardStatsView.as_view(), name='dashboard-stats'),
]

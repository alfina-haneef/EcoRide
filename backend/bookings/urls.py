from django.urls import path
from .views import BookingListCreateView, BookingDetailView, ReviewListCreateView, UserReviewsView

urlpatterns = [
    path('', BookingListCreateView.as_view(), name='booking-list-create'),
    path('<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('reviews/', ReviewListCreateView.as_view(), name='review-list-create'),
    path('reviews/user/<int:user_id>/', UserReviewsView.as_view(), name='user-reviews'),
]

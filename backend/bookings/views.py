from django.db import models
from django.db.models import F
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from .models import Booking, Review
from .serializers import BookingSerializer, ReviewSerializer


class BookingListCreateView(generics.ListCreateAPIView):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(passenger=self.request.user)

    def get_queryset(self):
        user = self.request.user
        return Booking.objects.filter(
            models.Q(passenger=user) | models.Q(ride__driver=user)
        ).distinct()


class BookingDetailView(generics.RetrieveUpdateAPIView):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_update(self, serializer):
        booking = self.get_object()
        if booking.passenger != self.request.user and booking.ride.driver != self.request.user:
            raise PermissionDenied("You don't have permission to modify this booking.")

        new_status = serializer.validated_data.get('status')
        if new_status == 'cancelled' and booking.status != 'cancelled':
            # Restore seats atomically
            ride = booking.ride
            ride.available_seats = F('available_seats') + booking.seats_booked
            ride.save(update_fields=['available_seats'])

        serializer.save()


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Review.objects.filter(
            models.Q(reviewer=self.request.user) | models.Q(reviewee=self.request.user)
        )

    def perform_create(self, serializer):
        serializer.save()


class UserReviewsView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        user_id = self.kwargs['user_id']
        return Review.objects.filter(reviewee_id=user_id)

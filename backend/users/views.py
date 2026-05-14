from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from django.db.models import Sum
from django.db.models.functions import TruncWeek
from .serializers import UserSerializer, RegisterSerializer

User = get_user_model()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        serialize = UserSerializer(self.user)
        data['user'] = serialize.data
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    authentication_classes = []  # Skip JWT auth check so expired tokens don't block registration
    serializer_class = RegisterSerializer


class UserDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user


class DashboardStatsView(APIView):
    """
    Returns real dashboard statistics for the authenticated user.
    Earnings only come from confirmed/completed bookings.
    """
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        from bookings.models import Booking, Review
        from rides.models import Ride

        user = request.user

        # ── Driver Stats ──
        my_rides = Ride.objects.filter(driver=user)
        my_rides_count = my_rides.count()

        driver_bookings = Booking.objects.filter(
            ride__driver=user,
            status__in=['confirmed', 'completed']
        )
        total_passengers = driver_bookings.aggregate(
            total=Sum('seats_booked'))['total'] or 0
        total_earnings = driver_bookings.aggregate(
            total=Sum('total_amount'))['total'] or 0

        # Weekly earnings breakdown (last 8 weeks)
        weekly_earnings = (
            driver_bookings
            .annotate(week=TruncWeek('created_at'))
            .values('week')
            .annotate(earnings=Sum('total_amount'))
            .order_by('-week')[:8]
        )
        earnings_chart = [
            {
                'week': entry['week'].strftime('%b %d'),
                'earnings': float(entry['earnings'])
            }
            for entry in reversed(list(weekly_earnings))
        ]

        # Recent confirmed/completed bookings as payouts
        recent_payouts = (
            driver_bookings
            .select_related('ride')
            .order_by('-created_at')[:5]
        )
        payouts_data = [
            {
                'date': b.created_at.strftime('%b %d, %Y'),
                'amount': float(b.total_amount),
                'route': f"{b.ride.origin_name} \u2192 {b.ride.destination_name}",
                'booking_id': b.id,
            }
            for b in recent_payouts
        ]

        # ── Passenger Stats ──
        passenger_bookings = Booking.objects.filter(
            passenger=user,
            status__in=['confirmed', 'completed']
        )
        passenger_trips = passenger_bookings.count()
        passenger_spent = passenger_bookings.aggregate(
            total=Sum('total_amount'))['total'] or 0

        cities_set = set()
        for b in passenger_bookings.select_related('ride'):
            cities_set.add(b.ride.origin_name)
            cities_set.add(b.ride.destination_name)
        cities_visited = len(cities_set)

        reviews_given = Review.objects.filter(reviewer=user).count()

        return Response({
            'driver': {
                'rides_published': my_rides_count,
                'total_passengers': total_passengers,
                'total_earnings': float(total_earnings),
                'rating': float(user.rating) if user.rating else 0,
                'earnings_chart': earnings_chart,
                'recent_payouts': payouts_data,
            },
            'passenger': {
                'trips': passenger_trips,
                'cities_visited': cities_visited,
                'total_spent': float(passenger_spent),
                'reviews_given': reviews_given,
            }
        })

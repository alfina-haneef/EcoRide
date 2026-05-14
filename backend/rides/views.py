from rest_framework import generics, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Ride, RideAlert, RideRequest
from .serializers import RideSerializer, RideCreateSerializer, RideAlertSerializer, RideRequestSerializer

class RideListCreateView(generics.ListCreateAPIView):
    queryset = Ride.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'departure_date']
    search_fields = ['origin_name', 'destination_name']
    ordering_fields = ['price_per_seat', 'departure_date']
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return RideCreateSerializer
        return RideSerializer

    def perform_create(self, serializer):
        serializer.save(driver=self.request.user)

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Custom filtering for common use cases
        origin = self.request.query_params.get('from')
        destination = self.request.query_params.get('to')
        seats = self.request.query_params.get('seats')
        
        if origin:
            queryset = queryset.filter(origin_name__icontains=origin)
        if destination:
            queryset = queryset.filter(destination_name__icontains=destination)
        if seats:
            queryset = queryset.filter(available_seats__gte=int(seats))
            
        return queryset

class RideDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Ride.objects.all()
    serializer_class = RideSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_update(self, serializer):
        # Ensure only the driver can update the ride
        if serializer.instance.driver != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You are not the driver of this ride.")
        serializer.save()

class RideAlertListCreateView(generics.ListCreateAPIView):
    serializer_class = RideAlertSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return RideAlert.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class RideRequestListCreateView(generics.ListCreateAPIView):
    queryset = RideRequest.objects.all()
    serializer_class = RideRequestSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['status']
    search_fields = ['origin_name', 'destination_name']

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

from rest_framework import serializers
from .models import Ride, RideAlert, RideRequest
from users.serializers import UserSerializer

class RideSerializer(serializers.ModelSerializer):
    driver = UserSerializer(read_only=True)
    origin = serializers.SerializerMethodField()
    destination = serializers.SerializerMethodField()
    vehicle = serializers.SerializerMethodField()

    class Meta:
        model = Ride
        fields = (
            'id', 'driver', 'origin', 'destination', 'stops', 
            'departure_date', 'total_seats', 'available_seats', 
            'price_per_seat', 'status', 'vehicle', 'preferences', 'created_at'
        )

    def get_origin(self, obj):
        return {
            "name": obj.origin_name,
            "time": obj.origin_time
        }

    def get_destination(self, obj):
        return {
            "name": obj.destination_name,
            "time": obj.destination_time
        }

    def get_vehicle(self, obj):
        return obj.vehicle_info

class RideCreateSerializer(serializers.ModelSerializer):
    origin = serializers.JSONField(write_only=True)
    destination = serializers.JSONField(write_only=True)
    vehicle = serializers.JSONField(write_only=True, source='vehicle_info')

    class Meta:
        model = Ride
        fields = (
            'id', 'origin', 'destination', 'vehicle', 'stops', 
            'departure_date', 'total_seats', 'available_seats', 
            'price_per_seat', 'preferences'
        )

    def create(self, validated_data):
        origin = validated_data.pop('origin')
        destination = validated_data.pop('destination')
        
        validated_data['origin_name'] = origin.get('name')
        validated_data['origin_time'] = origin.get('time')
        validated_data['destination_name'] = destination.get('name')
        validated_data['destination_time'] = destination.get('time')
        
        return super().create(validated_data)

class RideAlertSerializer(serializers.ModelSerializer):
    class Meta:
        model = RideAlert
        fields = '__all__'
        read_only_fields = ('user',)

class RideRequestSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = RideRequest
        fields = '__all__'
        read_only_fields = ('user', 'status')

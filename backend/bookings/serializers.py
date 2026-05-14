from rest_framework import serializers, exceptions
from .models import Booking, Review
from rides.models import Ride
from rides.serializers import RideSerializer
from users.serializers import UserSerializer

class BookingSerializer(serializers.ModelSerializer):
    passenger = UserSerializer(read_only=True)
    ride_details = RideSerializer(source='ride', read_only=True)

    class Meta:
        model = Booking
        fields = (
            'id', 'ride', 'ride_details', 'passenger', 
            'seats_booked', 'total_amount', 'status', 'created_at'
        )

    def validate(self, data):
        ride = data.get('ride')
        seats_booked = data.get('seats_booked')

        if ride and seats_booked:
            if ride.available_seats < seats_booked:
                raise exceptions.ValidationError({
                    "seats_booked": f"Only {ride.available_seats} seats available."
                })
        
        return data


class ReviewSerializer(serializers.ModelSerializer):
    reviewer = UserSerializer(read_only=True)
    reviewee = UserSerializer(read_only=True)

    class Meta:
        model = Review
        fields = (
            'id', 'booking', 'reviewer', 'reviewee',
            'rating', 'comment', 'tags', 'created_at'
        )
        read_only_fields = ('reviewer', 'reviewee')

    def validate(self, data):
        request = self.context['request']
        booking = data.get('booking')

        if booking.status != 'completed':
            raise exceptions.ValidationError("You can only review completed rides.")

        # Determine reviewer and reviewee
        if request.user == booking.passenger:
            data['reviewer'] = booking.passenger
            data['reviewee'] = booking.ride.driver
        elif request.user == booking.ride.driver:
            data['reviewer'] = booking.ride.driver
            data['reviewee'] = booking.passenger
        else:
            raise exceptions.ValidationError("You are not part of this booking.")

        if data['reviewer'] == data['reviewee']:
            raise exceptions.ValidationError("You cannot review yourself.")

        return data

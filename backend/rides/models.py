from django.db import models
from django.conf import settings

class Ride(models.Model):
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    driver = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='driven_rides'
    )
    
    # Route info - Simplified as separate fields for easy filtering
    origin_name = models.CharField(max_length=255)
    origin_time = models.CharField(max_length=50, null=True, blank=True)
    
    destination_name = models.CharField(max_length=255)
    destination_time = models.CharField(max_length=50, null=True, blank=True)
    
    stops = models.JSONField(default=list, blank=True)
    
    departure_date = models.DateField()
    
    total_seats = models.PositiveIntegerField()
    available_seats = models.PositiveIntegerField()
    price_per_seat = models.DecimalField(max_digits=10, decimal_places=2)
    
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='scheduled'
    )
    
    vehicle_info = models.JSONField(default=dict, blank=True)
    preferences = models.JSONField(default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.origin_name} to {self.destination_name} by {self.driver.email}"

class RideAlert(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='ride_alerts'
    )
    origin_name = models.CharField(max_length=255)
    destination_name = models.CharField(max_length=255)
    departure_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Alert for {self.user.email}: {self.origin_name} to {self.destination_name}"

class RideRequest(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='ride_requests'
    )
    origin_name = models.CharField(max_length=255)
    destination_name = models.CharField(max_length=255)
    departure_date = models.DateField()
    seats_needed = models.PositiveIntegerField(default=1)
    status = models.CharField(max_length=20, default='open') # open, closed
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Request by {self.user.email}: {self.origin_name} to {self.destination_name}"

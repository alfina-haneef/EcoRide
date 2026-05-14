from django.db.models.signals import post_save, post_delete, pre_save
from django.db.models import F
from django.dispatch import receiver
from .models import Booking
from rides.models import Ride

@receiver(pre_save, sender=Booking)
def capture_old_status(sender, instance, **kwargs):
    if instance.pk:
        try:
            instance._old_status = Booking.objects.get(pk=instance.pk).status
        except Booking.DoesNotExist:
            instance._old_status = None
    else:
        instance._old_status = None

@receiver(post_save, sender=Booking)
def update_available_seats_on_save(sender, instance, created, **kwargs):
    old_status = getattr(instance, '_old_status', None)
    
    if created:
        if instance.status == 'confirmed':
            Ride.objects.filter(pk=instance.ride_id).update(
                available_seats=F('available_seats') - instance.seats_booked
            )
    else:
        if old_status != 'cancelled' and instance.status == 'cancelled':
            Ride.objects.filter(pk=instance.ride_id).update(
                available_seats=F('available_seats') + instance.seats_booked
            )
        elif old_status == 'cancelled' and instance.status != 'cancelled':
            Ride.objects.filter(pk=instance.ride_id).update(
                available_seats=F('available_seats') - instance.seats_booked
            )

@receiver(post_delete, sender=Booking)
def update_available_seats_on_delete(sender, instance, **kwargs):
    if instance.status != 'cancelled':
        Ride.objects.filter(pk=instance.ride_id).update(
            available_seats=F('available_seats') + instance.seats_booked
        )

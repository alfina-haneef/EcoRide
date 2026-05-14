from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15, unique=True, null=True, blank=True)
    avatar_url = models.URLField(max_length=500, null=True, blank=True)
    rating = models.FloatField(default=5.0)
    total_trips = models.IntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    bio = models.TextField(null=True, blank=True)
    preferences = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return self.username

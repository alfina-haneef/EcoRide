from django.contrib.auth.backends import ModelBackend
from django.db.models import Q
from django.contrib.auth import get_user_model

User = get_user_model()

class EmailOrPhoneBackend(ModelBackend):
    def authenticate(self, request, username=None, password=None, **kwargs):
        if username is None:
            username = kwargs.get(User.USERNAME_FIELD)
        
        try:
            # Check username (email), email field, or phone field
            user = User.objects.get(Q(username=username) | Q(email=username) | Q(phone=username))
        except User.DoesNotExist:
            return None
        except User.MultipleObjectsReturned:
            # If multiple matching users (shouldn't happen with unique constraints), 
            # try to get the one that matches the original username field
            return User.objects.filter(username=username).first()

        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None

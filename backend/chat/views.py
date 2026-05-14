from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.db import models
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer

class ConversationListCreateView(generics.ListCreateAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.request.user.conversations.all()

    def create(self, request, *args, **kwargs):
        # Expect either a participant_id or a ride_id
        other_user_id = request.data.get('participant_id')
        ride_id = request.data.get('ride_id')
        
        if not other_user_id:
            return Response({"error": "participant_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        # Check if conversation already exists
        conversation = Conversation.objects.filter(
            participants=request.user
        ).filter(
            participants=other_user_id
        )
        
        if ride_id:
            conversation = conversation.filter(ride_id=ride_id)
            
        conversation = conversation.first()

        if not conversation:
            from users.models import User
            try:
                other_user = User.objects.get(pk=other_user_id)
            except User.DoesNotExist:
                return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
                
            conversation = Conversation.objects.create(ride_id=ride_id)
            conversation.participants.add(request.user, other_user)

        serializer = self.get_serializer(conversation)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class MessageListCreateView(generics.ListCreateAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        conversation_id = self.kwargs.get('conversation_id')
        # Ensure user is a participant
        conversation = generics.get_object_or_404(
            Conversation, 
            pk=conversation_id, 
            participants=self.request.user
        )
        return conversation.messages.all()

    def perform_create(self, serializer):
        conversation_id = self.kwargs.get('conversation_id')
        conversation = generics.get_object_or_404(
            Conversation, 
            pk=conversation_id, 
            participants=self.request.user
        )
        serializer.save(sender=self.request.user, conversation=conversation)
        # Touch conversation to update updated_at
        conversation.save()

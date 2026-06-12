from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q

from .models import ChatRoom, Message
from .serializers import ChatRoomSerializer, MessageSerializer
from accounts.permissions import IsAdminManagerOrAgent


class ChatRoomListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/v1/chat/rooms/  — customers see own; staff see all
    POST /api/v1/chat/rooms/  — customer opens new chat
    """
    serializer_class = ChatRoomSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ("admin", "manager", "agent"):
            return ChatRoom.objects.select_related("user", "admin").all()
        return ChatRoom.objects.filter(user=user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ChatRoomDetailView(generics.RetrieveUpdateAPIView):
    """PATCH /api/v1/chat/rooms/<id>/ — assign agent, close room."""
    serializer_class = ChatRoomSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ("admin", "manager", "agent"):
            return ChatRoom.objects.all()
        return ChatRoom.objects.filter(user=user)


class MessageListView(generics.ListCreateAPIView):
    """
    GET  /api/v1/chat/rooms/<room_pk>/messages/  — paginated history
    POST /api/v1/chat/rooms/<room_pk>/messages/  — send message
    """
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Message.objects.filter(room_id=self.kwargs["room_pk"])

    def perform_create(self, serializer):
        room = ChatRoom.objects.get(pk=self.kwargs["room_pk"])
        msg = serializer.save(sender=self.request.user, room=room)
        # Mark room as updated (last activity)
        room.save(update_fields=["updated_at"])
        # TODO: publish message:sent event to Redis


class MarkReadView(APIView):
    """POST /api/v1/chat/rooms/<room_pk>/read/ — mark all unread messages as read."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, room_pk):
        updated = Message.objects.filter(
            room_id=room_pk,
            is_read=False,
        ).exclude(sender=request.user).update(is_read=True)
        return Response({"marked_read": updated})

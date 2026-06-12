from rest_framework import serializers
from .models import ChatRoom, Message
from accounts.serializers import UserPublicSerializer


class MessageSerializer(serializers.ModelSerializer):
    sender = UserPublicSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ["id", "room", "sender", "content", "message_type", "file_url", "is_read", "created_at"]
        read_only_fields = ["id", "room", "sender", "created_at"]


class ChatRoomSerializer(serializers.ModelSerializer):
    user         = UserPublicSerializer(read_only=True)
    admin        = UserPublicSerializer(read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = ChatRoom
        fields = ["id", "user", "admin", "subject", "status", "last_message", "unread_count", "created_at", "updated_at"]
        read_only_fields = ["id", "user", "created_at", "updated_at"]

    def get_last_message(self, obj):
        msg = obj.messages.last()
        return MessageSerializer(msg).data if msg else None

    def get_unread_count(self, obj):
        user = self.context.get("request").user if self.context.get("request") else None
        if not user:
            return 0
        return obj.messages.filter(is_read=False).exclude(sender=user).count()

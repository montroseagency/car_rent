from django.conf import settings
from django.db import models
import uuid


class ChatRoom(models.Model):
    class Status(models.TextChoices):
        OPEN   = "open",   "Open"
        CLOSED = "closed", "Closed"

    id         = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user       = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="chat_rooms"
    )
    admin      = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name="assigned_rooms",
    )
    subject    = models.CharField(max_length=200, blank=True)
    status     = models.CharField(max_length=10, choices=Status.choices, default=Status.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"Room {self.id} — {self.user} [{self.status}]"


class Message(models.Model):
    class MessageType(models.TextChoices):
        TEXT  = "text",  "Text"
        IMAGE = "image", "Image"
        FILE  = "file",  "File"

    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room         = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name="messages")
    sender       = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_messages"
    )
    content      = models.TextField()
    message_type = models.CharField(max_length=10, choices=MessageType.choices, default=MessageType.TEXT)
    file_url     = models.TextField(blank=True)
    is_read      = models.BooleanField(default=False)
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"Msg in {self.room_id} by {self.sender}"

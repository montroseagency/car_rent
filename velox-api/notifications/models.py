from django.conf import settings
from django.db import models
import uuid


class Notification(models.Model):
    class Type(models.TextChoices):
        BOOKING      = "booking",      "Booking"
        CHAT         = "chat",         "Chat"
        SYSTEM       = "system",       "System"
        LATE_RETURN  = "late_return",  "Late Return"
        PROMOTION    = "promotion",    "Promotion"

    id         = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user       = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications"
    )
    type       = models.CharField(max_length=20, choices=Type.choices, default=Type.SYSTEM)
    title      = models.CharField(max_length=200)
    body       = models.TextField()
    is_read    = models.BooleanField(default=False)
    action_url = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.type}] {self.title} → {self.user}"

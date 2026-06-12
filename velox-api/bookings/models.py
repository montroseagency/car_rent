from django.conf import settings
from django.db import models
import uuid


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING    = "pending",    "Pending"
        CONFIRMED  = "confirmed",  "Confirmed"
        ACTIVE     = "active",     "Active"
        RETURNED   = "returned",   "Returned"
        COMPLETED  = "completed",  "Completed"
        CANCELLED  = "cancelled",  "Cancelled"

    class PaymentStatus(models.TextChoices):
        UNPAID   = "unpaid",   "Unpaid"
        PARTIAL  = "partial",  "Partial"
        PAID     = "paid",     "Paid"
        REFUNDED = "refunded", "Refunded"

    id               = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user             = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings"
    )
    car              = models.ForeignKey(
        "fleet.Car", on_delete=models.CASCADE, related_name="bookings"
    )

    pickup_date      = models.DateTimeField()
    return_date      = models.DateTimeField()
    actual_return_date = models.DateTimeField(null=True, blank=True)

    pickup_location  = models.CharField(max_length=200)
    return_location  = models.CharField(max_length=200)

    status           = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    payment_status   = models.CharField(max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.UNPAID)

    total_amount     = models.DecimalField(max_digits=10, decimal_places=2)
    deposit_amount   = models.DecimalField(max_digits=10, decimal_places=2)

    # JSON: list of add-on objects {name, price_per_day}
    add_ons          = models.JSONField(default=list, blank=True)
    notes            = models.TextField(blank=True)

    cancelled_by     = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name="cancelled_bookings",
    )
    cancel_reason    = models.TextField(blank=True)

    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Booking {self.id} — {self.user} / {self.car} [{self.status}]"

    @property
    def duration_days(self):
        delta = self.return_date - self.pickup_date
        return max(delta.days, 1)


class DamageReport(models.Model):
    class Status(models.TextChoices):
        OPEN     = "open",     "Open"
        RESOLVED = "resolved", "Resolved"

    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking      = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="damage_reports")
    car          = models.ForeignKey("fleet.Car", on_delete=models.CASCADE, related_name="damage_reports")
    reported_by  = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True
    )
    description  = models.TextField()
    photos       = models.JSONField(default=list, blank=True)
    repair_cost  = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    status       = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    created_at   = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Damage on {self.car} — Booking {self.booking_id}"


class Review(models.Model):
    id         = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews")
    car        = models.ForeignKey("fleet.Car", on_delete=models.CASCADE, related_name="reviews")
    booking    = models.OneToOneField(Booking, null=True, blank=True, on_delete=models.SET_NULL, related_name="review")
    rating     = models.SmallIntegerField()  # 1-5
    comment    = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Review {self.rating}/5 by {self.user} on {self.car}"

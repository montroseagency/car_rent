from django.db import models
import uuid


class Car(models.Model):
    class Category(models.TextChoices):
        ECONOMY  = "economy",  "Economy"
        STANDARD = "standard", "Standard"
        PREMIUM  = "premium",  "Premium"
        SUV      = "suv",      "SUV"
        LUXURY   = "luxury",   "Luxury"
        VAN      = "van",      "Van"

    class FuelType(models.TextChoices):
        PETROL   = "petrol",   "Petrol"
        DIESEL   = "diesel",   "Diesel"
        ELECTRIC = "electric", "Electric"
        HYBRID   = "hybrid",   "Hybrid"

    class Transmission(models.TextChoices):
        AUTOMATIC = "automatic", "Automatic"
        MANUAL    = "manual",    "Manual"

    class Status(models.TextChoices):
        AVAILABLE    = "available",    "Available"
        RENTED       = "rented",       "Rented"
        MAINTENANCE  = "maintenance",  "Maintenance"
        RETIRED      = "retired",      "Retired"

    id              = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name            = models.CharField(max_length=100)
    brand           = models.CharField(max_length=50)
    model           = models.CharField(max_length=50)
    year            = models.SmallIntegerField()
    category        = models.CharField(max_length=20, choices=Category.choices, default=Category.STANDARD)
    fuel_type       = models.CharField(max_length=20, choices=FuelType.choices, default=FuelType.PETROL)
    transmission    = models.CharField(max_length=20, choices=Transmission.choices, default=Transmission.AUTOMATIC)
    seats           = models.SmallIntegerField(default=5)
    doors           = models.SmallIntegerField(default=4)

    daily_rate      = models.DecimalField(max_digits=10, decimal_places=2)
    deposit_amount  = models.DecimalField(max_digits=10, decimal_places=2)
    mileage         = models.PositiveIntegerField(default=0)

    license_plate   = models.CharField(max_length=20, unique=True)
    vin             = models.CharField(max_length=20, blank=True, null=True, unique=True)
    status          = models.CharField(max_length=20, choices=Status.choices, default=Status.AVAILABLE)

    location_lat    = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    location_lng    = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    # JSON arrays: list of feature strings and image URLs
    features        = models.JSONField(default=list, blank=True)
    images          = models.JSONField(default=list, blank=True)

    description     = models.TextField(blank=True)
    color           = models.CharField(max_length=50, blank=True)

    created_at      = models.DateTimeField(auto_now_add=True)
    updated_at      = models.DateTimeField(auto_now=True)
    deleted_at      = models.DateTimeField(null=True, blank=True)  # soft delete

    class Meta:
        ordering = ["brand", "model"]

    def __str__(self):
        return f"{self.name} ({self.license_plate})"

    @property
    def is_available(self):
        return self.status == self.Status.AVAILABLE and self.deleted_at is None


class MaintenanceLog(models.Model):
    id              = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    car             = models.ForeignKey(Car, on_delete=models.CASCADE, related_name="maintenance_logs")
    type            = models.CharField(max_length=100)
    description     = models.TextField(blank=True)
    cost            = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    service_date    = models.DateField()
    next_service_date = models.DateField(null=True, blank=True)
    mileage_at_service = models.PositiveIntegerField(default=0)
    created_at      = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-service_date"]

    def __str__(self):
        return f"{self.car} — {self.type} on {self.service_date}"

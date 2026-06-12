from rest_framework import serializers
from django.utils import timezone
from .models import Booking, DamageReport, Review
from accounts.serializers import UserPublicSerializer, UserForBookingSerializer
from fleet.serializers import CarListSerializer


class BookingSerializer(serializers.ModelSerializer):
    user = UserForBookingSerializer(read_only=True)
    car  = CarListSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id", "user", "car",
            "pickup_date", "return_date", "actual_return_date",
            "pickup_location", "return_location",
            "status", "payment_status",
            "total_amount", "deposit_amount",
            "add_ons", "notes",
            "cancelled_by", "cancel_reason",
            "duration_days",
            "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "user", "status", "payment_status",
            "actual_return_date", "cancelled_by", "created_at", "updated_at",
        ]


class BookingCreateSerializer(serializers.ModelSerializer):
    car_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = Booking
        fields = [
            "car_id",
            "pickup_date", "return_date",
            "pickup_location", "return_location",
            "add_ons", "notes",
        ]

    def validate(self, data):
        from fleet.models import Car
        from django.db.models import Q

        if data["pickup_date"] < timezone.now():
            raise serializers.ValidationError("Pickup date cannot be in the past.")
        if data["return_date"] <= data["pickup_date"]:
            raise serializers.ValidationError("Return date must be after pickup date.")

        try:
            car = Car.objects.get(pk=data["car_id"], deleted_at__isnull=True)
        except Car.DoesNotExist:
            raise serializers.ValidationError("Car not found.")

        if car.is_blacklisted_for_user(self.context["request"].user) if hasattr(car, "is_blacklisted_for_user") else False:
            raise serializers.ValidationError("You are not permitted to rent this vehicle.")

        # Conflict check
        conflict = Booking.objects.filter(
            car=car,
            status__in=["pending", "confirmed", "active"],
        ).filter(
            Q(pickup_date__lt=data["return_date"]) & Q(return_date__gt=data["pickup_date"])
        ).exists()

        if conflict:
            raise serializers.ValidationError("This car is not available for the selected dates.")

        data["car"] = car
        return data

    def create(self, validated_data):
        from decimal import Decimal

        car = validated_data.pop("car")
        validated_data.pop("car_id", None)
        user = self.context["request"].user

        # Calculate total
        delta = validated_data["return_date"] - validated_data["pickup_date"]
        days = max(delta.days, 1)
        add_on_total = sum(
            Decimal(str(a.get("price_per_day", 0))) * days
            for a in validated_data.get("add_ons", [])
        )
        total = car.daily_rate * days + add_on_total

        return Booking.objects.create(
            user=user,
            car=car,
            total_amount=total,
            deposit_amount=car.deposit_amount,
            **validated_data,
        )


class BookingStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ["status", "cancel_reason", "actual_return_date"]


class DamageReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = DamageReport
        fields = "__all__"
        read_only_fields = ["id", "reported_by", "created_at"]


class ReviewSerializer(serializers.ModelSerializer):
    user = UserPublicSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ["id", "user", "car", "booking", "rating", "comment", "created_at"]
        read_only_fields = ["id", "user", "created_at"]

    def validate_rating(self, value):
        if not (1 <= value <= 5):
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

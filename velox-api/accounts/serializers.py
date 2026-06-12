from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User


class UserPublicSerializer(serializers.ModelSerializer):
    """Minimal public profile — safe to embed in other responses."""
    class Meta:
        model = User
        fields = ["id", "full_name", "email", "role", "avatar_url"]


class UserForBookingSerializer(serializers.ModelSerializer):
    """Extended user data embedded inside booking responses — includes license info for admin review."""
    class Meta:
        model = User
        fields = [
            "id", "full_name", "email", "phone", "role", "avatar_url",
            "license_number", "license_expiry", "license_verified", "license_photo_url",
        ]


class UserSerializer(serializers.ModelSerializer):
    """Full user profile for authenticated owner or admin."""
    bookings_count = serializers.SerializerMethodField()
    total_spent    = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "email", "full_name", "phone", "role",
            "license_number", "license_expiry", "license_verified",
            "license_photo_url",
            "loyalty_points", "is_blacklisted", "blacklist_reason",
            "avatar_url", "is_active", "created_at", "updated_at",
            "bookings_count", "total_spent",
        ]
        read_only_fields = [
            "id", "role", "license_verified", "loyalty_points",
            "is_blacklisted", "blacklist_reason", "is_active", "created_at", "updated_at",
            "bookings_count", "total_spent",
        ]

    def get_bookings_count(self, obj):
        if hasattr(obj, "bookings_count"):
            return obj.bookings_count
        return obj.bookings.count()

    def get_total_spent(self, obj):
        if hasattr(obj, "total_spent"):
            return float(obj.total_spent or 0)
        from django.db.models import Sum
        result = obj.bookings.aggregate(Sum("total_amount"))["total_amount__sum"]
        return float(result or 0)


class RegisterSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, label="Confirm password")

    class Meta:
        model = User
        fields = ["email", "full_name", "phone", "password", "password2"]

    def validate(self, data):
        if data["password"] != data["password2"]:
            raise serializers.ValidationError({"password2": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop("password2")
        return User.objects.create_user(**validated_data)


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    """Admin-only fields: role, blacklist, license verification, loyalty points."""
    class Meta:
        model = User
        fields = [
            "role", "license_verified", "is_blacklisted", "blacklist_reason",
            "loyalty_points", "is_active",
        ]

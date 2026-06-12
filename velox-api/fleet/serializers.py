from rest_framework import serializers
from .models import Car, MaintenanceLog


class CarListSerializer(serializers.ModelSerializer):
    """Compact card for list/search views."""
    avg_rating = serializers.SerializerMethodField()
    reviews_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Car
        fields = [
            "id", "name", "brand", "model", "year", "category",
            "fuel_type", "transmission", "seats", "doors",
            "daily_rate", "deposit_amount", "status",
            "images", "features", "license_plate", "color",
            "avg_rating", "reviews_count",
        ]

    def get_avg_rating(self, obj):
        reviews = obj.reviews.all()
        if not reviews:
            return None
        return round(sum(r.rating for r in reviews) / len(reviews), 1)


class CarDetailSerializer(CarListSerializer):
    """Full detail with maintenance logs count."""
    maintenance_count = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()

    class Meta(CarListSerializer.Meta):
        fields = CarListSerializer.Meta.fields + [
            "description", "mileage", "vin",
            "location_lat", "location_lng",
            "maintenance_count", "created_at", "updated_at",
        ]

    def get_reviews_count(self, obj):
        return obj.reviews.count()

    def get_maintenance_count(self, obj):
        return obj.maintenance_logs.count()


class CarWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Car
        exclude = ["deleted_at", "created_at", "updated_at"]


class MaintenanceLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaintenanceLog
        fields = "__all__"
        read_only_fields = ["id", "created_at"]

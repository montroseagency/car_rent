from django.utils import timezone
from django.conf import settings
from django.db.models import Count
from rest_framework import generics, permissions, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
import django_filters
import os, uuid

from .models import Car, MaintenanceLog
from .serializers import CarListSerializer, CarDetailSerializer, CarWriteSerializer, MaintenanceLogSerializer
from accounts.permissions import IsAdminOrManager


class CarFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name="daily_rate", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="daily_rate", lookup_expr="lte")
    min_seats = django_filters.NumberFilter(field_name="seats", lookup_expr="gte")

    class Meta:
        model = Car
        fields = ["category", "fuel_type", "transmission", "status", "brand"]


class CarListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/v1/cars/          — public list with filters
    POST /api/v1/cars/          — admin: add new car
    """
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = CarFilter
    search_fields   = ["name", "brand", "model", "license_plate"]
    ordering_fields = ["daily_rate", "year", "brand", "created_at"]
    ordering        = ["brand", "model"]

    def get_queryset(self):
        qs = Car.objects.filter(deleted_at__isnull=True).annotate(
            reviews_count=Count("reviews", distinct=True),
        )
        return qs

    def get_serializer_class(self):
        if self.request.method == "POST":
            return CarWriteSerializer
        return CarListSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdminOrManager()]
        return [permissions.AllowAny()]


class CarDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/v1/cars/<id>/   — public detail
    PATCH  /api/v1/cars/<id>/   — admin/manager update
    DELETE /api/v1/cars/<id>/   — admin soft-delete
    """
    queryset = Car.objects.filter(deleted_at__isnull=True)

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return CarWriteSerializer
        return CarDetailSerializer

    def get_permissions(self):
        if self.request.method in ("PUT", "PATCH", "DELETE"):
            return [IsAdminOrManager()]
        return [permissions.AllowAny()]

    def perform_destroy(self, instance):
        # Soft delete — do not wipe the record
        instance.deleted_at = timezone.now()
        instance.save(update_fields=["deleted_at"])


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def car_availability(request, pk):
    """
    GET /api/v1/cars/<id>/availability/?from=YYYY-MM-DD&to=YYYY-MM-DD
    Returns True/False and list of conflicting date ranges.
    """
    from bookings.models import Booking
    from django.db.models import Q

    pickup = request.query_params.get("from")
    return_d = request.query_params.get("to")

    try:
        car = Car.objects.get(pk=pk, deleted_at__isnull=True)
    except Car.DoesNotExist:
        return Response({"detail": "Not found."}, status=404)

    if not pickup or not return_d:
        return Response({"detail": "from and to query params are required."}, status=400)

    conflicts = Booking.objects.filter(
        car=car,
        status__in=["pending", "confirmed", "active"],
    ).filter(
        Q(pickup_date__lt=return_d) & Q(return_date__gt=pickup)
    ).values("pickup_date", "return_date")

    return Response({
        "car_id": str(car.id),
        "available": not conflicts.exists(),
        "conflicts": list(conflicts),
    })


@api_view(["POST"])
@permission_classes([IsAdminOrManager])
def upload_car_image(request):
    """
    POST /api/v1/cars/upload-image/
    Accepts multipart/form-data with field 'image'.
    Saves to MEDIA_ROOT/cars/ and returns the URL.
    """
    file = request.FILES.get("image")
    if not file:
        return Response({"detail": "No image file provided."}, status=400)

    allowed = {"image/jpeg", "image/png", "image/webp", "image/gif"}
    if file.content_type not in allowed:
        return Response({"detail": "Unsupported file type. Use JPEG, PNG, WebP, or GIF."}, status=400)

    ext = os.path.splitext(file.name)[1].lower() or ".jpg"
    filename = f"{uuid.uuid4()}{ext}"
    save_dir = os.path.join(settings.MEDIA_ROOT, "cars")
    os.makedirs(save_dir, exist_ok=True)
    save_path = os.path.join(save_dir, filename)

    with open(save_path, "wb") as f:
        for chunk in file.chunks():
            f.write(chunk)

    url = f"{settings.MEDIA_URL}cars/{filename}"
    return Response({"url": url})


class CarReviewListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/v1/cars/<car_pk>/reviews/  — public list of reviews for a car
    POST /api/v1/cars/<car_pk>/reviews/  — authenticated user submits a review
    """
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_serializer_class(self):
        # Inline serializer: car + booking are set server-side, not required in body
        from rest_framework import serializers as drf_serializers
        from bookings.models import Review
        from accounts.serializers import UserPublicSerializer

        class CarReviewSerializer(drf_serializers.ModelSerializer):
            user = UserPublicSerializer(read_only=True)

            class Meta:
                model = Review
                fields = ["id", "user", "rating", "comment", "created_at"]
                read_only_fields = ["id", "user", "created_at"]

            def validate_rating(self, value):
                if not (1 <= value <= 5):
                    raise drf_serializers.ValidationError("Rating must be between 1 and 5.")
                return value

        return CarReviewSerializer

    def get_queryset(self):
        from bookings.models import Review
        return Review.objects.filter(car_id=self.kwargs["car_pk"]).select_related("user")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, car_id=self.kwargs["car_pk"])


class MaintenanceLogListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/cars/<car_pk>/maintenance/"""
    serializer_class = MaintenanceLogSerializer
    permission_classes = [IsAdminOrManager]

    def get_queryset(self):
        return MaintenanceLog.objects.filter(car_id=self.kwargs["car_pk"])

    def perform_create(self, serializer):
        serializer.save(car_id=self.kwargs["car_pk"])

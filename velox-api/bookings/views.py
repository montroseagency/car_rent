from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
import django_filters

from .models import Booking, DamageReport, Review
from .serializers import (
    BookingSerializer, BookingCreateSerializer,
    BookingStatusUpdateSerializer, DamageReportSerializer, ReviewSerializer,
)
from accounts.permissions import IsAdminOrManager


class BookingFilter(django_filters.FilterSet):
    from_date = django_filters.DateTimeFilter(field_name="pickup_date", lookup_expr="gte")
    to_date   = django_filters.DateTimeFilter(field_name="return_date",  lookup_expr="lte")

    class Meta:
        model = Booking
        fields = ["status", "payment_status", "car", "user"]


class BookingListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/v1/bookings/  — customers see own; admin/manager see all
    POST /api/v1/bookings/  — create booking (auth required)
    """
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = BookingFilter
    search_fields   = ["car__name", "user__full_name", "pickup_location"]
    ordering_fields = ["created_at", "pickup_date", "total_amount"]

    def get_queryset(self):
        user = self.request.user
        if user.role in ("admin", "manager"):
            return Booking.objects.select_related("user", "car").all()
        return Booking.objects.select_related("car").filter(user=user)

    def get_serializer_class(self):
        if self.request.method == "POST":
            return BookingCreateSerializer
        return BookingSerializer

    def perform_create(self, serializer):
        booking = serializer.save()
        # TODO: publish booking:created event to Redis for real-time notification
        return booking


class BookingDetailView(generics.RetrieveAPIView):
    """GET /api/v1/bookings/<id>/"""
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ("admin", "manager"):
            return Booking.objects.select_related("user", "car").all()
        return Booking.objects.filter(user=user)


class BookingStatusView(APIView):
    """PATCH /api/v1/bookings/<id>/status/ — admin/manager change status."""
    permission_classes = [IsAdminOrManager]

    def patch(self, request, pk):
        try:
            booking = Booking.objects.get(pk=pk)
        except Booking.DoesNotExist:
            return Response({"detail": "Not found."}, status=404)

        serializer = BookingStatusUpdateSerializer(booking, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data.get("status", booking.status)

        # If admin cancels, record who did it
        if new_status == "cancelled":
            serializer.save(cancelled_by=request.user)
        else:
            serializer.save()

        return Response(BookingSerializer(booking).data)


class BookingCancelView(APIView):
    """DELETE /api/v1/bookings/<id>/ — customer cancels own booking."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        try:
            booking = Booking.objects.get(pk=pk, user=request.user)
        except Booking.DoesNotExist:
            return Response({"detail": "Not found."}, status=404)

        if booking.status not in ("pending", "confirmed"):
            return Response({"detail": "Only pending or confirmed bookings can be cancelled."}, status=400)

        booking.status = "cancelled"
        booking.cancelled_by = request.user
        booking.cancel_reason = request.data.get("reason", "")
        booking.save(update_fields=["status", "cancelled_by", "cancel_reason"])
        return Response({"message": "Booking cancelled successfully."})


class DamageReportListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/bookings/<booking_pk>/damage/"""
    serializer_class = DamageReportSerializer
    permission_classes = [IsAdminOrManager]

    def get_queryset(self):
        return DamageReport.objects.filter(booking_id=self.kwargs["booking_pk"])

    def perform_create(self, serializer):
        serializer.save(
            booking_id=self.kwargs["booking_pk"],
            reported_by=self.request.user,
        )


class ReviewListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/bookings/reviews/"""
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Review.objects.select_related("user", "car").all()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Sum, Count, Avg
from django.db.models.functions import TruncDay, TruncMonth
from django.utils import timezone
from datetime import timedelta

from bookings.models import Booking
from fleet.models import Car
from accounts.models import User
from accounts.permissions import IsAdminOrManager


class OverviewView(APIView):
    """
    GET /api/v1/analytics/overview/
    Real-time KPI dashboard — bookings, revenue, fleet status, customers.
    Includes month-over-month trend percentages for KPI cards.
    """
    permission_classes = [IsAdminOrManager]

    def get(self, request):
        now = timezone.now()
        month_start      = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        last_month_end   = month_start
        last_month_start = (month_start - timedelta(days=1)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        paid_statuses = ["confirmed", "active", "completed"]

        bookings_this_month = Booking.objects.filter(
            created_at__gte=month_start,
            status__in=paid_statuses,
        )
        bookings_last_month = Booking.objects.filter(
            created_at__gte=last_month_start,
            created_at__lt=last_month_end,
            status__in=paid_statuses,
        )

        revenue_this_month = float(bookings_this_month.aggregate(total=Sum("total_amount"))["total"] or 0)
        revenue_last_month = float(bookings_last_month.aggregate(total=Sum("total_amount"))["total"] or 0)
        count_this_month   = bookings_this_month.count()
        count_last_month   = bookings_last_month.count()

        def trend_pct(current, previous):
            if previous == 0:
                return None  # no prior data — don't fabricate a %
            return round((current - previous) / previous * 100, 1)

        fleet = Car.objects.filter(deleted_at__isnull=True)
        fleet_stats = {
            s: fleet.filter(status=s).count()
            for s in ("available", "rented", "maintenance", "retired")
        }

        overdue_rentals = Booking.objects.filter(
            status="active",
            return_date__lt=now,
        ).count()

        return Response({
            "data": {
                "bookings_this_month":  count_this_month,
                "revenue_this_month":   revenue_this_month,
                "pending_bookings":     Booking.objects.filter(status="pending").count(),
                "total_customers":      User.objects.filter(role="customer").count(),
                "fleet":                fleet_stats,
                "total_cars":           fleet.count(),
                "active_rentals":       fleet_stats["rented"],
                "overdue_rentals":      overdue_rentals,
                "maintenance_cars":     fleet_stats.get("maintenance", 0),
                # Month-over-month trends
                "revenue_last_month":   revenue_last_month,
                "bookings_last_month":  count_last_month,
                "revenue_trend_pct":    trend_pct(revenue_this_month, revenue_last_month),
                "bookings_trend_pct":   trend_pct(count_this_month, count_last_month),
            }
        })


class RevenueView(APIView):
    """
    GET /api/v1/analytics/revenue/?period=daily|monthly&days=30
    """
    permission_classes = [IsAdminOrManager]

    def get(self, request):
        period = request.query_params.get("period", "daily")
        days   = int(request.query_params.get("days", 30))
        since  = timezone.now() - timedelta(days=days)

        qs = Booking.objects.filter(
            created_at__gte=since,
            status__in=["confirmed", "active", "completed"],
        )

        if period == "monthly":
            data = (
                qs.annotate(period=TruncMonth("created_at"))
                  .values("period")
                  .annotate(revenue=Sum("total_amount"), count=Count("id"))
                  .order_by("period")
            )
        else:
            data = (
                qs.annotate(period=TruncDay("created_at"))
                  .values("period")
                  .annotate(revenue=Sum("total_amount"), count=Count("id"))
                  .order_by("period")
            )

        return Response({
            "data": [
                {"date": str(row["period"].date()), "revenue": float(row["revenue"] or 0), "bookings": row["count"]}
                for row in data
            ]
        })


class FleetUtilizationView(APIView):
    """GET /api/v1/analytics/fleet/ — utilization per car."""
    permission_classes = [IsAdminOrManager]

    def get(self, request):
        cars = Car.objects.filter(deleted_at__isnull=True).annotate(
            total_bookings=Count("bookings"),
            avg_rating=Avg("reviews__rating"),
        ).values("id", "name", "brand", "model", "status", "daily_rate", "total_bookings", "avg_rating")

        return Response({"data": list(cars)})


class CustomerAnalyticsView(APIView):
    """GET /api/v1/analytics/customers/"""
    permission_classes = [IsAdminOrManager]

    def get(self, request):
        customers = User.objects.filter(role="customer")
        top = (
            Booking.objects.filter(status__in=["completed", "returned"])
            .values("user__id", "user__full_name", "user__email")
            .annotate(total_spend=Sum("total_amount"), bookings=Count("id"))
            .order_by("-total_spend")[:10]
        )

        return Response({
            "data": {
                "total_customers": customers.count(),
                "active_customers": customers.filter(is_active=True).count(),
                "blacklisted":      customers.filter(is_blacklisted=True).count(),
                "verified_license": customers.filter(license_verified=True).count(),
                "top_customers":    list(top),
            }
        })

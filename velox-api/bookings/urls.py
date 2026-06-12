from django.urls import path
from .views import (
    BookingListCreateView, BookingDetailView,
    BookingStatusView, BookingCancelView,
    DamageReportListCreateView, ReviewListCreateView,
)

urlpatterns = [
    path("",                              BookingListCreateView.as_view(),     name="booking-list"),
    path("<uuid:pk>/",                    BookingDetailView.as_view(),         name="booking-detail"),
    path("<uuid:pk>/status/",             BookingStatusView.as_view(),         name="booking-status"),
    path("<uuid:pk>/cancel/",             BookingCancelView.as_view(),         name="booking-cancel"),
    path("<uuid:booking_pk>/damage/",     DamageReportListCreateView.as_view(), name="damage-list"),
    path("reviews/",                      ReviewListCreateView.as_view(),      name="review-list"),
]

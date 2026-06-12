from django.urls import path
from .views import OverviewView, RevenueView, FleetUtilizationView, CustomerAnalyticsView

urlpatterns = [
    path("overview/",   OverviewView.as_view(),           name="analytics-overview"),
    path("revenue/",    RevenueView.as_view(),             name="analytics-revenue"),
    path("fleet/",      FleetUtilizationView.as_view(),    name="analytics-fleet"),
    path("customers/",  CustomerAnalyticsView.as_view(),   name="analytics-customers"),
]

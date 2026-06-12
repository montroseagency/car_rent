from django.urls import path
from .views import (
    CarListCreateView, CarDetailView, car_availability,
    MaintenanceLogListCreateView, upload_car_image, CarReviewListCreateView,
)

urlpatterns = [
    path("",                                    CarListCreateView.as_view(),            name="car-list"),
    path("upload-image/",                       upload_car_image,                       name="car-upload-image"),
    path("<uuid:pk>/",                          CarDetailView.as_view(),                name="car-detail"),
    path("<uuid:pk>/availability/",             car_availability,                       name="car-availability"),
    path("<uuid:car_pk>/reviews/",              CarReviewListCreateView.as_view(),      name="car-reviews"),
    path("<uuid:car_pk>/maintenance/",          MaintenanceLogListCreateView.as_view(), name="car-maintenance"),
]

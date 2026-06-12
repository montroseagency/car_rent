from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, LogoutView, MeView, UserListView, UserDetailView, upload_license_photo

urlpatterns = [
    path("register/",        RegisterView.as_view(),          name="auth-register"),
    path("login/",           TokenObtainPairView.as_view(),   name="auth-login"),
    path("refresh/",         TokenRefreshView.as_view(),      name="auth-refresh"),
    path("logout/",          LogoutView.as_view(),            name="auth-logout"),
    path("me/",              MeView.as_view(),                name="auth-me"),
    path("upload-license/",  upload_license_photo,            name="auth-upload-license"),
    path("users/",           UserListView.as_view(),          name="user-list"),
    path("users/<uuid:pk>/", UserDetailView.as_view(),        name="user-detail"),
]

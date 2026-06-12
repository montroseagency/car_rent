from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.db.models import Count, Sum
from django.conf import settings
import os, uuid

from .models import User
from .serializers import RegisterSerializer, UserSerializer, AdminUserUpdateSerializer
from .permissions import IsAdminOrManager, IsAdminRole


class RegisterView(generics.CreateAPIView):
    """POST /api/v1/auth/register"""
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "data": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "message": "Account created successfully.",
            },
            status=status.HTTP_201_CREATED,
        )


class LogoutView(APIView):
    """POST /api/v1/auth/logout — blacklist the refresh token."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            token = RefreshToken(request.data.get("refresh", ""))
            token.blacklist()
        except Exception:
            return Response({"message": "Invalid or missing token."}, status=400)
        return Response({"message": "Logged out successfully."})


class MeView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/v1/auth/me"""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserListView(generics.ListAPIView):
    """GET /api/v1/auth/users — admin only."""
    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["role", "is_blacklisted", "license_verified"]
    search_fields = ["full_name", "email", "phone"]
    ordering_fields = ["created_at", "loyalty_points", "full_name"]

    def get_queryset(self):
        return User.objects.annotate(
            bookings_count=Count("bookings", distinct=True),
            total_spent=Sum("bookings__total_amount"),
        )


class UserDetailView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/v1/auth/users/<pk>"""
    queryset = User.objects.all()
    permission_classes = [IsAdminOrManager]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return AdminUserUpdateSerializer
        return UserSerializer


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def upload_license_photo(request):
    """
    POST /api/v1/auth/upload-license/
    Accepts multipart/form-data with field 'photo'.
    Saves to MEDIA_ROOT/licenses/ and stores URL on the user.
    """
    file = request.FILES.get("photo")
    if not file:
        return Response({"detail": "No photo file provided."}, status=400)

    allowed = {"image/jpeg", "image/png", "image/webp"}
    if file.content_type not in allowed:
        return Response({"detail": "Unsupported file type. Use JPEG, PNG, or WebP."}, status=400)

    ext = os.path.splitext(file.name)[1].lower() or ".jpg"
    filename = f"{uuid.uuid4()}{ext}"
    save_dir = os.path.join(settings.MEDIA_ROOT, "licenses")
    os.makedirs(save_dir, exist_ok=True)
    save_path = os.path.join(save_dir, filename)

    with open(save_path, "wb") as f:
        for chunk in file.chunks():
            f.write(chunk)

    url = f"{settings.MEDIA_URL}licenses/{filename}"
    request.user.license_photo_url = url
    request.user.license_verified = False  # Requires re-verification
    request.user.save(update_fields=["license_photo_url", "license_verified"])

    return Response({"url": url})

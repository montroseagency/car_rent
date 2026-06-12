from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    # Django admin
    path("django-admin/", admin.site.urls),

    # OpenAPI docs
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),

    # API v1
    path("api/v1/auth/",          include("accounts.urls")),
    path("api/v1/cars/",          include("fleet.urls")),
    path("api/v1/bookings/",      include("bookings.urls")),
    path("api/v1/chat/",          include("chat.urls")),
    path("api/v1/analytics/",     include("analytics.urls")),
    path("api/v1/notifications/", include("notifications.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

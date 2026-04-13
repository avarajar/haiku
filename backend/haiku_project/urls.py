"""Root URL configuration for haiku_project."""
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def health_check(request):
    """Health check endpoint."""
    return JsonResponse(
        {
            "status": "ok",
            "service": "haiku-backend",
        },
        status=200,
    )


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    path("api/", include("haiku_project.apps.items.urls")),
]

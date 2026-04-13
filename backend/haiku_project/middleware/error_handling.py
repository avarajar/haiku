"""Global error handling middleware."""
import json
import logging
import traceback

from django.http import JsonResponse

logger = logging.getLogger(__name__)


class ErrorHandlingMiddleware:
    """Catch unhandled exceptions and return a structured JSON error response."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, exception):
        logger.exception(
            "Unhandled exception on %s %s",
            request.method,
            request.path,
            exc_info=exception,
        )
        return JsonResponse(
            {
                "error": "Internal server error.",
                "detail": str(exception) if _is_debug() else "An unexpected error occurred.",
            },
            status=500,
        )


def _is_debug() -> bool:
    from django.conf import settings
    return getattr(settings, "DEBUG", False)

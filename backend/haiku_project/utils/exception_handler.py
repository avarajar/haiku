"""Custom DRF exception handler."""
import logging

from rest_framework.views import exception_handler
from rest_framework.response import Response

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """Return a consistent error envelope for all DRF exceptions."""
    response = exception_handler(exc, context)

    if response is not None:
        payload = {
            "error": response.status_text,
            "detail": response.data,
            "status_code": response.status_code,
        }
        response.data = payload
    else:
        logger.exception("Unhandled DRF exception", exc_info=exc)

    return response

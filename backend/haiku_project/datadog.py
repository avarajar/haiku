"""Datadog APM initialisation.

Import this module early (e.g. in wsgi.py or via ddtrace-run) to enable
automatic instrumentation of Django, psycopg2, and redis.

Usage with gunicorn:
    ddtrace-run gunicorn haiku_project.wsgi:application ...

Or call setup() manually before Django boots.
"""
from decouple import config


def setup() -> None:
    """Patch Django, psycopg2, and redis with ddtrace."""
    try:
        import ddtrace
        from ddtrace import patch_all, tracer

        tracer.configure(
            hostname=config("DD_AGENT_HOST", default="localhost"),
            port=config("DD_TRACE_AGENT_PORT", default=8126, cast=int),
        )

        patch_all(
            django=True,
            psycopg2=True,
            redis=True,
        )

        # Service metadata tags
        ddtrace.config.django["service_name"] = config("DD_SERVICE", default="haiku-backend")
        ddtrace.config.django["analytics_enabled"] = True

    except ImportError:
        pass  # ddtrace not installed — skip silently in test environments

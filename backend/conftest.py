"""Pytest configuration and fixtures for haiku backend."""
import django
from django.conf import settings
import pytest
from rest_framework.test import APIClient


def pytest_configure(config):
    """Override settings for tests."""
    settings.DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": ":memory:",
        }
    }
    settings.CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        }
    }
    # Disable Sentry during tests
    settings.SENTRY_DSN = ""


@pytest.fixture
def api_client():
    """Return a DRF APIClient instance."""
    return APIClient()


@pytest.fixture
def sample_item(db):
    """Return a single persisted Item."""
    from haiku_project.apps.items.models import Item

    return Item.objects.create(
        title="Sample Item",
        description="A sample description",
        completed=False,
    )


@pytest.fixture
def sample_items(db):
    """Return a list of 3 persisted Items."""
    from haiku_project.apps.items.models import Item

    items = [
        Item.objects.create(
            title="Item One",
            description="First item",
            completed=False,
        ),
        Item.objects.create(
            title="Item Two",
            description="Second item",
            completed=True,
        ),
        Item.objects.create(
            title="Item Three",
            description="",
            completed=False,
        ),
    ]
    return items

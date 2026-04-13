"""Items app configuration."""
from django.apps import AppConfig


class ItemsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "haiku_project.apps.items"
    label = "items"
    verbose_name = "Items"

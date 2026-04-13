"""Seed command — populate the database with sample Items."""
from django.core.management.base import BaseCommand
from haiku_project.apps.items.models import Item


SEED_DATA = [
    {
        "title": "Buy groceries",
        "description": "Milk, eggs, bread, and coffee",
        "completed": False,
    },
    {
        "title": "Write unit tests",
        "description": "Cover all CRUD endpoints with pytest",
        "completed": True,
    },
    {
        "title": "Deploy to AWS",
        "description": "Push Docker image and run migrations on ECS",
        "completed": False,
    },
]


class Command(BaseCommand):
    help = "Seed the database with sample Item records."

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Delete all existing items before seeding.",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            deleted, _ = Item.objects.all().delete()
            self.stdout.write(self.style.WARNING(f"Deleted {deleted} existing item(s)."))

        created = 0
        for data in SEED_DATA:
            _, was_created = Item.objects.get_or_create(title=data["title"], defaults=data)
            if was_created:
                created += 1

        self.stdout.write(self.style.SUCCESS(f"Seeded {created} item(s)."))

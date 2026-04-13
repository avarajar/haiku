"""Tests for the Items API."""
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from .models import Item


class ItemModelTest(TestCase):
    def test_str(self):
        item = Item(title="Test item")
        self.assertEqual(str(item), "Test item")

    def test_defaults(self):
        item = Item.objects.create(title="Default item")
        self.assertFalse(item.completed)
        self.assertEqual(item.description, "")


class ItemAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.list_url = reverse("item-list-create")
        self.item = Item.objects.create(
            title="First item",
            description="A description",
            completed=False,
        )
        self.detail_url = reverse("item-detail", kwargs={"pk": self.item.pk})

    # --- List ---
    def test_list_items(self):
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("results", response.data)
        self.assertEqual(response.data["count"], 1)

    def test_list_items_multiple(self):
        Item.objects.create(title="Second item")
        Item.objects.create(title="Third item")
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 3)

    def test_list_filter_completed_true(self):
        Item.objects.create(title="Done", completed=True)
        response = self.client.get(self.list_url, {"completed": "true"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertTrue(response.data["results"][0]["completed"])

    def test_list_filter_completed_false(self):
        Item.objects.create(title="Done", completed=True)
        response = self.client.get(self.list_url, {"completed": "false"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Only the setUp item is incomplete
        self.assertEqual(response.data["count"], 1)
        self.assertFalse(response.data["results"][0]["completed"])

    # --- Create ---
    def test_create_item(self):
        data = {"title": "New item", "description": "desc", "completed": False}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], "New item")
        self.assertEqual(response.data["description"], "desc")

    def test_create_item_title_required(self):
        response = self.client.post(self.list_url, {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_422_UNPROCESSABLE_ENTITY)

    def test_create_item_minimal(self):
        response = self.client.post(self.list_url, {"title": "Minimal"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertFalse(response.data["completed"])
        self.assertIn("id", response.data)

    def test_create_item_persisted(self):
        data = {"title": "Persisted", "completed": True}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Item.objects.filter(title="Persisted").exists())

    # --- Retrieve ---
    def test_retrieve_item(self):
        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], "First item")
        self.assertEqual(response.data["description"], "A description")

    def test_retrieve_not_found(self):
        response = self.client.get(reverse("item-detail", kwargs={"pk": 9999}))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # --- Update ---
    def test_update_item(self):
        data = {"title": "Updated", "description": "", "completed": True}
        response = self.client.put(self.detail_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], "Updated")
        self.assertTrue(response.data["completed"])

    def test_partial_update_item(self):
        response = self.client.patch(self.detail_url, {"completed": True}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["completed"])
        # title must be unchanged
        self.assertEqual(response.data["title"], "First item")

    def test_update_item_title_blank_rejected(self):
        data = {"title": "", "description": "", "completed": False}
        response = self.client.put(self.detail_url, data, format="json")
        self.assertIn(
            response.status_code,
            [status.HTTP_400_BAD_REQUEST, status.HTTP_422_UNPROCESSABLE_ENTITY],
        )

    # --- Delete ---
    def test_delete_item(self):
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Item.objects.filter(pk=self.item.pk).exists())

    def test_delete_not_found(self):
        response = self.client.delete(reverse("item-detail", kwargs={"pk": 9999}))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class HealthCheckTest(TestCase):
    def test_health_check(self):
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "ok")

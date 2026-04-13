"""Item serializers."""
from rest_framework import serializers
from .models import Item


class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = ["id", "title", "description", "completed", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_title(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Title must not be blank.")
        if len(value) > 255:
            raise serializers.ValidationError("Title must be 255 characters or fewer.")
        return value


class ItemCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating an item — description and completed are optional."""

    description = serializers.CharField(required=False, allow_blank=True, default="")
    completed = serializers.BooleanField(required=False, default=False)

    class Meta:
        model = Item
        fields = ["title", "description", "completed"]

    def validate_title(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Title must not be blank.")
        return value

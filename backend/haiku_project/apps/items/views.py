"""Item CRUD views."""
from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.pagination import PageNumberPagination

from .models import Item
from .serializers import ItemSerializer, ItemCreateSerializer


class ItemPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100


class ItemListCreateView(APIView):
    """GET /api/items/  — list all items (paginated).
    POST /api/items/ — create a new item."""

    def get(self, request: Request) -> Response:
        qs = Item.objects.all()

        # Optional filter by completed
        completed_param = request.query_params.get("completed")
        if completed_param is not None:
            if completed_param.lower() in ("true", "1"):
                qs = qs.filter(completed=True)
            elif completed_param.lower() in ("false", "0"):
                qs = qs.filter(completed=False)

        paginator = ItemPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = ItemSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request: Request) -> Response:
        serializer = ItemCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"error": "Validation failed.", "detail": serializer.errors},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        item = serializer.save()
        return Response(
            ItemSerializer(item).data,
            status=status.HTTP_201_CREATED,
        )


class ItemDetailView(APIView):
    """GET /api/items/:id/
    PUT /api/items/:id/
    DELETE /api/items/:id/"""

    def _get_object(self, pk: int):
        try:
            return Item.objects.get(pk=pk)
        except Item.DoesNotExist:
            return None

    def get(self, request: Request, pk: int) -> Response:
        item = self._get_object(pk)
        if item is None:
            return Response({"error": "Item not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(ItemSerializer(item).data)

    def put(self, request: Request, pk: int) -> Response:
        item = self._get_object(pk)
        if item is None:
            return Response({"error": "Item not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ItemSerializer(item, data=request.data, partial=False)
        if not serializer.is_valid():
            return Response(
                {"error": "Validation failed.", "detail": serializer.errors},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        serializer.save()
        return Response(serializer.data)

    def patch(self, request: Request, pk: int) -> Response:
        item = self._get_object(pk)
        if item is None:
            return Response({"error": "Item not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ItemSerializer(item, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(
                {"error": "Validation failed.", "detail": serializer.errors},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        serializer.save()
        return Response(serializer.data)

    def delete(self, request: Request, pk: int) -> Response:
        item = self._get_object(pk)
        if item is None:
            return Response({"error": "Item not found."}, status=status.HTTP_404_NOT_FOUND)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

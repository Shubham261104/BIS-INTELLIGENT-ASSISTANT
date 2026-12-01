"""Views for BIS Services module."""

from django.db.models import Q
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.pagination import PageNumberPagination

from .models import BISServiceCategory, BISService
from .serializers import (
    BISServiceCategorySerializer,
    BISServiceListSerializer,
    BISServiceDetailSerializer,
    AdminBISServiceSerializer,
)
from .permissions import StrictAdminOnly


# ─── Pagination ──────────────────────────────────────────────────────────────

class ServicesPagePagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 50


# ─── Public Views ─────────────────────────────────────────────────────────────

class ServicesListView(generics.ListAPIView):
    """
    Public endpoint: list all published services with filtering.
    GET /api/v1/services/
    Query params: search, category, audience, sort, page, page_size
    """
    permission_classes = [AllowAny]
    serializer_class = BISServiceListSerializer
    pagination_class = ServicesPagePagination

    def get_queryset(self):
        qs = BISService.objects.filter(publication_status='PUBLISHED')

        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(short_description__icontains=search) |
                Q(detailed_description__icontains=search) |
                Q(category__icontains=search)
            )

        category = self.request.query_params.get('category', '').strip()
        if category:
            qs = qs.filter(category__iexact=category)

        audience = self.request.query_params.get('audience', '').strip()
        if audience:
            qs = qs.filter(target_audience__iexact=audience)

        sort = self.request.query_params.get('sort', 'featured')
        if sort == 'name':
            qs = qs.order_by('name')
        elif sort == 'views':
            qs = qs.order_by('-view_count')
        elif sort == 'newest':
            qs = qs.order_by('-created_at')
        else:
            qs = qs.order_by('-is_featured', '-view_count', 'name')

        return qs

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            paginated = self.get_paginated_response(serializer.data)
            paginated.data['total_count'] = qs.count()
            return paginated
        serializer = self.get_serializer(qs, many=True)
        return Response({
            'results': serializer.data,
            'count': qs.count(),
            'total_count': qs.count(),
        })


class ServicesCategoriesView(APIView):
    """
    Public endpoint: all service categories with real service counts.
    GET /api/v1/services/categories/
    """
    permission_classes = [AllowAny]

    def get(self, request):
        categories = BISServiceCategory.objects.all().order_by('display_order', 'name')
        serializer = BISServiceCategorySerializer(categories, many=True)
        return Response({
            'results': serializer.data,
            'count': categories.count(),
        })


class ServicesSearchView(APIView):
    """
    Quick search autocomplete.
    GET /api/v1/services/search/?q=keyword
    """
    permission_classes = [AllowAny]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        if not q or len(q) < 2:
            return Response({'results': []})

        qs = BISService.objects.filter(
            publication_status='PUBLISHED'
        ).filter(
            Q(name__icontains=q) | Q(category__icontains=q)
        )[:10]

        return Response({
            'results': BISServiceListSerializer(qs, many=True).data
        })


class ServicesFeaturedView(generics.ListAPIView):
    """
    Public endpoint: featured services.
    GET /api/v1/services/featured/
    """
    permission_classes = [AllowAny]
    serializer_class = BISServiceListSerializer

    def get_queryset(self):
        return BISService.objects.filter(
            publication_status='PUBLISHED',
            is_featured=True
        ).order_by('-view_count')[:6]


class ServiceDetailView(APIView):
    """
    Public endpoint: single service detail + increment view count.
    GET /api/v1/services/<pk>/
    """
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            service = BISService.objects.get(pk=pk, publication_status='PUBLISHED')
        except BISService.DoesNotExist:
            return Response(
                {'detail': 'Service not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Increment view count atomically
        BISService.objects.filter(pk=pk).update(view_count=service.view_count + 1)
        service.refresh_from_db(fields=['view_count'])

        serializer = BISServiceDetailSerializer(service, context={'request': request})
        return Response(serializer.data)


class ServicesRelatedView(APIView):
    """
    Public endpoint: services related to <pk> (same category, exclude self).
    GET /api/v1/services/<pk>/related/
    """
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            service = BISService.objects.get(pk=pk)
        except BISService.DoesNotExist:
            return Response({'results': []})

        related = BISService.objects.filter(
            category=service.category,
            publication_status='PUBLISHED'
        ).exclude(id=pk)[:4]

        return Response({
            'results': BISServiceListSerializer(related, many=True).data
        })


# ─── Admin Views ──────────────────────────────────────────────────────────────

class AdminServicesPagePagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class AdminServicesListCreateView(APIView):
    """
    Admin: list all services (any status) and create new service.
    GET/POST /api/v1/admin/services/
    """
    permission_classes = [StrictAdminOnly]
    pagination_class = AdminServicesPagePagination

    def get(self, request):
        qs = BISService.objects.all()

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(category__icontains=search)
            )

        pub_status = request.query_params.get('status', '').strip()
        if pub_status:
            qs = qs.filter(publication_status=pub_status.upper())

        category = request.query_params.get('category', '').strip()
        if category:
            qs = qs.filter(category__iexact=category)

        qs = qs.order_by('-created_at')

        paginator = AdminServicesPagePagination()
        page = paginator.paginate_queryset(qs, request)
        if page is not None:
            serializer = AdminBISServiceSerializer(page, many=True)
            resp = paginator.get_paginated_response(serializer.data)
            resp.data['total_count'] = qs.count()
            return resp

        serializer = AdminBISServiceSerializer(qs, many=True)
        return Response({
            'results': serializer.data,
            'count': qs.count(),
            'total_count': qs.count(),
        })

    def post(self, request):
        serializer = AdminBISServiceSerializer(data=request.data)
        if serializer.is_valid():
            service = serializer.save()
            return Response(
                AdminBISServiceSerializer(service).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminServicesDetailView(APIView):
    """
    Admin: retrieve, update, or soft-delete a single service.
    GET/PUT/PATCH/DELETE /api/v1/admin/services/<pk>/
    """
    permission_classes = [StrictAdminOnly]

    def _get_service(self, pk):
        try:
            return BISService.objects.get(pk=pk)
        except BISService.DoesNotExist:
            return None

    def get(self, request, pk):
        service = self._get_service(pk)
        if not service:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(AdminBISServiceSerializer(service).data)

    def put(self, request, pk):
        service = self._get_service(pk)
        if not service:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminBISServiceSerializer(service, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk):
        service = self._get_service(pk)
        if not service:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminBISServiceSerializer(service, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        service = self._get_service(pk)
        if not service:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        # Soft delete: archive instead of hard delete
        service.publication_status = 'ARCHIVED'
        service.save(update_fields=['publication_status', 'updated_at'])
        return Response(
            {'detail': f'Service "{service.name}" archived successfully.'},
            status=status.HTTP_200_OK
        )

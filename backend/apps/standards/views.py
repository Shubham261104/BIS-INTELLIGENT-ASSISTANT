from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.db.models import Q, F, Count
from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger
from django.shortcuts import get_object_or_404

from .models import IndianStandard, StandardCategory
from .serializers import (
    IndianStandardListSerializer,
    IndianStandardDetailSerializer,
    StandardCategorySerializer,
    AdminIndianStandardSerializer,
)
from .permissions import IsAdminUserRole, StrictAdminOnly


def paginate_queryset(queryset, request, default_page_size=12, max_page_size=100):
    """
    Standard pagination helper with robust page boundaries.
    """
    try:
        page_size = int(request.query_params.get('page_size', default_page_size))
        page_size = max(1, min(page_size, max_page_size))
    except (ValueError, TypeError):
        page_size = default_page_size

    paginator = Paginator(queryset, page_size)
    page_number = request.query_params.get('page', 1)

    try:
        page_obj = paginator.page(page_number)
    except PageNotAnInteger:
        page_obj = paginator.page(1)
    except EmptyPage:
        page_obj = paginator.page(paginator.num_pages) if paginator.num_pages > 0 else []

    current_page = page_obj.number if hasattr(page_obj, 'number') else 1

    return {
        'count': paginator.count,
        'total_pages': paginator.num_pages,
        'current_page': current_page,
        'page_size': page_size,
        'has_next': page_obj.has_next() if hasattr(page_obj, 'has_next') else False,
        'has_previous': page_obj.has_previous() if hasattr(page_obj, 'has_previous') else False,
        'results': page_obj.object_list if hasattr(page_obj, 'object_list') else [],
    }


class StandardsListView(APIView):
    """
    Public and Authenticated API for browsing and filtering Indian Standards.
    Supports query parameters:
      - search: substring match on is_number, title, description, scope, technical_committee
      - category: match on standard category
      - year: publication_year filter
      - status: Mandatory / Voluntary / Under Revision / etc.
      - ordering: recently_added (-created_at), is_number, title, year (-publication_year), popular (-view_count)
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = IndianStandard.objects.filter(is_archived=False)

        # 1. Search Query
        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(is_number__icontains=search) |
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(scope__icontains=search) |
                Q(technical_committee__icontains=search)
            )

        # 2. Category Filter
        category = request.query_params.get('category', '').strip()
        if category and category.lower() != 'all':
            qs = qs.filter(category__iexact=category)

        # 3. Year Filter
        year = request.query_params.get('year', '').strip()
        if year and year.lower() != 'all':
            qs = qs.filter(publication_year=year)

        # 4. Status Filter
        status_filter = request.query_params.get('status', '').strip()
        if status_filter and status_filter.lower() != 'all':
            qs = qs.filter(status__iexact=status_filter)

        # 5. Popular Filter
        popular = request.query_params.get('popular', '').strip()
        if popular.lower() in ['1', 'true']:
            qs = qs.filter(is_popular=True)

        # 6. Sorting / Ordering
        ordering = request.query_params.get('ordering', '').strip().lower()
        if ordering == 'recently_added':
            qs = qs.order_by('-created_at', '-id')
        elif ordering == 'is_number':
            qs = qs.order_by('is_number')
        elif ordering == 'alphabetical' or ordering == 'title':
            qs = qs.order_by('title')
        elif ordering == 'year':
            qs = qs.order_by('-publication_year', '-id')
        elif ordering == 'popular':
            qs = qs.order_by('-view_count', '-is_popular')
        else:
            qs = qs.order_by('-is_popular', '-view_count', 'is_number')

        paginated = paginate_queryset(qs, request, default_page_size=12)
        serializer = IndianStandardListSerializer(paginated['results'], many=True)
        paginated['results'] = serializer.data

        # Add total available standards count across entire DB
        paginated['total_available'] = IndianStandard.objects.filter(is_archived=False).count()

        return Response(paginated, status=status.HTTP_200_OK)


class StandardsCategoriesView(APIView):
    """
    Returns all defined categories along with actual real-time count of standards
    in each category from the MySQL database.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        # Annotate category counts directly from database
        categories = StandardCategory.objects.all().order_by('display_order', 'name')
        
        # Real-time counts mapped by category name
        db_counts = dict(
            IndianStandard.objects.filter(is_archived=False)
            .values('category')
            .annotate(c=Count('id'))
            .values_list('category', 'c')
        )

        cat_list = []
        for cat in categories:
            cat_list.append({
                'id': cat.id,
                'name': cat.name,
                'slug': cat.slug,
                'division_code': cat.division_code,
                'icon': cat.icon,
                'description': cat.description,
                'standards_count': db_counts.get(cat.name, 0),
            })

        total_standards = IndianStandard.objects.filter(is_archived=False).count()

        return Response({
            'total_standards': total_standards,
            'categories': cat_list,
        }, status=status.HTTP_200_OK)


class StandardsSearchView(APIView):
    """
    Dedicated fast search endpoint for autocomplete suggestions & quick queries.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        query = request.query_params.get('q', '').strip()
        if not query:
            return Response({'count': 0, 'results': []})

        qs = IndianStandard.objects.filter(is_archived=False).filter(
            Q(is_number__icontains=query) |
            Q(title__icontains=query) |
            Q(category__icontains=query)
        )[:10]

        serializer = IndianStandardListSerializer(qs, many=True)
        return Response({
            'count': len(serializer.data),
            'results': serializer.data,
        }, status=status.HTTP_200_OK)


class StandardsDetailView(APIView):
    """
    Detailed information for a single Indian Standard.
    Atomically increments view_count and records UserActivity if logged in.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        try:
            # Lookup by ID or by is_number if string provided
            if pk.isdigit():
                standard = get_object_or_404(IndianStandard, pk=int(pk), is_archived=False)
            else:
                standard = get_object_or_404(IndianStandard, is_number__iexact=pk, is_archived=False)
        except Exception:
            return Response(
                {'detail': 'Standard not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Atomic increment of view count
        IndianStandard.objects.filter(pk=standard.pk).update(view_count=F('view_count') + 1)
        standard.refresh_from_db(fields=['view_count'])

        # Record activity if user is authenticated
        if request.user and request.user.is_authenticated:
            try:
                from apps.dashboard.models import UserActivity
                UserActivity.objects.create(
                    user=request.user,
                    activity_type='VIEWED_STANDARD',
                    description=f"Viewed {standard.is_number} ({standard.title[:40]})",
                    metadata={'is_number': standard.is_number, 'category': standard.category}
                )
            except Exception:
                pass

        serializer = IndianStandardDetailSerializer(standard)
        return Response(serializer.data, status=status.HTTP_200_OK)


class StandardsRelatedView(APIView):
    """
    Returns up to 6 related standards in the same category, excluding current standard.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        standard = get_object_or_404(IndianStandard, pk=pk, is_archived=False)
        related = IndianStandard.objects.filter(
            category=standard.category,
            is_archived=False
        ).exclude(pk=standard.pk).order_by('-is_popular', '-view_count')[:6]

        serializer = IndianStandardListSerializer(related, many=True)
        return Response({
            'count': len(serializer.data),
            'category': standard.category,
            'results': serializer.data,
        }, status=status.HTTP_200_OK)


# ─── ADMIN VIEWS ──────────────────────────────────────────────────

class AdminStandardsListCreateView(APIView):
    """
    Admin API to view all standards (including archived) and create new standards.
    Strictly protected by IsAdminUserRole / StrictAdminOnly.
    """
    permission_classes = [StrictAdminOnly]

    def get(self, request):
        qs = IndianStandard.objects.all()

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(is_number__icontains=search) |
                Q(title__icontains=search) |
                Q(category__icontains=search)
            )

        category = request.query_params.get('category', '').strip()
        if category and category.lower() != 'all':
            qs = qs.filter(category__iexact=category)

        status_filter = request.query_params.get('status', '').strip()
        if status_filter and status_filter.lower() != 'all':
            qs = qs.filter(status__iexact=status_filter)

        include_archived = request.query_params.get('archived', 'false').lower()
        if include_archived != 'true':
            qs = qs.filter(is_archived=False)

        qs = qs.order_by('-id')
        paginated = paginate_queryset(qs, request, default_page_size=20)
        serializer = AdminIndianStandardSerializer(paginated['results'], many=True)
        paginated['results'] = serializer.data

        return Response(paginated, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = AdminIndianStandardSerializer(data=request.data)
        if serializer.is_valid():
            standard = serializer.save()

            # Record admin activity
            try:
                from apps.dashboard.models import UserActivity
                UserActivity.objects.create(
                    user=request.user,
                    activity_type='SEARCHED_STANDARDS',
                    description=f"Admin created Indian Standard {standard.is_number}",
                    metadata={'is_number': standard.is_number, 'title': standard.title}
                )
            except Exception:
                pass

            return Response({
                'message': f"Standard '{standard.is_number}' created successfully.",
                'data': serializer.data
            }, status=status.HTTP_201_CREATED)

        return Response({
            'message': 'Failed to create standard due to validation errors.',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class AdminStandardsDetailView(APIView):
    """
    Admin API to retrieve, update, or delete / archive a standard by ID.
    Strictly restricted to Administrators.
    """
    permission_classes = [StrictAdminOnly]

    def get(self, request, pk):
        standard = get_object_or_404(IndianStandard, pk=pk)
        serializer = AdminIndianStandardSerializer(standard)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, pk):
        standard = get_object_or_404(IndianStandard, pk=pk)
        serializer = AdminIndianStandardSerializer(standard, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': f"Standard '{standard.is_number}' updated successfully.",
                'data': serializer.data
            }, status=status.HTTP_200_OK)
        return Response({
            'message': 'Failed to update standard.',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk):
        standard = get_object_or_404(IndianStandard, pk=pk)
        serializer = AdminIndianStandardSerializer(standard, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': f"Standard '{standard.is_number}' updated successfully.",
                'data': serializer.data
            }, status=status.HTTP_200_OK)
        return Response({
            'message': 'Failed to update standard.',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        standard = get_object_or_404(IndianStandard, pk=pk)
        is_num = standard.is_number
        
        # Soft-delete by setting is_archived=True or hard delete if specified
        hard_delete = request.query_params.get('hard', 'false').lower() == 'true'
        if hard_delete:
            standard.delete()
            msg = f"Standard '{is_num}' permanently deleted."
        else:
            standard.is_archived = True
            standard.save(update_fields=['is_archived'])
            msg = f"Standard '{is_num}' archived successfully."

        return Response({
            'message': msg
        }, status=status.HTTP_200_OK)

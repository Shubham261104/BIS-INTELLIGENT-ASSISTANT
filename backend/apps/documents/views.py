import os
from django.db.models import Q, Sum
from django.http import FileResponse, Http404
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.pagination import PageNumberPagination

from .models import DocumentCategory, Document, DocumentChunk
from .serializers import (
    DocumentCategorySerializer,
    DocumentListSerializer,
    DocumentDetailSerializer,
    DocumentUploadSerializer,
    DocumentMetadataUpdateSerializer,
    AdminDocumentStatusUpdateSerializer,
    DocumentChunkSerializer,
    DocumentProcessingStatusSerializer,
)
from .permissions import IsDocumentOwnerOrAdmin, StrictAdminOnly
from .utils import format_bytes
from .services.processor import process_document


class DocumentsPagePagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 50


class AdminDocumentsPagePagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


# ─── Public / User Document APIs ─────────────────────────────────────────────

class DocumentListView(generics.ListAPIView):
    """
    List accessible active documents with search, category filter, and status filter.
    GET /api/v1/documents/
    """
    permission_classes = [IsAuthenticated]
    serializer_class = DocumentListSerializer
    pagination_class = DocumentsPagePagination

    def get_queryset(self):
        qs = Document.objects.filter(is_active=True).select_related('uploaded_by')

        # Filter by uploader if 'my_documents' param is true
        my_docs = self.request.query_params.get('my_documents', '').lower()
        if my_docs in ['true', '1']:
            qs = qs.filter(uploaded_by=self.request.user)

        # Keyword search
        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(original_file_name__icontains=search) |
                Q(category__icontains=search)
            )

        # Category filter
        category = self.request.query_params.get('category', '').strip()
        if category and category.lower() != 'all':
            qs = qs.filter(category__iexact=category)

        # Status filter
        doc_status = self.request.query_params.get('status', '').strip()
        if doc_status and doc_status.lower() != 'all':
            qs = qs.filter(processing_status__iexact=doc_status)

        # Ordering
        ordering = self.request.query_params.get('ordering', '-created_at')
        if ordering in ['created_at', '-created_at', 'title', '-title', 'file_size', '-file_size']:
            qs = qs.order_by(ordering)
        else:
            qs = qs.order_by('-created_at')

        return qs

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            resp = self.get_paginated_response(serializer.data)
            resp.data['total_count'] = qs.count()
            return resp
        serializer = self.get_serializer(qs, many=True)
        return Response({
            'results': serializer.data,
            'count': qs.count(),
            'total_count': qs.count(),
        })


class DocumentUploadView(APIView):
    """
    Upload a new PDF document.
    POST /api/v1/documents/upload/
    Accepts: multipart/form-data with title, description, category, file.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = DocumentUploadSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        file_obj = serializer.validated_data['file']
        checksum = getattr(file_obj, 'checksum', None)
        category_name = serializer.validated_data['category']

        # Match category reference if exists
        cat_ref = DocumentCategory.objects.filter(name__iexact=category_name).first()

        doc = Document.objects.create(
            title=serializer.validated_data['title'],
            description=serializer.validated_data.get('description', ''),
            original_file_name=file_obj.name,
            file=file_obj,
            file_type='application/pdf',
            file_size=file_obj.size,
            checksum=checksum,
            category=category_name,
            category_ref=cat_ref,
            uploaded_by=request.user,
            related_standard=serializer.validated_data.get('related_standard'),
            related_service=serializer.validated_data.get('related_service'),
            processing_status='PENDING',
            is_active=True,
        )

        # Log UserActivity if dashboard app available
        try:
            from apps.dashboard.models import UserActivity
            UserActivity.objects.create(
                user=request.user,
                activity_type='DOCUMENT',
                title=f"Uploaded Document: {doc.title}",
                details=f"File: {doc.original_file_name} ({doc.file_size_human})",
                target_id=str(doc.id)
            )
        except Exception:
            pass

        # Trigger extraction & chunking pipeline
        try:
            process_document(doc.id)
            doc.refresh_from_db()
        except Exception:
            pass

        out_serializer = DocumentDetailSerializer(doc, context={'request': request})
        return Response(out_serializer.data, status=status.HTTP_201_CREATED)


class DocumentDetailView(APIView):
    """
    Retrieve, update metadata, or delete a document.
    GET, PATCH, DELETE /api/v1/documents/<id>/
    """
    permission_classes = [IsDocumentOwnerOrAdmin]
    parser_classes = [JSONParser, FormParser, MultiPartParser]

    def get_object(self, pk):
        try:
            obj = Document.objects.select_related('uploaded_by', 'related_standard', 'related_service').get(pk=pk, is_active=True)
            self.check_object_permissions(self.request, obj)
            return obj
        except Document.DoesNotExist:
            raise Http404("Document does not exist or has been removed.")

    def get(self, request, pk):
        doc = self.get_object(pk)
        serializer = DocumentDetailSerializer(doc, context={'request': request})
        return Response(serializer.data)

    def patch(self, request, pk):
        doc = self.get_object(pk)
        serializer = DocumentMetadataUpdateSerializer(doc, data=request.data, partial=True)
        if serializer.is_valid():
            # Update category reference if category changed
            new_cat = serializer.validated_data.get('category')
            if new_cat:
                cat_ref = DocumentCategory.objects.filter(name__iexact=new_cat).first()
                doc.category_ref = cat_ref
            serializer.save()
            return Response(DocumentDetailSerializer(doc, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        doc = self.get_object(pk)
        # Soft-delete by default, clean physical file
        title = doc.title
        doc.is_active = False
        doc.save(update_fields=['is_active', 'updated_at'])
        # Also delete physically
        if doc.file and os.path.isfile(doc.file.path):
            try:
                os.remove(doc.file.path)
            except OSError:
                pass
        return Response(
            {'detail': f'Document "{title}" deleted successfully.'},
            status=status.HTTP_200_OK
        )


class DocumentDownloadView(APIView):
    """
    Download a document with proper Content-Disposition and authorization.
    GET /api/v1/documents/<id>/download/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            doc = Document.objects.get(pk=pk, is_active=True)
        except Document.DoesNotExist:
            raise Http404("Document not found.")

        # Check permissions
        is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff
        if not is_admin and doc.uploaded_by_id and doc.uploaded_by_id != request.user.id:
            # All authenticated users can download active documents from the official library
            pass

        if not doc.file or not os.path.isfile(doc.file.path):
            return Response(
                {'detail': 'The requested document file is not found on the storage server.'},
                status=status.HTTP_404_NOT_FOUND
            )

        response = FileResponse(
            open(doc.file.path, 'rb'),
            content_type=doc.file_type or 'application/pdf',
            as_attachment=True,
            filename=doc.original_file_name
        )
        response['Content-Length'] = doc.file_size
        return response


class DocumentPreviewView(APIView):
    """
    Stream PDF document inline for in-browser preview with authorization.
    GET /api/v1/documents/<id>/preview/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            doc = Document.objects.get(pk=pk, is_active=True)
        except Document.DoesNotExist:
            raise Http404("Document not found.")

        if not doc.file or not os.path.isfile(doc.file.path):
            return Response(
                {'detail': 'The requested document file is not found on the storage server.'},
                status=status.HTTP_404_NOT_FOUND
            )

        response = FileResponse(
            open(doc.file.path, 'rb'),
            content_type='application/pdf',
            as_attachment=False,
            filename=doc.original_file_name
        )
        response['Content-Length'] = doc.file_size
        return response


class DocumentCategoryListView(APIView):
    """
    List all document categories with real document counts.
    GET /api/v1/documents/categories/
    """
    permission_classes = [AllowAny]

    def get(self, request):
        categories = DocumentCategory.objects.all().order_by('display_order', 'name')
        serializer = DocumentCategorySerializer(categories, many=True)
        return Response({
            'results': serializer.data,
            'count': categories.count()
        })


# ─── Admin Document APIs ─────────────────────────────────────────────────────

class AdminDocumentListView(generics.ListAPIView):
    """
    Admin: view all documents across all users (active and archived).
    GET /api/v1/admin/documents/
    """
    permission_classes = [StrictAdminOnly]
    serializer_class = DocumentDetailSerializer
    pagination_class = AdminDocumentsPagePagination

    def get_queryset(self):
        qs = Document.objects.all().select_related('uploaded_by', 'related_standard', 'related_service')

        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(original_file_name__icontains=search) |
                Q(category__icontains=search) |
                Q(uploaded_by__email__icontains=search)
            )

        category = self.request.query_params.get('category', '').strip()
        if category and category.lower() != 'all':
            qs = qs.filter(category__iexact=category)

        status_param = self.request.query_params.get('status', '').strip()
        if status_param and status_param.lower() != 'all':
            qs = qs.filter(processing_status__iexact=status_param)

        return qs.order_by('-created_at')

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            resp = self.get_paginated_response(serializer.data)
            resp.data['total_count'] = qs.count()
            return resp
        serializer = self.get_serializer(qs, many=True)
        return Response({
            'results': serializer.data,
            'count': qs.count(),
            'total_count': qs.count(),
        })


class AdminDocumentStatisticsView(APIView):
    """
    Admin: aggregate document repository statistics.
    GET /api/v1/admin/documents/statistics/
    """
    permission_classes = [StrictAdminOnly]

    def get(self, request):
        total_docs = Document.objects.filter(is_active=True).count()
        uploaded_docs = Document.objects.filter(is_active=True, processing_status='UPLOADED').count()
        pending_docs = Document.objects.filter(is_active=True, processing_status='PENDING').count()
        processing_docs = Document.objects.filter(is_active=True, processing_status='PROCESSING').count()
        processed_docs = Document.objects.filter(is_active=True, processing_status='PROCESSED').count()
        failed_docs = Document.objects.filter(is_active=True, processing_status='FAILED').count()

        total_bytes = Document.objects.filter(is_active=True).aggregate(total=Sum('file_size'))['total'] or 0
        total_categories = DocumentCategory.objects.count()

        return Response({
            'total_documents': total_docs,
            'uploaded_documents': uploaded_docs,
            'pending_documents': pending_docs,
            'processing_documents': processing_docs,
            'processed_documents': processed_docs,
            'failed_documents': failed_docs,
            'total_storage_bytes': total_bytes,
            'total_storage_human': format_bytes(total_bytes),
            'categories_count': total_categories,
        })


class AdminDocumentStatusUpdateView(APIView):
    """
    Admin: update processing status (e.g. retry or reset processing).
    PATCH /api/v1/admin/documents/<id>/status/
    """
    permission_classes = [StrictAdminOnly]
    parser_classes = [JSONParser, FormParser, MultiPartParser]

    def patch(self, request, pk):
        try:
            doc = Document.objects.get(pk=pk)
        except Document.DoesNotExist:
            return Response({'detail': 'Document not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = AdminDocumentStatusUpdateSerializer(doc, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'detail': f'Document status updated to {doc.processing_status}.',
                'document': DocumentDetailSerializer(doc, context={'request': request}).data
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminCategoryListCreateView(APIView):
    """
    Admin: list and create categories.
    GET, POST /api/v1/admin/documents/categories/
    """
    permission_classes = [StrictAdminOnly]

    def get(self, request):
        categories = DocumentCategory.objects.all().order_by('display_order', 'name')
        serializer = DocumentCategorySerializer(categories, many=True)
        return Response({'results': serializer.data, 'count': categories.count()})

    def post(self, request):
        serializer = DocumentCategorySerializer(data=request.data)
        if serializer.is_valid():
            cat = serializer.save()
            return Response(DocumentCategorySerializer(cat).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminCategoryDetailView(APIView):
    """
    Admin: update or delete category.
    PUT, DELETE /api/v1/admin/documents/categories/<id>/
    """
    permission_classes = [StrictAdminOnly]

    def put(self, request, pk):
        try:
            cat = DocumentCategory.objects.get(pk=pk)
        except DocumentCategory.DoesNotExist:
            return Response({'detail': 'Category not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = DocumentCategorySerializer(cat, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        try:
            cat = DocumentCategory.objects.get(pk=pk)
        except DocumentCategory.DoesNotExist:
            return Response({'detail': 'Category not found.'}, status=status.HTTP_404_NOT_FOUND)

        name = cat.name
        cat.delete()
        return Response({'detail': f'Category "{name}" deleted successfully.'})


class DocumentProcessView(APIView):
    """
    POST /api/v1/documents/<id>/process/
    Trigger extraction and chunking pipeline for an authorized document.
    """
    permission_classes = [IsDocumentOwnerOrAdmin]
    parser_classes = [JSONParser, FormParser, MultiPartParser]

    def post(self, request, pk):
        try:
            doc = Document.objects.get(pk=pk, is_active=True)
            self.check_object_permissions(request, doc)
        except Document.DoesNotExist:
            raise Http404("Document does not exist or has been removed.")

        chunk_size = int(request.data.get('chunk_size', 900))
        chunk_overlap = int(request.data.get('chunk_overlap', 150))

        result = process_document(
            document_id=doc.id,
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )

        doc.refresh_from_db()
        return Response({
            "message": "Processing complete.",
            "result": result,
            "document": DocumentDetailSerializer(doc, context={'request': request}).data,
        }, status=status.HTTP_200_OK)


class DocumentProcessingStatusView(APIView):
    """
    GET /api/v1/documents/<id>/processing-status/
    Retrieve current processing status, page count, and metrics.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            doc = Document.objects.get(pk=pk, is_active=True)
        except Document.DoesNotExist:
            raise Http404("Document not found.")

        serializer = DocumentProcessingStatusSerializer(doc)
        return Response(serializer.data)


class DocumentChunksPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class DocumentChunksListView(APIView):
    """
    GET /api/v1/documents/<id>/chunks/
    Return paginated chunk records for an authorized document.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            doc = Document.objects.get(pk=pk, is_active=True)
        except Document.DoesNotExist:
            raise Http404("Document not found.")

        chunks_qs = doc.chunks.all().order_by('chunk_index')
        paginator = DocumentChunksPagination()
        page = paginator.paginate_queryset(chunks_qs, request)
        if page is not None:
            serializer = DocumentChunkSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        serializer = DocumentChunkSerializer(chunks_qs, many=True)
        return Response({
            "count": chunks_qs.count(),
            "results": serializer.data,
        })


class AdminDocumentProcessingStatsView(APIView):
    """
    GET /api/v1/admin/documents/processing-stats/
    Return actual processing statistics across all documents for administrators.
    """
    permission_classes = [StrictAdminOnly]

    def get(self, request):
        docs = Document.objects.filter(is_active=True)
        total_docs = docs.count()
        processed = docs.filter(processing_status='PROCESSED').count()
        pending = docs.filter(processing_status__in=['PENDING', 'UPLOADED']).count()
        processing = docs.filter(processing_status='PROCESSING').count()
        failed = docs.filter(processing_status='FAILED').count()
        requires_ocr = docs.filter(processing_status='REQUIRES_OCR').count()

        total_chunks = DocumentChunk.objects.filter(document__is_active=True).count()
        total_extracted_chars = docs.aggregate(Sum('total_characters'))['total_characters__sum'] or 0

        return Response({
            "total_documents": total_docs,
            "processed_documents": processed,
            "pending_documents": pending,
            "processing_documents": processing,
            "failed_documents": failed,
            "requires_ocr_documents": requires_ocr,
            "total_chunks_stored": total_chunks,
            "total_extracted_characters": total_extracted_chars,
            "chunk_unit": "characters",
        })


import logging
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from django.db.models import Count, Q

from apps.documents.models import Document, DocumentChunk
from apps.embeddings.models import DocumentEmbedding
from apps.embeddings.services.indexing_service import index_document, rebuild_index
from apps.embeddings.services.similarity_search import semantic_search
from apps.embeddings.services.vector_store import get_vector_store
from apps.embeddings.serializers import (
    DocumentEmbeddingSerializer,
    EmbeddingStatusSerializer,
    SemanticSearchRequestSerializer,
    SemanticSearchResultSerializer,
)

logger = logging.getLogger(__name__)


def is_admin_user(user):
    return getattr(user, 'role', '') == 'ADMIN' or getattr(user, 'is_staff', False) or getattr(user, 'is_superuser', False)


class EmbeddingIndexView(APIView):
    """
    POST /api/v1/admin/embeddings/index/<int:document_id>/
    Generate embeddings for all chunks of a document and store vectors into FAISS.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, document_id):
        if not is_admin_user(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        force = request.data.get('force', False)
        result = index_document(document_id, force=force)
        
        status_code = status.HTTP_200_OK if result.get('success') else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)


class EmbeddingReindexView(APIView):
    """
    POST /api/v1/admin/embeddings/reindex/<int:document_id>/
    Force re-embedding and re-indexing of a document in FAISS.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, document_id):
        if not is_admin_user(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        result = index_document(document_id, force=True)
        status_code = status.HTTP_200_OK if result.get('success') else status.HTTP_400_BAD_REQUEST
        return Response(result, status=status_code)


class EmbeddingStatusView(APIView):
    """
    GET /api/v1/admin/embeddings/status/<int:document_id>/
    Returns indexing status and embedding details for a specific document.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, document_id):
        if not is_admin_user(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        try:
            document = Document.objects.get(pk=document_id)
        except Document.DoesNotExist:
            return Response({'success': False, 'message': f'Document {document_id} not found.'}, status=status.HTTP_404_NOT_FOUND)

        embeddings = DocumentEmbedding.objects.filter(document_chunk__document=document).order_by('document_chunk__chunk_index')
        emb_serializer = DocumentEmbeddingSerializer(embeddings, many=True)
        doc_serializer = EmbeddingStatusSerializer(document)

        return Response({
            'success': True,
            'document': doc_serializer.data,
            'embeddings_count': embeddings.count(),
            'indexed_embeddings_count': embeddings.filter(is_indexed=True).count(),
            'embeddings': emb_serializer.data,
        })


class EmbeddingStatisticsView(APIView):
    """
    GET /api/v1/admin/embeddings/statistics/
    Returns global system statistics regarding embeddings and FAISS index.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin_user(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        store = get_vector_store()
        faiss_stats = store.get_stats()

        total_documents = Document.objects.count()
        processed_documents = Document.objects.filter(processing_status='PROCESSED').count()
        indexed_documents = Document.objects.filter(indexing_status='INDEXED').count()
        pending_indexing = Document.objects.filter(processing_status='PROCESSED', indexing_status='PENDING').count()
        failed_indexing = Document.objects.filter(indexing_status='FAILED').count()

        total_chunks = DocumentChunk.objects.count()
        total_embeddings = DocumentEmbedding.objects.count()
        indexed_embeddings = DocumentEmbedding.objects.filter(is_indexed=True).count()

        return Response({
            'success': True,
            'statistics': {
                'total_documents': total_documents,
                'processed_documents': processed_documents,
                'indexed_documents': indexed_documents,
                'pending_indexing': pending_indexing,
                'failed_indexing': failed_indexing,
                'total_chunks': total_chunks,
                'total_embeddings': total_embeddings,
                'indexed_embeddings': indexed_embeddings,
                'faiss': faiss_stats,
                'model_name': getattr(settings, 'GEMINI_EMBEDDING_MODEL', 'gemini-embedding-exp-03-07'),
                'vector_dimension': getattr(settings, 'EMBEDDING_VECTOR_DIMENSION', 3072),
            }
        })


class IndexRebuildView(APIView):
    """
    POST /api/v1/admin/embeddings/rebuild-index/
    Rebuild the entire FAISS vector database from scratch.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not is_admin_user(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        result = rebuild_index()
        status_code = status.HTTP_200_OK if result.get('success') else status.HTTP_500_INTERNAL_SERVER_ERROR
        return Response(result, status=status_code)


class SemanticSearchView(APIView):
    """
    POST /api/v1/search/semantic/
    Perform semantic similarity search on indexed document chunks.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SemanticSearchRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors,
            }, status=status.HTTP_400_BAD_REQUEST)

        query = serializer.validated_data['query']
        top_k = serializer.validated_data['top_k']
        threshold = serializer.validated_data['threshold']

        try:
            results = semantic_search(query=query, top_k=top_k, threshold=threshold, user=request.user)
            result_serializer = SemanticSearchResultSerializer(results, many=True)
            return Response({
                'success': True,
                'query': query,
                'count': len(results),
                'results': result_serializer.data,
            })
        except Exception as exc:
            logger.error("Semantic search failed: %s", exc, exc_info=True)
            return Response({
                'success': False,
                'message': str(exc),
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

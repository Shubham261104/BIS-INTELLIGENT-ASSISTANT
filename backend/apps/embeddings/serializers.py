from rest_framework import serializers
from apps.embeddings.models import DocumentEmbedding
from apps.documents.models import DocumentChunk, Document


class DocumentEmbeddingSerializer(serializers.ModelSerializer):
    chunk_index = serializers.IntegerField(source='document_chunk.chunk_index', read_only=True)
    page_start = serializers.IntegerField(source='document_chunk.page_start', read_only=True)
    page_end = serializers.IntegerField(source='document_chunk.page_end', read_only=True)
    document_title = serializers.CharField(source='document_chunk.document.title', read_only=True)

    class Meta:
        model = DocumentEmbedding
        fields = [
            'id',
            'document_chunk',
            'chunk_index',
            'page_start',
            'page_end',
            'document_title',
            'embedding_model',
            'vector_dimension',
            'faiss_vector_id',
            'content_hash',
            'is_indexed',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields


class EmbeddingStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = [
            'id',
            'title',
            'category',
            'processing_status',
            'total_chunks',
            'indexing_status',
            'indexing_error',
            'last_indexed_at',
            'total_embeddings',
        ]
        read_only_fields = fields


class SemanticSearchRequestSerializer(serializers.Serializer):
    query = serializers.CharField(max_length=2000, required=True, allow_blank=False)
    top_k = serializers.IntegerField(required=False, default=5, min_value=1, max_value=20)
    threshold = serializers.FloatField(required=False, default=0.0, min_value=0.0, max_value=1.0)


class SemanticSearchResultSerializer(serializers.Serializer):
    rank = serializers.IntegerField()
    score = serializers.FloatField()
    chunk_id = serializers.IntegerField()
    chunk_index = serializers.IntegerField()
    document_id = serializers.IntegerField()
    document_title = serializers.CharField()
    document_category = serializers.CharField()
    page_start = serializers.IntegerField()
    page_end = serializers.IntegerField()
    content = serializers.CharField()

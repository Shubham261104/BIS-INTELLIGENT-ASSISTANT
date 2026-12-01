from django.contrib import admin
from apps.embeddings.models import DocumentEmbedding


@admin.register(DocumentEmbedding)
class DocumentEmbeddingAdmin(admin.ModelAdmin):
    list_display = ('id', 'document_chunk', 'embedding_model', 'vector_dimension', 'faiss_vector_id', 'is_indexed', 'created_at')
    list_filter = ('embedding_model', 'is_indexed', 'created_at')
    search_fields = ('document_chunk__document__title', 'document_chunk__content', 'faiss_vector_id')
    readonly_fields = ('created_at', 'updated_at')

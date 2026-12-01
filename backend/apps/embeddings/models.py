"""
Embeddings models for BIS Intelligent Assistant.
Tracks embedding metadata and FAISS vector index mapping for DocumentChunks.
"""

from django.db import models


class DocumentEmbedding(models.Model):
    """
    Stores metadata about an embedding generated for a DocumentChunk.
    The actual embedding vector lives in the FAISS index on disk;
    this record keeps the bridge between MySQL (chunk) and FAISS (vector ID).
    """
    document_chunk = models.OneToOneField(
        'documents.DocumentChunk',
        on_delete=models.CASCADE,
        related_name='embedding',
        db_index=True
    )
    embedding_model = models.CharField(
        max_length=100,
        help_text="Gemini embedding model used (e.g. gemini-embedding-exp-03-07)"
    )
    vector_dimension = models.PositiveIntegerField(
        help_text="Dimensionality of the embedding vector"
    )
    faiss_vector_id = models.BigIntegerField(
        unique=True,
        db_index=True,
        help_text="FAISS index internal ID mapping to this embedding"
    )
    content_hash = models.CharField(
        max_length=64,
        db_index=True,
        help_text="SHA-256 of the chunk content; used to detect stale embeddings"
    )
    is_indexed = models.BooleanField(
        default=False,
        help_text="True when this vector has been added to the FAISS index"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'embeddings_document_embedding'
        verbose_name = 'Document Embedding'
        verbose_name_plural = 'Document Embeddings'
        indexes = [
            models.Index(fields=['faiss_vector_id']),
            models.Index(fields=['document_chunk', 'embedding_model']),
            models.Index(fields=['is_indexed']),
        ]

    def __str__(self):
        return (
            f"Embedding(chunk={self.document_chunk_id}, "
            f"faiss_id={self.faiss_vector_id}, "
            f"model={self.embedding_model})"
        )

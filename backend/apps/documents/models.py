import os
from django.db import models
from django.conf import settings
from django.utils.text import slugify

from .utils import document_file_path, format_bytes


class DocumentCategory(models.Model):
    """
    Classification categories for official BIS reference documents.
    e.g. Indian Standards, Product Certification, Hallmarking, CRS, Guidelines.
    """
    name = models.CharField(max_length=128, unique=True, db_index=True)
    slug = models.SlugField(max_length=128, unique=True)
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'documents_category'
        ordering = ['display_order', 'name']
        verbose_name = 'Document Category'
        verbose_name_plural = 'Document Categories'

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Document(models.Model):
    """
    Official Indian Standards, Gazette Notifications, Quality Control Orders (QCOs),
    and Scheme Guidelines PDF documents.
    """
    PROCESSING_STATUS_CHOICES = (
        ('UPLOADED', 'Uploaded'),
        ('PENDING', 'Pending Processing'),
        ('PROCESSING', 'Processing'),
        ('PROCESSED', 'Processed'),
        ('FAILED', 'Processing Failed'),
        ('REQUIRES_OCR', 'Requires OCR'),
    )

    INDEXING_STATUS_CHOICES = (
        ('PENDING', 'Pending Indexing'),
        ('INDEXING', 'Indexing'),
        ('INDEXED', 'Indexed'),
        ('FAILED', 'Indexing Failed'),
    )

    title = models.CharField(max_length=255, db_index=True)
    description = models.TextField(blank=True)
    original_file_name = models.CharField(max_length=255)
    file = models.FileField(upload_to=document_file_path, max_length=512)
    file_type = models.CharField(max_length=64, default='application/pdf')
    file_size = models.BigIntegerField(default=0, help_text="File size in bytes")
    checksum = models.CharField(
        max_length=64,
        db_index=True,
        help_text="SHA-256 hash to detect duplicates"
    )

    category = models.CharField(max_length=128, db_index=True)
    category_ref = models.ForeignKey(
        DocumentCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='documents'
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='bis_documents'
    )

    # Optional cross-module relationships
    related_standard = models.ForeignKey(
        'standards.IndianStandard',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='documents'
    )
    related_service = models.ForeignKey(
        'services.BISService',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='documents'
    )

    processing_status = models.CharField(
        max_length=32,
        choices=PROCESSING_STATUS_CHOICES,
        default='PENDING',
        db_index=True
    )
    total_pages = models.PositiveIntegerField(default=0)
    total_characters = models.PositiveIntegerField(default=0)
    total_chunks = models.PositiveIntegerField(default=0)
    last_processed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True, null=True)

    # Step 8 Embedding & Vector Indexing fields
    indexing_status = models.CharField(
        max_length=32,
        choices=INDEXING_STATUS_CHOICES,
        default='PENDING',
        db_index=True
    )
    indexing_error = models.TextField(blank=True, null=True)
    last_indexed_at = models.DateTimeField(null=True, blank=True)
    total_embeddings = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'documents_document'
        ordering = ['-created_at']
        verbose_name = 'BIS Document'
        verbose_name_plural = 'BIS Documents'

    def __str__(self):
        return f"{self.title} ({self.category})"

    @property
    def file_size_human(self):
        return format_bytes(self.file_size)

    def delete(self, *args, **kwargs):
        """Clean up physical storage file on deletion."""
        if self.file and os.path.isfile(self.file.path):
            try:
                os.remove(self.file.path)
            except OSError:
                pass
        super().delete(*args, **kwargs)


class DocumentChunk(models.Model):
    """
    Text chunks extracted from BIS reference PDF documents for RAG indexing and search.
    Preserves document link, chunk order, page boundaries, character counts, and metadata.
    """
    document = models.ForeignKey(
        Document,
        on_delete=models.CASCADE,
        related_name='chunks',
        db_index=True
    )
    chunk_index = models.PositiveIntegerField(db_index=True)
    content = models.TextField(help_text="Extracted and cleaned text content for this chunk")
    page_start = models.PositiveIntegerField(default=1, db_index=True)
    page_end = models.PositiveIntegerField(default=1, db_index=True)
    character_count = models.PositiveIntegerField(default=0)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'documents_chunk'
        ordering = ['document', 'chunk_index']
        unique_together = ('document', 'chunk_index')
        indexes = [
            models.Index(fields=['document', 'chunk_index']),
            models.Index(fields=['document', 'page_start']),
        ]
        verbose_name = 'Document Chunk'
        verbose_name_plural = 'Document Chunks'

    def __str__(self):
        return f"Doc #{self.document_id} Chunk #{self.chunk_index} (pp. {self.page_start}-{self.page_end})"


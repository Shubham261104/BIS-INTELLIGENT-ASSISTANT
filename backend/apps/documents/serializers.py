import os
from rest_framework import serializers
from .models import DocumentCategory, Document, DocumentChunk
from .utils import validate_pdf_file, calculate_file_checksum, format_bytes
from apps.standards.models import IndianStandard
from apps.services.models import BISService


class DocumentCategorySerializer(serializers.ModelSerializer):
    documents_count = serializers.SerializerMethodField()

    class Meta:
        model = DocumentCategory
        fields = [
            'id', 'name', 'slug', 'description', 'display_order',
            'documents_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

    def get_documents_count(self, obj):
        return obj.documents.filter(is_active=True).count()


class DocumentListSerializer(serializers.ModelSerializer):
    file_size_human = serializers.ReadOnlyField()
    uploaded_by_name = serializers.SerializerMethodField()
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = [
            'id', 'title', 'description', 'original_file_name',
            'file_size', 'file_size_human', 'file_type', 'category',
            'processing_status', 'uploaded_by_name', 'is_owner',
            'created_at', 'updated_at'
        ]

    def get_uploaded_by_name(self, obj):
        if obj.uploaded_by:
            return getattr(obj.uploaded_by, 'full_name', '') or obj.uploaded_by.email
        return 'System Authority'

    def get_is_owner(self, obj):
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            return obj.uploaded_by_id == request.user.id
        return False


class DocumentDetailSerializer(serializers.ModelSerializer):
    file_size_human = serializers.ReadOnlyField()
    uploaded_by_name = serializers.SerializerMethodField()
    uploaded_by_email = serializers.SerializerMethodField()
    related_standard_info = serializers.SerializerMethodField()
    related_service_info = serializers.SerializerMethodField()
    download_url = serializers.SerializerMethodField()
    preview_url = serializers.SerializerMethodField()
    can_edit = serializers.SerializerMethodField()
    can_delete = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = [
            'id', 'title', 'description', 'original_file_name',
            'file_size', 'file_size_human', 'file_type', 'checksum',
            'category', 'category_ref', 'uploaded_by', 'uploaded_by_name',
            'uploaded_by_email', 'related_standard', 'related_standard_info',
            'related_service', 'related_service_info', 'processing_status',
            'total_pages', 'total_characters', 'total_chunks',
            'last_processed_at', 'error_message',
            'is_active', 'download_url', 'preview_url', 'can_edit',
            'can_delete', 'created_at', 'updated_at'
        ]

    def get_uploaded_by_name(self, obj):
        if obj.uploaded_by:
            return getattr(obj.uploaded_by, 'full_name', '') or obj.uploaded_by.email
        return 'System Authority'

    def get_uploaded_by_email(self, obj):
        return obj.uploaded_by.email if obj.uploaded_by else None

    def get_related_standard_info(self, obj):
        if obj.related_standard:
            return {
                'id': obj.related_standard.id,
                'is_number': obj.related_standard.is_number,
                'title': obj.related_standard.title,
                'category': obj.related_standard.category,
            }
        return None

    def get_related_service_info(self, obj):
        if obj.related_service:
            return {
                'id': obj.related_service.id,
                'name': obj.related_service.name,
                'category': obj.related_service.category,
            }
        return None

    def get_download_url(self, obj):
        return f"/api/v1/documents/{obj.id}/download/"

    def get_preview_url(self, obj):
        return f"/api/v1/documents/{obj.id}/preview/"

    def get_can_edit(self, obj):
        request = self.context.get('request')
        if not request or not request.user or not request.user.is_authenticated:
            return False
        return (
            getattr(request.user, 'role', '') == 'ADMIN' or
            request.user.is_staff or
            obj.uploaded_by_id == request.user.id
        )

    def get_can_delete(self, obj):
        return self.get_can_edit(obj)


class DocumentUploadSerializer(serializers.ModelSerializer):
    file = serializers.FileField(write_only=True)

    class Meta:
        model = Document
        fields = [
            'id', 'title', 'description', 'category', 'file',
            'related_standard', 'related_service'
        ]

    def validate_file(self, file_obj):
        validate_pdf_file(file_obj)
        checksum = calculate_file_checksum(file_obj)

        # Check for duplicates among active documents
        duplicate = Document.objects.filter(checksum=checksum, is_active=True).first()
        if duplicate:
            raise serializers.ValidationError(
                f"A document with identical content has already been uploaded: '{duplicate.title}'."
            )

        # Attach computed checksum to file object for view
        file_obj.checksum = checksum
        return file_obj

    def validate_title(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError("Document title is mandatory.")
        return val

    def validate_category(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError("Document category is mandatory.")
        return val


class DocumentMetadataUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = [
            'title', 'description', 'category',
            'related_standard', 'related_service'
        ]

    def validate_title(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError("Document title is mandatory.")
        return val


class AdminDocumentStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['processing_status']

    def validate_processing_status(self, value):
        valid_statuses = [choice[0] for choice in Document.PROCESSING_STATUS_CHOICES]
        if value not in valid_statuses:
            raise serializers.ValidationError(
                f"Invalid processing status. Choices are: {', '.join(valid_statuses)}"
            )
        return value


class DocumentChunkSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentChunk
        fields = [
            'id', 'chunk_index', 'content', 'page_start', 'page_end',
            'character_count', 'metadata', 'created_at', 'updated_at'
        ]


class DocumentProcessingStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = [
            'id', 'title', 'processing_status', 'total_pages',
            'total_characters', 'total_chunks', 'last_processed_at', 'error_message'
        ]


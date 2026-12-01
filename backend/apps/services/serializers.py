"""Serializers for BIS Services module."""

from rest_framework import serializers
from .models import BISServiceCategory, BISService


class BISServiceCategorySerializer(serializers.ModelSerializer):
    services_count = serializers.SerializerMethodField()

    class Meta:
        model = BISServiceCategory
        fields = [
            'id', 'name', 'slug', 'description', 'icon',
            'display_order', 'services_count',
        ]

    def get_services_count(self, obj):
        return obj.services.filter(publication_status='PUBLISHED').count()


class BISServiceListSerializer(serializers.ModelSerializer):
    """Compact serializer for service cards/listing."""

    class Meta:
        model = BISService
        fields = [
            'id', 'name', 'slug', 'category', 'short_description',
            'icon', 'target_audience', 'is_featured',
            'official_source_url', 'verification_status', 'view_count',
        ]


class BISServiceDetailSerializer(serializers.ModelSerializer):
    """Full serializer for service detail page."""
    related_services = serializers.SerializerMethodField()
    category_info = serializers.SerializerMethodField()

    class Meta:
        model = BISService
        fields = [
            'id', 'name', 'slug', 'category', 'category_info',
            'short_description', 'detailed_description', 'purpose',
            'eligibility_criteria', 'required_documents',
            'application_process', 'fee_information', 'processing_time',
            'target_audience', 'official_source_url', 'verification_status',
            'publication_status', 'icon', 'is_featured', 'view_count',
            'faqs', 'important_guidelines', 'related_services',
            'created_at', 'updated_at',
        ]

    def get_related_services(self, obj):
        related = BISService.objects.filter(
            category=obj.category,
            publication_status='PUBLISHED'
        ).exclude(id=obj.id)[:4]
        return BISServiceListSerializer(related, many=True).data

    def get_category_info(self, obj):
        if obj.category_ref:
            return {
                'id': obj.category_ref.id,
                'name': obj.category_ref.name,
                'slug': obj.category_ref.slug,
                'icon': obj.category_ref.icon,
            }
        return None


class AdminBISServiceSerializer(serializers.ModelSerializer):
    """Full serializer for admin create/update operations."""

    class Meta:
        model = BISService
        fields = [
            'id', 'name', 'slug', 'category', 'category_ref',
            'short_description', 'detailed_description', 'purpose',
            'eligibility_criteria', 'required_documents',
            'application_process', 'fee_information', 'processing_time',
            'target_audience', 'official_source_url', 'verification_status',
            'publication_status', 'icon', 'is_featured', 'view_count',
            'faqs', 'important_guidelines', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'view_count', 'created_at', 'updated_at']

    def validate_name(self, value):
        qs = BISService.objects.filter(name__iexact=value.strip())
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                "A service with this name already exists."
            )
        return value.strip()

    def validate_required_documents(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Must be a list of strings.")
        return value

    def validate_application_process(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Must be a list of step strings.")
        return value

    def validate_faqs(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                "Must be a list of {question, answer} dicts."
            )
        return value

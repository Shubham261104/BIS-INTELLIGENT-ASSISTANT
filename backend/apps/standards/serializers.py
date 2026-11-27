from rest_framework import serializers
from .models import IndianStandard, StandardCategory


class StandardCategorySerializer(serializers.ModelSerializer):
    standards_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = StandardCategory
        fields = [
            'id',
            'name',
            'slug',
            'division_code',
            'icon',
            'description',
            'display_order',
            'standards_count',
        ]


class IndianStandardListSerializer(serializers.ModelSerializer):
    class Meta:
        model = IndianStandard
        fields = [
            'id',
            'is_number',
            'title',
            'category',
            'status',
            'description',
            'publication_year',
            'revision_year',
            'view_count',
            'is_popular',
            'created_at',
        ]


class IndianStandardDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = IndianStandard
        fields = [
            'id',
            'is_number',
            'title',
            'category',
            'status',
            'description',
            'scope',
            'publication_year',
            'revision_year',
            'technical_committee',
            'official_source_url',
            'view_count',
            'is_popular',
            'is_archived',
            'created_at',
            'updated_at',
        ]


class AdminIndianStandardSerializer(serializers.ModelSerializer):
    class Meta:
        model = IndianStandard
        fields = [
            'id',
            'is_number',
            'title',
            'category',
            'status',
            'description',
            'scope',
            'publication_year',
            'revision_year',
            'technical_committee',
            'official_source_url',
            'is_popular',
            'is_archived',
            'view_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'view_count', 'created_at', 'updated_at']

    def validate_is_number(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError("IS Number is required and cannot be empty.")
        
        # Check duplicate check on create or update
        instance = getattr(self, 'instance', None)
        qs = IndianStandard.objects.filter(is_number__iexact=val)
        if instance:
            qs = qs.exclude(id=instance.id)
        if qs.exists():
            raise serializers.ValidationError(f"Standard with IS number '{val}' already exists.")
        return val

    def validate_title(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError("Standard Title is required.")
        return val

    def validate_category(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError("Category is required.")
        return val

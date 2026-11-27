from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Standard,
    BISService,
    DocumentRecord,
    ChatConversation,
    UserActivity,
)

User = get_user_model()


class StandardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Standard
        fields = [
            'id',
            'code',
            'title',
            'category',
            'status',
            'description',
            'year',
            'view_count',
            'is_popular',
            'created_at',
        ]


class BISServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = BISService
        fields = [
            'id',
            'name',
            'category',
            'code_identifier',
            'description',
            'icon',
            'points',
            'is_active',
        ]


class DocumentRecordSerializer(serializers.ModelSerializer):
    uploaded_by_email = serializers.EmailField(source='uploaded_by.email', read_only=True)

    class Meta:
        model = DocumentRecord
        fields = [
            'id',
            'title',
            'document_type',
            'file_size',
            'status',
            'uploaded_by_email',
            'uploaded_at',
        ]


class ChatConversationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatConversation
        fields = [
            'id',
            'session_id',
            'title',
            'message_count',
            'created_at',
            'updated_at',
        ]


class UserActivitySerializer(serializers.ModelSerializer):
    time_ago = serializers.SerializerMethodField()

    class Meta:
        model = UserActivity
        fields = [
            'id',
            'activity_type',
            'title',
            'details',
            'target_id',
            'created_at',
            'time_ago',
        ]

    def get_time_ago(self, obj):
        from django.utils import timezone
        diff = timezone.now() - obj.created_at
        seconds = int(diff.total_seconds())
        if seconds < 60:
            return 'just now'
        elif seconds < 3600:
            m = seconds // 60
            return f"{m} minute{'s' if m > 1 else ''} ago"
        elif seconds < 86400:
            h = seconds // 3600
            return f"{h} hour{'s' if h > 1 else ''} ago"
        else:
            d = seconds // 86400
            return f"{d} day{'s' if d > 1 else ''} ago"


class AdminRecentUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'email',
            'role',
            'account_type',
            'is_active',
            'date_joined',
        ]

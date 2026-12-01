"""
Serializers for Step 10 Assistant features.
"""
from rest_framework import serializers
from apps.assistant.models import (
    UserIndustryPreference, SavedAnswer,
    ApplicationGuideProgress, AIResponseQuality,
    INDUSTRY_CHOICES,
)
from apps.chat.models import ChatMessage, Conversation


class IndustryPreferenceSerializer(serializers.ModelSerializer):
    industry_display = serializers.SerializerMethodField()

    class Meta:
        model = UserIndustryPreference
        fields = ['industry', 'industry_display', 'updated_at']

    def get_industry_display(self, obj):
        return dict(INDUSTRY_CHOICES).get(obj.industry, obj.industry)


class IndustryPreferenceUpdateSerializer(serializers.Serializer):
    industry = serializers.ChoiceField(choices=[k for k, _ in INDUSTRY_CHOICES])


class SavedAnswerBriefSerializer(serializers.ModelSerializer):
    """Used in list views to show just enough info."""
    message_id = serializers.IntegerField(source='message.id')
    content = serializers.CharField(source='message.content')
    summary = serializers.CharField(source='message.summary')
    key_points = serializers.JSONField(source='message.key_points')
    sources = serializers.JSONField(source='message.sources')
    conversation_id = serializers.IntegerField(source='message.conversation_id')
    conversation_title = serializers.SerializerMethodField()
    created_at_message = serializers.DateTimeField(source='message.created_at')

    class Meta:
        model = SavedAnswer
        fields = [
            'id', 'message_id', 'content', 'summary', 'key_points', 'sources',
            'conversation_id', 'conversation_title', 'note', 'created_at',
            'created_at_message',
        ]

    def get_conversation_title(self, obj):
        return getattr(obj.message.conversation, 'title', 'Conversation')


class SavedAnswerCreateSerializer(serializers.Serializer):
    message_id = serializers.IntegerField()
    note = serializers.CharField(required=False, allow_blank=True, default='', max_length=500)


class ApplicationGuideProgressSerializer(serializers.ModelSerializer):
    service_id = serializers.IntegerField(source='service.id')
    service_name = serializers.CharField(source='service.name')

    class Meta:
        model = ApplicationGuideProgress
        fields = ['id', 'service_id', 'service_name', 'current_step', 'completed_steps', 'updated_at']


class ApplicationGuideProgressUpdateSerializer(serializers.Serializer):
    current_step = serializers.IntegerField(min_value=1, max_value=7)
    completed_steps = serializers.ListField(
        child=serializers.IntegerField(min_value=1, max_value=7),
        required=False,
        default=list
    )


class AIResponseQualitySerializer(serializers.ModelSerializer):
    message_content = serializers.SerializerMethodField()
    conversation_id = serializers.IntegerField(source='message.conversation_id')

    class Meta:
        model = AIResponseQuality
        fields = [
            'id', 'message_id', 'message_content', 'conversation_id',
            'has_sources', 'all_sources_valid', 'source_count',
            'has_key_points', 'response_status', 'latency_ms',
            'quality_status', 'flag_reason', 'evaluated_at',
        ]

    def get_message_content(self, obj):
        return (obj.message.content or '')[:300]

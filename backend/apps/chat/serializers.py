from rest_framework import serializers
from apps.chat.models import Conversation, ChatMessage, Feedback


class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = ['id', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'created_at']


class ChatMessageSerializer(serializers.ModelSerializer):
    feedback = FeedbackSerializer(read_only=True)

    class Meta:
        model = ChatMessage
        fields = [
            'id',
            'role',
            'content',
            'summary',
            'key_points',
            'sources',
            'response_status',
            'latency_ms',
            'created_at',
            'feedback',
        ]
        read_only_fields = fields


class ConversationListSerializer(serializers.ModelSerializer):
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'title', 'language', 'created_at', 'updated_at', 'last_message']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_last_message(self, obj):
        msg = obj.messages.last()
        if msg:
            return {
                'id': msg.id,
                'role': msg.role,
                'content': msg.content[:100],
                'created_at': msg.created_at.isoformat(),
            }
        return None


class ConversationDetailSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = Conversation
        fields = ['id', 'title', 'language', 'created_at', 'updated_at', 'messages']
        read_only_fields = ['id', 'created_at', 'updated_at']


class AskQuestionRequestSerializer(serializers.Serializer):
    question = serializers.CharField(max_length=4000, required=True, allow_blank=False)
    conversation_id = serializers.IntegerField(required=False, allow_null=True)
    language = serializers.CharField(max_length=16, required=False, default='en')


class FeedbackRequestSerializer(serializers.Serializer):
    rating = serializers.ChoiceField(choices=['LIKE', 'DISLIKE'])
    comment = serializers.CharField(max_length=1000, required=False, allow_blank=True, default='')


class ConversationTitleUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255, required=True)

from django.contrib import admin
from apps.chat.models import Conversation, ChatMessage, Feedback


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'title', 'language', 'created_at', 'updated_at')
    list_filter = ('language', 'created_at')
    search_fields = ('user__email', 'title')


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'conversation', 'role', 'response_status', 'latency_ms', 'created_at')
    list_filter = ('role', 'response_status', 'created_at')
    search_fields = ('content', 'conversation__user__email')


@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ('id', 'message', 'user', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')

from django.urls import path
from apps.chat.views import (
    AskQuestionView,
    ConversationListCreateView,
    ConversationDetailView,
    MessageFeedbackView,
    MessageRegenerateView,
    ChatAnalyticsView,
)

urlpatterns = [
    path('ask/', AskQuestionView.as_view(), name='chat-ask'),
    path('conversations/', ConversationListCreateView.as_view(), name='chat-conversations'),
    path('conversations/<int:pk>/', ConversationDetailView.as_view(), name='chat-conversation-detail'),
    path('messages/<int:pk>/feedback/', MessageFeedbackView.as_view(), name='chat-message-feedback'),
    path('messages/<int:pk>/regenerate/', MessageRegenerateView.as_view(), name='chat-message-regenerate'),
    path('analytics/', ChatAnalyticsView.as_view(), name='chat-analytics'),
]

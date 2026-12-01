from django.urls import path
from apps.assistant.views import (
    IndustryPreferenceView,
    RecommendationsView,
    SavedAnswerListView,
    SavedAnswerDetailView,
    SavedAnswerByMessageView,
    FollowUpSuggestionsView,
    ConversationExportView,
    ApplicationGuideServiceListView,
    ApplicationGuideDetailView,
    ApplicationGuideProgressView,
    QualityMonitoringView,
    FlaggedResponsesView,
)

urlpatterns = [
    # Industry preferences
    path('preferences/', IndustryPreferenceView.as_view(), name='assistant-preferences'),

    # Recommendations
    path('recommendations/', RecommendationsView.as_view(), name='assistant-recommendations'),

    # Saved answers / bookmarks
    path('saved-answers/', SavedAnswerListView.as_view(), name='saved-answers-list'),
    path('saved-answers/<int:pk>/', SavedAnswerDetailView.as_view(), name='saved-answers-detail'),
    path('saved-answers/by-message/<int:message_id>/', SavedAnswerByMessageView.as_view(), name='saved-answers-by-message'),

    # Follow-up suggestions
    path('follow-ups/', FollowUpSuggestionsView.as_view(), name='assistant-followups'),

    # Conversation export
    path('conversations/<int:pk>/export/', ConversationExportView.as_view(), name='conversation-export'),

    # BIS Application Guide
    path('guide/services/', ApplicationGuideServiceListView.as_view(), name='guide-services'),
    path('guide/services/<int:service_id>/', ApplicationGuideDetailView.as_view(), name='guide-service-detail'),
    path('guide/services/<int:service_id>/progress/', ApplicationGuideProgressView.as_view(), name='guide-progress'),

    # AI Quality monitoring (admin)
    path('quality/', QualityMonitoringView.as_view(), name='quality-monitoring'),
    path('quality/flagged/', FlaggedResponsesView.as_view(), name='quality-flagged'),
]

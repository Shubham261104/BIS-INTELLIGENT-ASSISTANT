from django.contrib import admin
from apps.assistant.models import (
    UserIndustryPreference, SavedAnswer,
    ApplicationGuideProgress, AIResponseQuality
)


@admin.register(UserIndustryPreference)
class UserIndustryPreferenceAdmin(admin.ModelAdmin):
    list_display = ['user', 'industry', 'updated_at']
    search_fields = ['user__email', 'industry']


@admin.register(SavedAnswer)
class SavedAnswerAdmin(admin.ModelAdmin):
    list_display = ['user', 'message', 'created_at']
    search_fields = ['user__email']


@admin.register(ApplicationGuideProgress)
class ApplicationGuideProgressAdmin(admin.ModelAdmin):
    list_display = ['user', 'service', 'current_step', 'updated_at']


@admin.register(AIResponseQuality)
class AIResponseQualityAdmin(admin.ModelAdmin):
    list_display = ['message', 'quality_status', 'has_sources', 'all_sources_valid', 'latency_ms', 'evaluated_at']
    list_filter = ['quality_status', 'has_sources']
    search_fields = ['flag_reason']

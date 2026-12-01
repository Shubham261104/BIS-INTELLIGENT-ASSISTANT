"""
Step 10 Models — BIS Intelligent Assistant Advanced Features.
Extends existing chat models with new user-centric features.
"""
from django.db import models
from django.conf import settings


INDUSTRY_CHOICES = [
    ('electronics', 'Electronics and Electrical Products'),
    ('food', 'Food and Agriculture'),
    ('construction', 'Construction and Building Materials'),
    ('textiles', 'Textiles'),
    ('chemicals', 'Chemicals'),
    ('manufacturing', 'Manufacturing'),
    ('consumer', 'Consumer Products'),
    ('jewellery', 'Jewellery and Hallmarking'),
    ('automotive', 'Automotive'),
    ('other', 'Other Industries'),
]


class UserIndustryPreference(models.Model):
    """Stores the user's selected industry/interest for personalised recommendations."""
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='industry_preference'
    )
    industry = models.CharField(max_length=64, choices=INDUSTRY_CHOICES, default='other')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'assistant_user_industry_preference'
        verbose_name = 'User Industry Preference'
        verbose_name_plural = 'User Industry Preferences'

    def __str__(self):
        return f"{self.user.email} → {self.industry}"


class SavedAnswer(models.Model):
    """Bookmarked AI assistant responses for quick reference."""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='saved_answers'
    )
    message = models.ForeignKey(
        'chat.ChatMessage',
        on_delete=models.CASCADE,
        related_name='bookmarks'
    )
    note = models.TextField(blank=True, default='', help_text='Optional user note on the saved answer.')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'assistant_saved_answer'
        ordering = ['-created_at']
        unique_together = [('user', 'message')]
        verbose_name = 'Saved Answer'
        verbose_name_plural = 'Saved Answers'

    def __str__(self):
        return f"{self.user.email} saved msg #{self.message_id}"


class ApplicationGuideProgress(models.Model):
    """Tracks a user's progress through the BIS Application Guidance workflow."""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='guide_progress'
    )
    service = models.ForeignKey(
        'services.BISService',
        on_delete=models.CASCADE,
        related_name='guide_progress'
    )
    current_step = models.PositiveSmallIntegerField(default=1)
    completed_steps = models.JSONField(default=list)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'assistant_application_guide_progress'
        unique_together = [('user', 'service')]
        verbose_name = 'Application Guide Progress'
        verbose_name_plural = 'Application Guide Progress Records'

    def __str__(self):
        return f"{self.user.email} → {self.service.name} (step {self.current_step})"


class AIResponseQuality(models.Model):
    """
    Rule-based quality record for each assistant response.
    Populated asynchronously or on-demand; never affects the live RAG response speed.
    """
    STATUS_CHOICES = [
        ('pass', 'Pass'),
        ('flagged', 'Flagged'),
        ('no_context', 'No Context'),
        ('failed', 'Failed'),
    ]

    message = models.OneToOneField(
        'chat.ChatMessage',
        on_delete=models.CASCADE,
        related_name='quality_record'
    )
    has_sources = models.BooleanField(default=False)
    all_sources_valid = models.BooleanField(default=False)
    source_count = models.PositiveSmallIntegerField(default=0)
    has_key_points = models.BooleanField(default=False)
    response_status = models.CharField(max_length=32, default='SUCCESS')
    latency_ms = models.PositiveIntegerField(default=0)
    quality_status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='pass', db_index=True)
    flag_reason = models.TextField(blank=True, default='')
    evaluated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'assistant_ai_response_quality'
        verbose_name = 'AI Response Quality Record'
        verbose_name_plural = 'AI Response Quality Records'

    def __str__(self):
        return f"Quality[{self.quality_status}] for msg #{self.message_id}"

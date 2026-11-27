from django.db import models
from django.conf import settings


class Standard(models.Model):
    """
    Indian Standards (IS) catalog established by Bureau of Indian Standards.
    """
    STATUS_CHOICES = (
        ('Mandatory', 'Mandatory'),
        ('Voluntary', 'Voluntary'),
        ('Certification', 'Certification Scheme'),
    )

    code = models.CharField(max_length=64, unique=True, db_index=True)
    title = models.CharField(max_length=512)
    category = models.CharField(max_length=128, db_index=True)
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='Mandatory')
    description = models.TextField(blank=True)
    year = models.CharField(max_length=16, blank=True)
    view_count = models.PositiveIntegerField(default=0)
    is_popular = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'dashboard_standard'
        ordering = ['-is_popular', '-view_count', 'code']
        verbose_name = 'Indian Standard'
        verbose_name_plural = 'Indian Standards'

    def __str__(self):
        return f"{self.code} - {self.title[:50]}"


class BISService(models.Model):
    """
    Statutory BIS Schemes & Services (ISI mark, Hallmarking, CRS, FMCS, Labs, NITS).
    """
    name = models.CharField(max_length=255, unique=True)
    category = models.CharField(max_length=128)
    code_identifier = models.CharField(max_length=64, unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=64, default='Shield')
    points = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'dashboard_service'
        ordering = ['id']
        verbose_name = 'BIS Service'
        verbose_name_plural = 'BIS Services'

    def __str__(self):
        return self.name


class DocumentRecord(models.Model):
    """
    Document Library records for BIS publications, gazette orders, QCOs, and guidelines.
    """
    STATUS_CHOICES = (
        ('PROCESSED', 'Processed'),
        ('PENDING', 'Pending Processing'),
        ('FAILED', 'Failed'),
    )

    title = models.CharField(max_length=255)
    document_type = models.CharField(max_length=128, default='Official Regulation')
    file_size = models.CharField(max_length=32, default='1.5 MB')
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='PROCESSED')
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='uploaded_documents'
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'dashboard_document'
        ordering = ['-uploaded_at']
        verbose_name = 'Document Record'
        verbose_name_plural = 'Document Records'

    def __str__(self):
        return f"{self.title} ({self.status})"


class ChatConversation(models.Model):
    """
    Metadata representation of user conversation sessions with AI assistant.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='conversations'
    )
    session_id = models.CharField(max_length=64, db_index=True)
    title = models.CharField(max_length=255)
    message_count = models.PositiveIntegerField(default=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'dashboard_conversation'
        ordering = ['-updated_at']
        verbose_name = 'Chat Conversation'
        verbose_name_plural = 'Chat Conversations'

    def __str__(self):
        return f"{self.user.email}: {self.title[:40]}"


class UserActivity(models.Model):
    """
    User activity logs: searches, questions, viewed standards, and document accesses.
    """
    ACTIVITY_CHOICES = (
        ('QUESTION', 'AI Question'),
        ('VIEW_STANDARD', 'Viewed Standard'),
        ('SEARCH', 'Search Query'),
        ('SERVICE', 'Service Query'),
        ('DOCUMENT', 'Document Access'),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='activities'
    )
    activity_type = models.CharField(max_length=32, choices=ACTIVITY_CHOICES)
    title = models.CharField(max_length=255)
    details = models.TextField(blank=True)
    target_id = models.CharField(max_length=64, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'dashboard_useractivity'
        ordering = ['-created_at']
        verbose_name = 'User Activity'
        verbose_name_plural = 'User Activities'

    def __str__(self):
        return f"{self.user.email} - {self.title} ({self.activity_type})"

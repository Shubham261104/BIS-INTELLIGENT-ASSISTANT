from django.db import models
from django.conf import settings


class Conversation(models.Model):
    """
    User conversation session with the BIS Intelligent Assistant.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='chat_conversations',
        db_index=True
    )
    title = models.CharField(max_length=255, default='New Conversation')
    language = models.CharField(max_length=16, default='en', help_text='Preferred language (en, hi, etc.)')
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True, db_index=True)

    class Meta:
        db_table = 'chat_conversation'
        ordering = ['-updated_at']
        verbose_name = 'Chat Conversation'
        verbose_name_plural = 'Chat Conversations'

    def __str__(self):
        return f"[{self.user.email}] {self.title[:50]}"


class ChatMessage(models.Model):
    """
    Individual message turn in a conversation.
    """
    ROLE_CHOICES = (
        ('user', 'User'),
        ('assistant', 'Assistant'),
    )

    RESPONSE_STATUS_CHOICES = (
        ('SUCCESS', 'Success'),
        ('NO_CONTEXT', 'No Context Found'),
        ('FAILED', 'Failed / Error'),
    )

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='messages',
        db_index=True
    )
    role = models.CharField(max_length=16, choices=ROLE_CHOICES, db_index=True)
    content = models.TextField(help_text='Full text response or user prompt')
    summary = models.TextField(blank=True, default='', help_text='Leading summary statement shown with checkmark')
    key_points = models.JSONField(default=list, blank=True, help_text='List of key takeaway bullet points')
    sources = models.JSONField(
        default=list,
        blank=True,
        help_text='List of actual retrieved document references [{document_id, title, file_name, page_start, page_end, excerpt, citation_id}]'
    )
    response_status = models.CharField(
        max_length=32,
        choices=RESPONSE_STATUS_CHOICES,
        default='SUCCESS',
        db_index=True
    )
    latency_ms = models.PositiveIntegerField(default=0, help_text='Response generation latency in milliseconds')
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = 'chat_message'
        ordering = ['created_at']
        verbose_name = 'Chat Message'
        verbose_name_plural = 'Chat Messages'

    def __str__(self):
        return f"{self.role.upper()} in Conv #{self.conversation_id} at {self.created_at}"


class Feedback(models.Model):
    """
    User thumbs up / down feedback on an AI response message.
    """
    RATING_CHOICES = (
        ('LIKE', 'Like'),
        ('DISLIKE', 'Dislike'),
    )

    message = models.OneToOneField(
        ChatMessage,
        on_delete=models.CASCADE,
        related_name='feedback'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='chat_feedbacks'
    )
    rating = models.CharField(max_length=16, choices=RATING_CHOICES)
    comment = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'chat_feedback'
        verbose_name = 'Message Feedback'
        verbose_name_plural = 'Message Feedbacks'

    def __str__(self):
        return f"{self.user.email} -> Msg #{self.message_id}: {self.rating}"

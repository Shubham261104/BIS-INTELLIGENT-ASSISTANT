from django.db import models
from django.utils.text import slugify


class BISServiceCategory(models.Model):
    """
    Standard organizational categories for BIS statutory services:
    - Product Certification
    - Hallmarking Services
    - Compulsory Registration Scheme (CRS)
    - Management System Certification
    - Laboratory Services
    - Consumer Services
    """
    name = models.CharField(max_length=128, unique=True, db_index=True)
    slug = models.SlugField(max_length=128, unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=64, default='ShieldCheck')
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'services_category'
        ordering = ['display_order', 'name']
        verbose_name = 'BIS Service Category'
        verbose_name_plural = 'BIS Service Categories'

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class BISService(models.Model):
    """
    Statutory service provided by the Bureau of Indian Standards (BIS)
    covering licensing, testing, verification, and consumer protection.
    """
    PUBLICATION_STATUS_CHOICES = (
        ('PUBLISHED', 'Published'),
        ('DRAFT', 'Draft'),
        ('ARCHIVED', 'Archived'),
    )

    TARGET_AUDIENCE_CHOICES = (
        ('Manufacturers', 'Manufacturers & MSMEs'),
        ('Consumers', 'General Consumers & Public'),
        ('Importers', 'Foreign Importers & Overseas Entities'),
        ('Businesses', 'Corporations & Traders'),
        ('Students', 'Students, Academia & Researchers'),
        ('All', 'All Stakeholders'),
    )

    name = models.CharField(max_length=255, unique=True, db_index=True)
    slug = models.SlugField(max_length=255, unique=True)
    category = models.CharField(max_length=128, db_index=True)
    category_ref = models.ForeignKey(
        BISServiceCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='services'
    )
    short_description = models.TextField(
        help_text="Concise description displayed on service cards"
    )
    detailed_description = models.TextField(
        blank=True,
        help_text="In-depth explanation of the service and regulatory framework"
    )
    purpose = models.TextField(
        blank=True,
        help_text="Core purpose, objective and statutory mandate"
    )
    eligibility_criteria = models.TextField(
        blank=True,
        help_text="Legal requirements, manufacturing facility prerequisites, etc."
    )
    required_documents = models.JSONField(
        default=list,
        blank=True,
        help_text="List of mandatory documents required for application"
    )
    application_process = models.JSONField(
        default=list,
        blank=True,
        help_text="Step-by-step procedural guide for applicants"
    )
    fee_information = models.TextField(
        blank=True,
        help_text="Statutory application fees, testing costs and marking fee schedules"
    )
    processing_time = models.CharField(
        max_length=128,
        blank=True,
        help_text="Average processing timeline, e.g. '30-45 Business Days'"
    )
    target_audience = models.CharField(
        max_length=128,
        default='Manufacturers',
        choices=TARGET_AUDIENCE_CHOICES
    )
    official_source_url = models.CharField(
        max_length=512,
        blank=True,
        help_text="Direct link to official BIS portal (e.g. Manakonline)"
    )
    verification_status = models.CharField(
        max_length=64,
        default='Verified Official BIS Service'
    )
    publication_status = models.CharField(
        max_length=32,
        choices=PUBLICATION_STATUS_CHOICES,
        default='PUBLISHED',
        db_index=True
    )
    icon = models.CharField(
        max_length=64,
        default='ShieldCheck',
        help_text="Lucide icon identifier"
    )
    is_featured = models.BooleanField(
        default=False,
        help_text="Display prominently on overview and dashboard"
    )
    view_count = models.PositiveIntegerField(default=0)
    faqs = models.JSONField(
        default=list,
        blank=True,
        help_text="Frequently asked questions with answers"
    )
    important_guidelines = models.TextField(
        blank=True,
        help_text="Compliance warnings, renewal conditions, and penalty provisions"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'services_bisservice'
        ordering = ['-is_featured', '-view_count', 'name']
        verbose_name = 'BIS Service'
        verbose_name_plural = 'BIS Services'

    def __str__(self):
        return f"{self.name} ({self.category})"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

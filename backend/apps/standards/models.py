from django.db import models


class StandardCategory(models.Model):
    """
    Standard organizational categories corresponding to official BIS Division Councils.
    """
    name = models.CharField(max_length=128, unique=True, db_index=True)
    slug = models.SlugField(max_length=128, unique=True)
    division_code = models.CharField(max_length=32, blank=True)
    icon = models.CharField(max_length=64, default='BookOpen')
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'standards_category'
        ordering = ['display_order', 'name']
        verbose_name = 'Standard Category'
        verbose_name_plural = 'Standard Categories'

    def __str__(self):
        return f"{self.name} ({self.division_code})" if self.division_code else self.name


class IndianStandard(models.Model):
    """
    Official Indian Standard (IS) established by Bureau of Indian Standards (BIS).
    """
    STATUS_CHOICES = (
        ('Mandatory', 'Mandatory (QCO Order)'),
        ('Voluntary', 'Voluntary Standard'),
        ('Under Revision', 'Under Revision'),
        ('Amended', 'Amended Specification'),
        ('Withdrawn', 'Withdrawn / Superseded'),
    )

    is_number = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        help_text="Standard code, e.g. IS 10500:2012 or IS 1786:2008"
    )
    title = models.CharField(
        max_length=512,
        help_text="Complete title of the Indian Standard"
    )
    category = models.CharField(
        max_length=128,
        db_index=True,
        help_text="Primary domain or division category"
    )
    category_ref = models.ForeignKey(
        StandardCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='standards'
    )
    description = models.TextField(
        blank=True,
        help_text="Summary description of the standard"
    )
    scope = models.TextField(
        blank=True,
        help_text="Prescribed technical scope, testing boundaries and applicability"
    )
    publication_year = models.CharField(
        max_length=16,
        blank=True,
        null=True,
        help_text="Year of original publication, e.g. 2012"
    )
    revision_year = models.CharField(
        max_length=16,
        blank=True,
        null=True,
        help_text="Latest revision or amendment year, e.g. 2021"
    )
    status = models.CharField(
        max_length=64,
        choices=STATUS_CHOICES,
        default='Mandatory'
    )
    technical_committee = models.CharField(
        max_length=255,
        blank=True,
        help_text="BIS Sectional Committee overseeing this standard, e.g. CED 54"
    )
    official_source_url = models.CharField(
        max_length=512,
        blank=True,
        help_text="Official BIS portal URL for verified public reference"
    )
    view_count = models.PositiveIntegerField(
        default=0,
        help_text="Number of user views on the platform"
    )
    is_popular = models.BooleanField(
        default=False,
        help_text="Flag for frequently queried industry standards"
    )
    is_archived = models.BooleanField(
        default=False,
        help_text="Soft-delete or administrative archive flag"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'standards_indianstandard'
        ordering = ['-is_popular', '-view_count', 'is_number']
        verbose_name = 'Indian Standard'
        verbose_name_plural = 'Indian Standards'

    def __str__(self):
        return f"{self.is_number} - {self.title[:60]}"

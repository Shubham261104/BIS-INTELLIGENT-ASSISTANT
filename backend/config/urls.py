"""Root URL configuration for BIS Intelligent Assistant."""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('apps.core.urls')),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/v1/dashboard/', include('apps.dashboard.urls')),
    path('api/dashboard/', include('apps.dashboard.urls')),
    path('api/v1/standards/', include('apps.standards.urls')),
    path('api/standards/', include('apps.standards.urls')),
    path('api/v1/admin/standards/', include('apps.standards.admin_urls')),
    path('api/admin/standards/', include('apps.standards.admin_urls')),
]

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
    path('api/v1/services/', include('apps.services.urls')),
    path('api/services/', include('apps.services.urls')),
    path('api/v1/admin/services/', include('apps.services.admin_urls')),
    path('api/admin/services/', include('apps.services.admin_urls')),
    path('api/v1/documents/', include('apps.documents.urls')),
    path('api/documents/', include('apps.documents.urls')),
    path('api/v1/admin/documents/', include('apps.documents.admin_urls')),
    path('api/admin/documents/', include('apps.documents.admin_urls')),
    path('api/v1/admin/embeddings/', include('apps.embeddings.admin_urls')),
    path('api/v1/search/', include('apps.embeddings.urls')),
    path('api/search/', include('apps.embeddings.urls')),
    path('api/v1/chat/', include('apps.chat.urls')),
    path('api/chat/', include('apps.chat.urls')),
    path('api/v1/assistant/', include('apps.assistant.urls')),
    path('api/assistant/', include('apps.assistant.urls')),
]

"""Admin URL patterns for BIS Services module."""

from django.urls import path
from . import views

urlpatterns = [
    path('', views.AdminServicesListCreateView.as_view(), name='admin-services-list'),
    path('<int:pk>/', views.AdminServicesDetailView.as_view(), name='admin-services-detail'),
]

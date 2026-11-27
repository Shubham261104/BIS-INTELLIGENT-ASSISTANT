from django.urls import path
from .views import (
    AdminStandardsListCreateView,
    AdminStandardsDetailView,
)

urlpatterns = [
    path('', AdminStandardsListCreateView.as_view(), name='admin-standards-list-create'),
    path('<int:pk>/', AdminStandardsDetailView.as_view(), name='admin-standards-detail'),
]

from django.urls import path
from . import views

urlpatterns = [
    path('', views.AdminDocumentListView.as_view(), name='admin-document-list'),
    path('statistics/', views.AdminDocumentStatisticsView.as_view(), name='admin-document-statistics'),
    path('processing-stats/', views.AdminDocumentProcessingStatsView.as_view(), name='admin-document-processing-stats'),
    path('<int:pk>/status/', views.AdminDocumentStatusUpdateView.as_view(), name='admin-document-status'),
    path('categories/', views.AdminCategoryListCreateView.as_view(), name='admin-category-list-create'),
    path('categories/<int:pk>/', views.AdminCategoryDetailView.as_view(), name='admin-category-detail'),
]

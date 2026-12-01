from django.urls import path
from . import views

urlpatterns = [
    path('', views.DocumentListView.as_view(), name='document-list'),
    path('upload/', views.DocumentUploadView.as_view(), name='document-upload'),
    path('categories/', views.DocumentCategoryListView.as_view(), name='document-categories'),
    path('<int:pk>/', views.DocumentDetailView.as_view(), name='document-detail'),
    path('<int:pk>/download/', views.DocumentDownloadView.as_view(), name='document-download'),
    path('<int:pk>/preview/', views.DocumentPreviewView.as_view(), name='document-preview'),
    path('<int:pk>/process/', views.DocumentProcessView.as_view(), name='document-process'),
    path('<int:pk>/processing-status/', views.DocumentProcessingStatusView.as_view(), name='document-processing-status'),
    path('<int:pk>/chunks/', views.DocumentChunksListView.as_view(), name='document-chunks-list'),
]

from django.urls import path
from apps.embeddings.views import (
    EmbeddingIndexView,
    EmbeddingReindexView,
    EmbeddingStatusView,
    EmbeddingStatisticsView,
    IndexRebuildView,
)

urlpatterns = [
    path('index/<int:document_id>/', EmbeddingIndexView.as_view(), name='embedding-index'),
    path('reindex/<int:document_id>/', EmbeddingReindexView.as_view(), name='embedding-reindex'),
    path('status/<int:document_id>/', EmbeddingStatusView.as_view(), name='embedding-status'),
    path('statistics/', EmbeddingStatisticsView.as_view(), name='embedding-statistics'),
    path('rebuild-index/', IndexRebuildView.as_view(), name='embedding-rebuild-index'),
]

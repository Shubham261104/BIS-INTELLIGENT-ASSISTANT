from django.urls import path
from apps.embeddings.views import SemanticSearchView

urlpatterns = [
    path('semantic/', SemanticSearchView.as_view(), name='semantic-search'),
]

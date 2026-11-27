from django.urls import path
from .views import (
    StandardsListView,
    StandardsCategoriesView,
    StandardsSearchView,
    StandardsDetailView,
    StandardsRelatedView,
)

urlpatterns = [
    path('', StandardsListView.as_view(), name='standards-list'),
    path('categories/', StandardsCategoriesView.as_view(), name='standards-categories'),
    path('search/', StandardsSearchView.as_view(), name='standards-search'),
    path('<str:pk>/', StandardsDetailView.as_view(), name='standards-detail'),
    path('<str:pk>/related/', StandardsRelatedView.as_view(), name='standards-related'),
]

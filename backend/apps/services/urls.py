"""Public URL patterns for BIS Services module."""

from django.urls import path
from . import views

urlpatterns = [
    path('', views.ServicesListView.as_view(), name='services-list'),
    path('categories/', views.ServicesCategoriesView.as_view(), name='services-categories'),
    path('search/', views.ServicesSearchView.as_view(), name='services-search'),
    path('featured/', views.ServicesFeaturedView.as_view(), name='services-featured'),
    path('<int:pk>/', views.ServiceDetailView.as_view(), name='service-detail'),
    path('<int:pk>/related/', views.ServicesRelatedView.as_view(), name='service-related'),
]

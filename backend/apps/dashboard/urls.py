from django.urls import path
from .views import (
    UserDashboardView,
    AdminDashboardView,
    RecentActivityListView,
    PopularStandardsListView,
    ExploreStandardsListView,
)

urlpatterns = [
    path('user/', UserDashboardView.as_view(), name='user-dashboard'),
    path('admin/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('recent-activity/', RecentActivityListView.as_view(), name='recent-activity'),
    path('popular-standards/', PopularStandardsListView.as_view(), name='popular-standards'),
    path('standards/', ExploreStandardsListView.as_view(), name='explore-standards'),
]

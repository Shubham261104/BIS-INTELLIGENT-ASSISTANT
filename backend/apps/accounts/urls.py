from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AdminUsersListView,
    LoginView,
    LogoutView,
    RegisterView,
    UserProfileView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('login/', LoginView.as_view(), name='auth_login'),
    path('logout/', LogoutView.as_view(), name='auth_logout'),
    path('profile/', UserProfileView.as_view(), name='auth_profile'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('admin/users/', AdminUsersListView.as_view(), name='admin_users'),
]

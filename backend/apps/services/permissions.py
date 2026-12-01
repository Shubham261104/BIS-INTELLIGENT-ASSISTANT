"""Custom permissions for BIS Services module."""

from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminUserRole(BasePermission):
    """
    Allow read access to everyone.
    Write access only to users with role='ADMIN'.
    """
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(
            request.user and
            request.user.is_authenticated and
            getattr(request.user, 'role', '') == 'ADMIN'
        )


class StrictAdminOnly(BasePermission):
    """
    Restrict all access to authenticated users with role='ADMIN'.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            getattr(request.user, 'role', '') == 'ADMIN'
        )

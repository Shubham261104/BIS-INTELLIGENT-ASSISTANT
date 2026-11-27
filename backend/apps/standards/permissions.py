from rest_framework import permissions


class IsAdminUserRole(permissions.BasePermission):
    """
    Allows write/modification access only to authenticated users who possess
    the 'ADMIN' role or superuser/staff privileges.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser)
        )


class StrictAdminOnly(permissions.BasePermission):
    """
    Restricts all access strictly to authenticated Administrators.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser)
        )

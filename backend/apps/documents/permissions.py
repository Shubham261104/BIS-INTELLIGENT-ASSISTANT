from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsDocumentOwnerOrAdmin(BasePermission):
    """
    Allow read-only permissions to authenticated users.
    Allow edit / delete permissions only to the document owner or users with role='ADMIN'.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        # Read-only methods (GET, HEAD, OPTIONS)
        if request.method in SAFE_METHODS:
            return True

        # Write permissions (PATCH, DELETE)
        is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff
        is_owner = obj.uploaded_by_id == request.user.id
        return is_admin or is_owner


class StrictAdminOnly(BasePermission):
    """
    Restrict all access to authenticated users with role='ADMIN'.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff)
        )

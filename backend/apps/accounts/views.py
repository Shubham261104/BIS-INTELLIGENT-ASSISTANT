from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .permissions import IsAdminRole
from .serializers import (
    LoginSerializer,
    RegisterSerializer,
    UserProfileUpdateSerializer,
    UserSerializer,
)


class RegisterView(APIView):
    """
    POST /api/auth/register/
    Registers a new standard user (role is always 'USER').
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    'status': 'error',
                    'message': 'Registration failed. Please correct the errors.',
                    'errors': serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = serializer.save()

        # Generate tokens so user can be immediately authenticated if frontend desires
        refresh = RefreshToken.for_user(user)
        refresh['email'] = user.email
        refresh['role'] = user.role
        refresh['full_name'] = user.full_name

        return Response(
            {
                'status': 'success',
                'message': 'User registered successfully.',
                'user': UserSerializer(user).data,
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                },
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """
    POST /api/auth/login/
    Authenticates a user via email and password, returning JWT access & refresh tokens.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']
        tokens = serializer.validated_data['tokens']

        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])

        return Response(
            {
                'status': 'success',
                'message': 'Login successful.',
                'user': UserSerializer(user).data,
                'tokens': tokens,
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """
    POST /api/auth/logout/
    Blacklists the provided refresh token so it can no longer be used.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response(
                {
                    'status': 'error',
                    'message': 'Refresh token is required for logout.',
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {
                    'status': 'success',
                    'message': 'Successfully logged out and token invalidated.',
                },
                status=status.HTTP_200_OK,
            )
        except TokenError as e:
            return Response(
                {
                    'status': 'error',
                    'message': 'Invalid or expired token.',
                    'details': str(e),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )


class UserProfileView(APIView):
    """
    GET   /api/auth/profile/  -> Returns authenticated user's profile
    PATCH /api/auth/profile/  -> Updates safe fields of authenticated user's profile
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(
            {
                'status': 'success',
                'user': serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def patch(self, request):
        # Strict validation: prevent changing role, email, is_active, etc.
        serializer = UserProfileUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        if not serializer.is_valid():
            return Response(
                {
                    'status': 'error',
                    'message': 'Profile update failed.',
                    'errors': serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        updated_user = serializer.save()
        return Response(
            {
                'status': 'success',
                'message': 'Profile updated successfully.',
                'user': UserSerializer(updated_user).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminUsersListView(APIView):
    """
    GET /api/auth/admin/users/
    Admin-only endpoint listing all registered users.
    Enforces role-based permission (IsAdminRole).
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        serializer = UserSerializer(users, many=True)
        return Response(
            {
                'status': 'success',
                'count': users.count(),
                'users': serializer.data,
            },
            status=status.HTTP_200_OK,
        )

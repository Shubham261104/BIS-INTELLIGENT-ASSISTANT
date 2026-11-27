import re
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class UserSerializer(serializers.ModelSerializer):
    """Serializer for exposing User details safely."""

    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'email',
            'mobile_number',
            'account_type',
            'role',
            'is_active',
            'date_joined',
            'last_login',
        ]
        read_only_fields = [
            'id',
            'role',
            'is_active',
            'date_joined',
            'last_login',
        ]


class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializer for public user registration.
    Enforces password matching, strength, email uniqueness,
    and guarantees role is always 'USER'.
    """
    password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
    )
    confirm_password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
    )
    full_name = serializers.CharField(
        required=True,
        max_length=255,
        allow_blank=False,
    )
    email = serializers.EmailField(required=True)
    mobile_number = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
        max_length=20,
    )
    account_type = serializers.ChoiceField(
        choices=User.ACCOUNT_TYPE_CHOICES,
        default='Consumer',
        required=False,
    )

    class Meta:
        model = User
        fields = [
            'full_name',
            'email',
            'mobile_number',
            'account_type',
            'password',
            'confirm_password',
        ]

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Full name must be at least 2 characters.")
        return cleaned

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("A user with this email address already exists.")
        return normalized

    def validate(self, attrs):
        password = attrs.get('password')
        confirm_password = attrs.get('confirm_password')

        if password != confirm_password:
            raise serializers.ValidationError({
                'confirm_password': "Passwords do not match."
            })

        # Password strength checks
        if len(password) < 8:
            raise serializers.ValidationError({
                'password': "Password must be at least 8 characters long."
            })
        if not re.search(r'[A-Za-z]', password):
            raise serializers.ValidationError({
                'password': "Password must contain at least one letter."
            })
        if not re.search(r'[0-9]', password):
            raise serializers.ValidationError({
                'password': "Password must contain at least one digit."
            })

        # Run Django's standard validators
        try:
            validate_password(password)
        except DjangoValidationError as e:
            raise serializers.ValidationError({'password': list(e.messages)})

        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password', None)
        # Always enforce normal 'USER' role for public registration
        validated_data['role'] = 'USER'
        validated_data['is_staff'] = False
        validated_data['is_superuser'] = False

        user = User.objects.create_user(**validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    """
    Serializer for user login with email and password.
    Returns JWT access and refresh tokens upon successful verification.
    """
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'},
    )

    def validate(self, attrs):
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password', '')

        if not email or not password:
            raise serializers.ValidationError("Both email and password are required.")

        # Authenticate with email
        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            # Generic error to avoid revealing whether an email exists
            raise AuthenticationFailed("Invalid email or password.")

        if not user.check_password(password):
            raise AuthenticationFailed("Invalid email or password.")

        if not user.is_active:
            raise AuthenticationFailed("Account is disabled. Please contact administrator.")

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        # Custom claims on token
        refresh['email'] = user.email
        refresh['role'] = user.role
        refresh['full_name'] = user.full_name

        attrs['user'] = user
        attrs['tokens'] = {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }
        return attrs


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """Serializer allowing users to update only safe profile fields."""

    class Meta:
        model = User
        fields = [
            'full_name',
            'mobile_number',
            'account_type',
        ]

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Full name must be at least 2 characters.")
        return cleaned

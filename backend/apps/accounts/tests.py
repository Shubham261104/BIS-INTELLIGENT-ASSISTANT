import json
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class AuthenticationSystemTests(TestCase):
    """
    Comprehensive test suite for STEP 2: Authentication System.
    Tests all 11 requirements specified in the project prompt.
    """

    def setUp(self):
        self.client = APIClient()
        self.register_url = reverse('auth_register')
        self.login_url = reverse('auth_login')
        self.logout_url = reverse('auth_logout')
        self.profile_url = reverse('auth_profile')
        self.token_refresh_url = reverse('token_refresh')
        self.admin_users_url = reverse('admin_users')

        self.valid_user_data = {
            'full_name': 'Aarav Sharma',
            'email': 'aarav.sharma@example.com',
            'mobile_number': '+919876543210',
            'account_type': 'Consumer',
            'password': 'SecurePassword@123',
            'confirm_password': 'SecurePassword@123',
        }

    # 1. Successful user registration
    def test_01_successful_user_registration(self):
        response = self.client.post(self.register_url, self.valid_user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'success')
        self.assertEqual(response.data['user']['email'], 'aarav.sharma@example.com')
        self.assertEqual(response.data['user']['role'], 'USER')
        self.assertTrue(User.objects.filter(email='aarav.sharma@example.com').exists())

    # 2. Duplicate email registration
    def test_02_duplicate_email_registration(self):
        # Register first
        self.client.post(self.register_url, self.valid_user_data, format='json')
        # Attempt to register with same email (case-insensitive)
        duplicate_data = self.valid_user_data.copy()
        duplicate_data['email'] = 'AARAV.SHARMA@example.com'
        response = self.client.post(self.register_url, duplicate_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data['errors'])

    # 3. Password mismatch
    def test_03_password_mismatch(self):
        data = self.valid_user_data.copy()
        data['confirm_password'] = 'DifferentPassword@456'
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('confirm_password', response.data['errors'])

    # 4. Successful login
    def test_04_successful_login(self):
        # Register first
        self.client.post(self.register_url, self.valid_user_data, format='json')
        # Login
        login_data = {
            'email': 'aarav.sharma@example.com',
            'password': 'SecurePassword@123',
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'success')
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])
        self.assertEqual(response.data['user']['email'], 'aarav.sharma@example.com')

    # 5. Invalid login credentials
    def test_05_invalid_login_credentials(self):
        # Wrong password
        self.client.post(self.register_url, self.valid_user_data, format='json')
        response = self.client.post(
            self.login_url,
            {'email': 'aarav.sharma@example.com', 'password': 'WrongPassword999'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

        # Non-existent email should give same generic error
        response_nonexistent = self.client.post(
            self.login_url,
            {'email': 'nonexistent@example.com', 'password': 'SomePassword123'},
            format='json',
        )
        self.assertEqual(response_nonexistent.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(response.data['detail'], response_nonexistent.data['detail'])

    # 6. Access to profile without authentication
    def test_06_access_profile_without_authentication(self):
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # 7. Access to profile with a valid token
    def test_07_access_profile_with_valid_token(self):
        reg_response = self.client.post(self.register_url, self.valid_user_data, format='json')
        access_token = reg_response.data['tokens']['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['email'], 'aarav.sharma@example.com')
        self.assertEqual(response.data['user']['full_name'], 'Aarav Sharma')

        # Test profile patch update
        patch_response = self.client.patch(
            self.profile_url,
            {'full_name': 'Aarav S. Sharma', 'mobile_number': '+919999888877'},
            format='json',
        )
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_response.data['user']['full_name'], 'Aarav S. Sharma')

    # 8. Token refresh
    def test_08_token_refresh(self):
        reg_response = self.client.post(self.register_url, self.valid_user_data, format='json')
        refresh_token = reg_response.data['tokens']['refresh']

        response = self.client.post(
            self.token_refresh_url,
            {'refresh': refresh_token},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)

    # 9. Logout and token invalidation
    def test_09_logout_and_token_invalidation(self):
        reg_response = self.client.post(self.register_url, self.valid_user_data, format='json')
        access_token = reg_response.data['tokens']['access']
        refresh_token = reg_response.data['tokens']['refresh']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        # Logout
        logout_response = self.client.post(
            self.logout_url,
            {'refresh': refresh_token},
            format='json',
        )
        self.assertEqual(logout_response.status_code, status.HTTP_200_OK)

        # Attempt to refresh with the blacklisted token -> should fail
        refresh_attempt = self.client.post(
            self.token_refresh_url,
            {'refresh': refresh_token},
            format='json',
        )
        self.assertEqual(refresh_attempt.status_code, status.HTTP_401_UNAUTHORIZED)

    # 10. Normal user cannot access Admin-only API
    def test_10_normal_user_cannot_access_admin_api(self):
        reg_response = self.client.post(self.register_url, self.valid_user_data, format='json')
        access_token = reg_response.data['tokens']['access']

        # Normal user tries to access admin endpoint
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        response = self.client.get(self.admin_users_url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        # Create an admin user and verify they CAN access it
        admin_user = User.objects.create_superuser(
            email='admin@bis.gov.in',
            full_name='BIS Admin',
            password='AdminPassword@2024',
        )
        admin_refresh = RefreshToken.for_user(admin_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_refresh.access_token}')
        admin_response = self.client.get(self.admin_users_url)
        self.assertEqual(admin_response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(admin_response.data['count'], 2)

    # 11. Normal user cannot assign themselves Admin privileges
    def test_11_normal_user_cannot_assign_admin_privileges(self):
        # A) Attempt to supply role='ADMIN' during registration
        malicious_reg = self.valid_user_data.copy()
        malicious_reg['role'] = 'ADMIN'
        malicious_reg['is_staff'] = True
        malicious_reg['is_superuser'] = True

        response = self.client.post(self.register_url, malicious_reg, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user']['role'], 'USER')

        created_user = User.objects.get(email=malicious_reg['email'])
        self.assertEqual(created_user.role, 'USER')
        self.assertFalse(created_user.is_staff)
        self.assertFalse(created_user.is_superuser)

        # B) Attempt to escalate role via PATCH profile
        access_token = response.data['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        patch_response = self.client.patch(
            self.profile_url,
            {'role': 'ADMIN', 'is_staff': True, 'is_superuser': True},
            format='json',
        )
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        # Verify role was NOT changed
        created_user.refresh_from_db()
        self.assertEqual(created_user.role, 'USER')
        self.assertFalse(created_user.is_staff)
        self.assertFalse(created_user.is_superuser)

import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.db import transaction
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from apps.accounts.models import User

client = APIClient()

def log(test_num, name, passed, details=""):
    symbol = "✅ PASS" if passed else "❌ FAIL"
    print(f"[{symbol}] Test {test_num:02d}: {name}")
    if details:
        print(f"       -> {details}")

print("=================================================================")
print("  BIS Intelligent Assistant - Step 2 Authentication Test Suite   ")
print("=================================================================\n")

all_passed = True

with transaction.atomic():
    sid = transaction.savepoint()
    try:
        # Pre-clean any leftover test users
        User.objects.filter(email__in=[
            'aarav.sharma@example.com',
            'admin@bis.gov.in',
            'malicious@example.com',
        ]).delete()

        valid_data = {
            'full_name': 'Aarav Sharma',
            'email': 'aarav.sharma@example.com',
            'mobile_number': '+919876543210',
            'account_type': 'Consumer',
            'password': 'SecurePassword@123',
            'confirm_password': 'SecurePassword@123',
        }

        # 1. Successful user registration
        r1 = client.post('/api/auth/register/', valid_data, format='json')
        t1 = (r1.status_code == 201 and r1.data.get('status') == 'success' and r1.data['user']['role'] == 'USER')
        log(1, "Successful user registration", t1, f"Status: {r1.status_code}, User: {r1.data.get('user', {}).get('email')}")
        all_passed = all_passed and t1

        # 2. Duplicate email registration
        r2 = client.post('/api/auth/register/', valid_data, format='json')
        t2 = (r2.status_code == 400 and 'email' in r2.data.get('errors', {}))
        log(2, "Duplicate email registration rejected", t2, f"Status: {r2.status_code}, Errors: {r2.data.get('errors')}")
        all_passed = all_passed and t2

        # 3. Password mismatch
        mismatch_data = valid_data.copy()
        mismatch_data['email'] = 'other@example.com'
        mismatch_data['confirm_password'] = 'MismatchPass@123'
        r3 = client.post('/api/auth/register/', mismatch_data, format='json')
        t3 = (r3.status_code == 400 and 'confirm_password' in r3.data.get('errors', {}))
        log(3, "Password mismatch validation", t3, f"Status: {r3.status_code}, Errors: {r3.data.get('errors')}")
        all_passed = all_passed and t3

        # 4. Successful login
        r4 = client.post('/api/auth/login/', {'email': 'aarav.sharma@example.com', 'password': 'SecurePassword@123'}, format='json')
        t4 = (r4.status_code == 200 and 'access' in r4.data.get('tokens', {}) and 'refresh' in r4.data.get('tokens', {}))
        access_token = r4.data.get('tokens', {}).get('access')
        refresh_token = r4.data.get('tokens', {}).get('refresh')
        log(4, "Successful login (returns JWT access & refresh)", t4, f"Status: {r4.status_code}, Token generated: {bool(access_token)}")
        all_passed = all_passed and t4

        # 5. Invalid login credentials
        r5 = client.post('/api/auth/login/', {'email': 'aarav.sharma@example.com', 'password': 'WrongPassword999'}, format='json')
        t5 = (r5.status_code == 401)
        log(5, "Invalid credentials rejected properly", t5, f"Status: {r5.status_code}, Detail: {r5.data.get('detail')}")
        all_passed = all_passed and t5

        # 6. Access to profile without authentication
        client.credentials()  # clear credentials
        r6 = client.get('/api/auth/profile/')
        t6 = (r6.status_code == 401)
        log(6, "Profile blocked without authentication", t6, f"Status: {r6.status_code}")
        all_passed = all_passed and t6

        # 7. Access to profile with a valid token
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        r7 = client.get('/api/auth/profile/')
        t7 = (r7.status_code == 200 and r7.data.get('user', {}).get('email') == 'aarav.sharma@example.com')

        # Also test profile update (PATCH)
        r7_patch = client.patch('/api/auth/profile/', {'full_name': 'Aarav S. Sharma', 'mobile_number': '+919988776655'}, format='json')
        t7 = t7 and (r7_patch.status_code == 200 and r7_patch.data.get('user', {}).get('full_name') == 'Aarav S. Sharma')
        log(7, "Profile access and update with valid token", t7, f"Status: {r7.status_code}, Updated name: {r7_patch.data.get('user', {}).get('full_name')}")
        all_passed = all_passed and t7

        # 8. Token refresh
        r8 = client.post('/api/auth/token/refresh/', {'refresh': refresh_token}, format='json')
        t8 = (r8.status_code == 200 and 'access' in r8.data)
        # Because ROTATE_REFRESH_TOKENS = True, r8 returns the newly rotated refresh token
        active_refresh = r8.data.get('refresh', refresh_token)
        log(8, "Token refresh generates new access token", t8, f"Status: {r8.status_code}, New access: {bool(r8.data.get('access'))}")
        all_passed = all_passed and t8

        # 9. Logout and token invalidation (blacklisting)
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        r9 = client.post('/api/auth/logout/', {'refresh': active_refresh}, format='json')
        t9_logout = (r9.status_code == 200)

        # Try to use active_refresh token again -> should fail with 401 because it's blacklisted
        r9_refresh = client.post('/api/auth/token/refresh/', {'refresh': active_refresh}, format='json')
        t9 = t9_logout and (r9_refresh.status_code == 401)
        log(9, "Logout blacklists refresh token", t9, f"Logout status: {r9.status_code}, Blacklisted refresh rejected: {r9_refresh.status_code}")
        all_passed = all_passed and t9

        # 10. Normal user cannot access Admin-only API
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        r10_user = client.get('/api/auth/admin/users/')
        t10_denied = (r10_user.status_code == 403)

        # Create admin and verify admin CAN access
        admin = User.objects.create_superuser(
            email='admin@bis.gov.in',
            full_name='BIS Super Admin',
            password='AdminPassword@2024',
        )
        from rest_framework_simplejwt.tokens import RefreshToken
        admin_refresh = RefreshToken.for_user(admin)
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_refresh.access_token}')
        r10_admin = client.get('/api/auth/admin/users/')
        t10_allowed = (r10_admin.status_code == 200 and r10_admin.data.get('count', 0) >= 2)
        t10 = t10_denied and t10_allowed
        log(10, "Role-based access: Normal user 403, Admin 200", t10, f"User status: {r10_user.status_code}, Admin status: {r10_admin.status_code}")
        all_passed = all_passed and t10

        # 11. Normal user cannot assign themselves Admin privileges
        malicious_reg = {
            'full_name': 'Malicious Actor',
            'email': 'malicious@example.com',
            'password': 'Password@123',
            'confirm_password': 'Password@123',
            'role': 'ADMIN',
            'is_staff': True,
            'is_superuser': True,
        }
        r11_reg = client.post('/api/auth/register/', malicious_reg, format='json')
        m_user = User.objects.get(email='malicious@example.com')
        t11_reg = (r11_reg.status_code == 201 and m_user.role == 'USER' and not m_user.is_staff and not m_user.is_superuser)

        # Escalation attempt via PATCH profile
        m_access = r11_reg.data['tokens']['access']
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {m_access}')
        r11_patch = client.patch('/api/auth/profile/', {'role': 'ADMIN', 'is_staff': True}, format='json')
        m_user.refresh_from_db()
        t11_patch = (m_user.role == 'USER' and not m_user.is_staff)
        t11 = t11_reg and t11_patch
        log(11, "Self-privilege escalation prevented (Registration & Profile)", t11, f"Role: {m_user.role}, IsStaff: {m_user.is_staff}")
        all_passed = all_passed and t11

    finally:
        transaction.savepoint_rollback(sid)

print("\n=================================================================")
if all_passed:
    print("  🎉 ALL 11 TESTS PASSED SUCCESSFULLY!                          ")
else:
    print("  ❌ SOME TESTS FAILED. CHECK LOGS ABOVE.                       ")
print("=================================================================")

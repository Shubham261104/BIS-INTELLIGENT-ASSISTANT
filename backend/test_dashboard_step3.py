import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.dashboard.models import Standard, BISService, DocumentRecord, ChatConversation, UserActivity


def run_tests():
    print("=" * 60)
    print("🧪 RUNNING STEP 3 DASHBOARD INTEGRATION TEST SUITE")
    print("=" * 60)

    client = APIClient()

    # Test 1: Authenticate as standard user
    user = User.objects.get(email='user@bis.gov.in')
    client.force_authenticate(user=user)
    print(f"✓ Authenticated as Standard User: {user.email} (Role: {user.role})")

    # Test 2: User Dashboard Endpoint
    res_user = client.get('/api/v1/dashboard/user/')
    assert res_user.status_code == 200, f"Expected 200, got {res_user.status_code}"
    data = res_user.data
    assert data.get('success') is True, "Expected success=True"
    assert 'stats' in data, "Expected stats in user dashboard response"
    assert 'standards' in data['stats'], "Expected standards count"
    assert 'services' in data['stats'], "Expected services count"
    assert 'conversations' in data['stats'], "Expected conversations count"
    assert 'documents' in data['stats'], "Expected documents count"
    assert len(data.get('popular_standards', [])) > 0, "Expected popular standards"
    assert len(data.get('quick_access', [])) == 6, "Expected 6 quick access cards"
    assert 'did_you_know' in data, "Expected did_you_know card content"
    print(f"✓ Test 01 - User Dashboard API: PASS (Standards: {data['stats']['standards']['display']}, Services: {data['stats']['services']['display']}, Docs: {data['stats']['documents']['display']})")

    # Test 3: Recent Activity Endpoint
    res_act = client.get('/api/v1/dashboard/recent-activity/')
    assert res_act.status_code == 200, f"Expected 200, got {res_act.status_code}"
    assert 'results' in res_act.data, "Expected results in recent activity"
    print(f"✓ Test 02 - Recent Activity API: PASS ({len(res_act.data['results'])} activity items found)")

    # Test 4: Popular Standards Endpoint
    res_pop = client.get('/api/v1/dashboard/popular-standards/')
    assert res_pop.status_code == 200, f"Expected 200, got {res_pop.status_code}"
    print(f"✓ Test 03 - Popular Standards API: PASS ({len(res_pop.data['results'])} popular standards found)")

    # Test 5: Standards Search / Explore Endpoint
    res_search = client.get('/api/v1/dashboard/standards/?q=steel')
    assert res_search.status_code == 200, f"Expected 200, got {res_search.status_code}"
    assert res_search.data['count'] > 0, "Expected search results for query 'steel'"
    print(f"✓ Test 04 - Standards Search API: PASS (Found {res_search.data['count']} matching standards for 'steel')")

    # Test 6: Role Authorization - Standard user must NOT access Admin dashboard
    res_forbidden = client.get('/api/v1/dashboard/admin/')
    assert res_forbidden.status_code == 403, f"Expected 403 Forbidden, got {res_forbidden.status_code}"
    print(f"✓ Test 05 - Role-Based Access Control: PASS (Standard user blocked with HTTP 403)")

    # Test 7: Admin Dashboard - Authenticate as Administrator
    admin = User.objects.get(email='admin@bis.gov.in')
    client.force_authenticate(user=admin)
    print(f"✓ Authenticated as Administrator: {admin.email} (Role: {admin.role})")

    res_admin = client.get('/api/v1/dashboard/admin/')
    assert res_admin.status_code == 200, f"Expected 200, got {res_admin.status_code}"
    admin_data = res_admin.data
    assert admin_data.get('success') is True
    admin_stats = admin_data.get('stats', {})
    assert 'total_users' in admin_stats
    assert 'total_standards' in admin_stats
    assert 'total_documents' in admin_stats
    assert 'processed_documents' in admin_stats
    assert 'failed_documents' in admin_stats
    assert 'total_conversations' in admin_stats
    assert len(admin_data.get('recent_users', [])) > 0
    assert len(admin_data.get('recent_documents', [])) > 0
    assert len(admin_data.get('system_activity', [])) > 0
    print(f"✓ Test 06 - Admin Dashboard API: PASS (Users: {admin_stats['total_users']}, Standards: {admin_stats['total_standards']}, Docs: {admin_stats['total_documents']})")

    # Test 8: Unauthenticated access blocked
    client.logout()
    res_unauth = client.get('/api/v1/dashboard/user/')
    assert res_unauth.status_code == 401, f"Expected 401 Unauthorized, got {res_unauth.status_code}"
    print("✓ Test 07 - Unauthenticated Protection: PASS (HTTP 401 Unauthorized)")

    print("=" * 60)
    print("🎉 ALL 7 STEP 3 DASHBOARD INTEGRATION TESTS PASSED (100% SUCCESS)")
    print("=" * 60)


if __name__ == '__main__':
    run_tests()

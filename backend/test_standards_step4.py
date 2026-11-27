import os
import sys
from pathlib import Path
import django

# Setup Django environment
BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.test import Client
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from apps.standards.models import IndianStandard, StandardCategory

User = get_user_model()


def run_tests():
    print("=" * 65)
    print("RUNNING STEP 4: INDIAN STANDARDS MODULE TEST SUITE")
    print("=" * 65)

    client = Client()
    passed = 0
    total = 10

    # 1. Test Standards List & Pagination
    res1 = client.get('/api/v1/standards/?page=1&page_size=12')
    assert res1.status_code == 200, f"Expected 200, got {res1.status_code}"
    data1 = res1.json()
    assert 'count' in data1 and data1['count'] >= 860, "Standards count mismatch"
    assert len(data1['results']) == 12, "Page size 12 mismatch"
    assert 'total_available' in data1, "total_available key missing"
    print(f"[PASS 1/10] Standards List API (Found {data1['count']} standards across {data1['total_pages']} pages)")
    passed += 1

    # 2. Test Standards Categories API
    res2 = client.get('/api/v1/standards/categories/')
    assert res2.status_code == 200, f"Expected 200, got {res2.status_code}"
    data2 = res2.json()
    assert len(data2['categories']) == 10, f"Expected 10 categories, got {len(data2['categories'])}"
    assert data2['total_standards'] >= 860, "Total standards count mismatch"
    print(f"[PASS 2/10] Standards Categories API (10 categories with real MySQL counts verified)")
    passed += 1

    # 3. Test Search & Filters
    res3 = client.get('/api/v1/standards/?search=Water&category=Chemical+Engineering')
    assert res3.status_code == 200, f"Expected 200, got {res3.status_code}"
    data3 = res3.json()
    assert data3['count'] > 0, "Search for 'Water' should find results"
    print(f"[PASS 3/10] Combined Search & Filter API (Found {data3['count']} standards matching 'Water' in Chemical Engineering)")
    passed += 1

    # 4. Test Autocomplete Search API
    res4 = client.get('/api/v1/standards/search/?q=IS%2010500')
    assert res4.status_code == 200, f"Expected 200, got {res4.status_code}"
    data4 = res4.json()
    assert data4['count'] >= 1, "Quick search should return IS 10500"
    print(f"[PASS 4/10] Dedicated Fast Search API (Autocomplete returned {data4['count']} standards)")
    passed += 1

    # 5. Test Standards Detail & View Count Increment
    first_std = IndianStandard.objects.filter(is_archived=False).first()
    old_views = first_std.view_count
    res5 = client.get(f'/api/v1/standards/{first_std.id}/')
    assert res5.status_code == 200, f"Expected 200, got {res5.status_code}"
    first_std.refresh_from_db()
    assert first_std.view_count == old_views + 1, "Atomic view count increment failed"
    print(f"[PASS 5/10] Standard Detail API & View Increment ({first_std.is_number} view count: {first_std.view_count})")
    passed += 1

    # 6. Test Related Standards API
    res6 = client.get(f'/api/v1/standards/{first_std.id}/related/')
    assert res6.status_code == 200, f"Expected 200, got {res6.status_code}"
    data6 = res6.json()
    assert 'results' in data6, "Related results missing"
    assert all(r['id'] != first_std.id for r in data6['results']), "Related standards shouldn't include itself"
    print(f"[PASS 6/10] Related Standards API (Returned {len(data6['results'])} standards in '{first_std.category}')")
    passed += 1

    # 7. Test Admin Protection: Normal/Unauthenticated user cannot create standard
    res7 = client.post('/api/v1/admin/standards/', data={'is_number': 'IS 99999', 'title': 'Test Standard', 'category': 'Textiles'}, content_type='application/json')
    assert res7.status_code in [401, 403], f"Unauthenticated user should be blocked, got {res7.status_code}"
    print(f"[PASS 7/10] Security Protection: Unauthenticated user rejected with HTTP {res7.status_code}")
    passed += 1

    # Get or create admin user for testing
    admin_user = User.objects.filter(role='ADMIN').first()
    if not admin_user:
        admin_user = User.objects.create_user(
            email='admin_test@bis.gov.in',
            password='AdminPassword@2024',
            full_name='Test Admin',
            role='ADMIN'
        )
    admin_token = str(RefreshToken.for_user(admin_user).access_token)
    admin_auth = {'HTTP_AUTHORIZATION': f'Bearer {admin_token}'}

    # 8. Test Admin Create Standard
    test_code = 'IS 99001:2026'
    IndianStandard.objects.filter(is_number=test_code).delete()
    payload8 = {
        'is_number': test_code,
        'title': 'Test Automation Specification for Smart Grid Protocols',
        'category': 'Electrical Engineering',
        'status': 'Mandatory',
        'publication_year': '2026',
        'technical_committee': 'ETD 14',
        'description': 'Integration testing standard created by automated admin suite.',
        'scope': 'Defines interoperability test requirements for smart metering infrastructure.',
    }
    res8 = client.post('/api/v1/admin/standards/', data=payload8, content_type='application/json', **admin_auth)
    assert res8.status_code == 201, f"Expected 201 Created, got {res8.status_code} ({res8.content})"
    created_id = res8.json()['data']['id']
    print(f"[PASS 8/10] Admin Create Standard API ({test_code} created with ID {created_id})")
    passed += 1

    # 9. Test Duplicate IS Number Rejection
    res9 = client.post('/api/v1/admin/standards/', data=payload8, content_type='application/json', **admin_auth)
    assert res9.status_code == 400, f"Expected 400 Bad Request for duplicate, got {res9.status_code}"
    print(f"[PASS 9/10] Duplicate IS Number Validation (Rejected with HTTP 400 as expected)")
    passed += 1

    # 10. Test Admin Update & Archive/Delete
    update_payload = {'title': 'Updated Test Automation Specification', 'is_popular': True}
    res10_put = client.patch(f'/api/v1/admin/standards/{created_id}/', data=update_payload, content_type='application/json', **admin_auth)
    assert res10_put.status_code == 200, f"Expected 200, got {res10_put.status_code}"
    
    res10_del = client.delete(f'/api/v1/admin/standards/{created_id}/', **admin_auth)
    assert res10_del.status_code == 200, f"Expected 200, got {res10_del.status_code}"
    archived_obj = IndianStandard.objects.get(id=created_id)
    assert archived_obj.is_archived == True, "Standard should be marked as archived"
    print(f"[PASS 10/10] Admin Update & Archive API (Updated title & archived standard successfully)")
    passed += 1

    print("=" * 65)
    print(f"ALL {passed}/{total} BACKEND INTEGRATION TESTS PASSED SUCCESSFULLY!")
    print("=" * 65)


if __name__ == '__main__':
    run_tests()

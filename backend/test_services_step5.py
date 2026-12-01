"""
Backend test suite for Step 5: BIS Services Management Module.
Tests:
1. Category listing and counts
2. Services list pagination & total count
3. Keyword search (e.g. 'hallmark', 'electronic')
4. Category filter
5. Target audience filter
6. Featured services endpoint
7. Service detail endpoint & view count increment
8. Related services endpoint
9. Admin unauthenticated access blocked (401/403)
10. Admin authenticated service create, duplicate prevention & soft-delete (ARCHIVED)
"""

import os
import sys
from pathlib import Path
import django

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.services.models import BISService, BISServiceCategory

def run_tests():
    print("========================================")
    print("STEP 5: BIS SERVICES MODULE TEST SUITE")
    print("========================================")
    client = APIClient()
    passed = 0
    total = 0

    def assert_test(name, condition, detail=""):
        nonlocal passed, total
        total += 1
        if condition:
            passed += 1
            print(f"  ✅ [PASS] {name}")
        else:
            print(f"  ❌ [FAIL] {name} - {detail}")

    # Test 1: Categories endpoint
    res = client.get('/api/v1/services/categories/')
    assert_test(
        "Categories API returns 6 categories with counts",
        res.status_code == 200 and len(res.data.get('results', [])) == 6,
        f"status={res.status_code}, count={len(res.data.get('results', []))}"
    )

    # Test 2: Services list endpoint
    res = client.get('/api/v1/services/')
    assert_test(
        "Services list API returns published services",
        res.status_code == 200 and res.data.get('count', 0) >= 16,
        f"status={res.status_code}, count={res.data.get('count')}"
    )

    # Test 3: Search filter
    res = client.get('/api/v1/services/?search=hallmark')
    assert_test(
        "Search filter works for keyword 'hallmark'",
        res.status_code == 200 and res.data.get('count', 0) >= 2,
        f"count={res.data.get('count')}"
    )

    # Test 4: Category filter
    res = client.get('/api/v1/services/?category=Product+Certification')
    assert_test(
        "Category filter works for 'Product Certification'",
        res.status_code == 200 and res.data.get('count', 0) >= 3,
        f"count={res.data.get('count')}"
    )

    # Test 5: Target audience filter
    res = client.get('/api/v1/services/?audience=Consumers')
    assert_test(
        "Target audience filter works for 'Consumers'",
        res.status_code == 200 and res.data.get('count', 0) >= 2,
        f"count={res.data.get('count')}"
    )

    # Test 6: Featured services endpoint
    res = client.get('/api/v1/services/featured/')
    assert_test(
        "Featured services endpoint returns featured items",
        res.status_code == 200 and len(res.data) >= 1,
        f"len={len(res.data)}"
    )

    # Test 7: Service detail endpoint & view count increment
    first_service = BISService.objects.filter(publication_status='PUBLISHED').first()
    if first_service:
        initial_views = first_service.view_count
        res = client.get(f'/api/v1/services/{first_service.id}/')
        first_service.refresh_from_db()
        assert_test(
            "Service detail endpoint returns full schema and increments view count",
            res.status_code == 200 and first_service.view_count == initial_views + 1 and 'application_process' in res.data,
            f"status={res.status_code}, views={first_service.view_count}"
        )

        # Test 8: Related services endpoint
        res = client.get(f'/api/v1/services/{first_service.id}/related/')
        assert_test(
            "Related services endpoint returns related category items",
            res.status_code == 200 and isinstance(res.data.get('results', []), list),
            f"status={res.status_code}"
        )

    # Test 9: Admin unauthenticated access blocked
    res = client.get('/api/v1/admin/services/')
    assert_test(
        "Admin endpoints block unauthenticated requests (401/403)",
        res.status_code in [401, 403],
        f"status={res.status_code}"
    )

    # Test 10: Admin authenticated operations
    admin_user = User.objects.filter(role='ADMIN').first()
    if not admin_user:
        admin_user = User.objects.create_user(
            email='testadmin_svc@bis.gov.in',
            password='TestPassword123!',
            first_name='Admin',
            last_name='User',
            role='ADMIN'
        )
    client.force_authenticate(user=admin_user)

    admin_res = client.get('/api/v1/admin/services/')
    assert_test(
        "Admin endpoint grants access to ADMIN role user",
        admin_res.status_code == 200 and admin_res.data.get('count', 0) >= 16,
        f"status={admin_res.status_code}"
    )

    # Admin Create new service
    new_svc_data = {
        'name': 'Test BIS Pilot Inspection Service',
        'category': 'Product Certification',
        'short_description': 'Pilot test service for testing admin capabilities.',
        'target_audience': 'Manufacturers',
        'publication_status': 'DRAFT',
        'required_documents': ['Doc A', 'Doc B'],
        'application_process': ['Step 1', 'Step 2'],
        'faqs': [{'question': 'Is this a test?', 'answer': 'Yes.'}]
    }
    create_res = client.post('/api/v1/admin/services/', new_svc_data, format='json')
    created_id = create_res.data.get('id') if create_res.status_code == 201 else None
    assert_test(
        "Admin can create new service with JSON fields",
        create_res.status_code == 201 and created_id is not None,
        f"status={create_res.status_code}, data={create_res.data}"
    )

    # Duplicate name rejection
    dup_res = client.post('/api/v1/admin/services/', new_svc_data, format='json')
    assert_test(
        "Duplicate service name is rejected with 400",
        dup_res.status_code == 400,
        f"status={dup_res.status_code}"
    )

    # Soft delete (archive)
    if created_id:
        del_res = client.delete(f'/api/v1/admin/services/{created_id}/')
        svc_obj = BISService.objects.get(id=created_id)
        assert_test(
            "Admin delete action archives the service (soft-delete)",
            del_res.status_code == 200 and svc_obj.publication_status == 'ARCHIVED',
            f"status={del_res.status_code}, pub_status={svc_obj.publication_status}"
        )
        # Clean up test object
        svc_obj.delete()

    print("\n----------------------------------------")
    print(f"Results: {passed}/{total} tests passed.")
    print("========================================")
    return passed == total

if __name__ == '__main__':
    success = run_tests()
    sys.exit(0 if success else 1)

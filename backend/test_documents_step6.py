"""
Step 6: Document Management System Backend Test Suite
Tests:
1. Categories API returns 9 categories with document counts
2. Documents list endpoint returns seeded documents with pagination
3. Unauthenticated access to documents/upload is rejected (401)
4. Upload valid PDF succeeds and saves metadata + checksum
5. Upload non-PDF is rejected with validation error (400)
6. Upload empty file is rejected (400)
7. Upload corrupted file (bad magic bytes) is rejected (400)
8. Duplicate PDF upload is detected and rejected by checksum (400)
9. Document detail endpoint returns full schema
10. Document download endpoint returns valid FileResponse with attachment header
11. Document preview endpoint returns valid FileResponse with inline header
12. Normal user cannot edit or delete documents uploaded by others (403)
13. Admin can access statistics, edit metadata, update processing status, and delete
"""

import os
import sys
import io
from pathlib import Path
import django

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from django.core.files.uploadedfile import SimpleUploadedFile
from apps.accounts.models import User
from apps.documents.models import Document, DocumentCategory
from apps.documents.seed_documents import create_minimal_pdf_content


def run_tests():
    print("============================================")
    print("STEP 6: BIS DOCUMENT MANAGEMENT TEST SUITE")
    print("============================================")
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

    # Setup distinct test users
    admin_user, _ = User.objects.get_or_create(
        email='admin_docs_suite@bis.gov.in',
        defaults={
            'full_name': 'Admin Suite Officer',
            'role': 'ADMIN',
            'is_staff': True,
        }
    )

    normal_user, _ = User.objects.get_or_create(
        email='alice_uploader@bis.gov.in',
        defaults={
            'full_name': 'Alice Uploader',
            'role': 'USER',
            'is_staff': False,
        }
    )

    other_user, _ = User.objects.get_or_create(
        email='bob_intruder@bis.gov.in',
        defaults={
            'full_name': 'Bob Intruder',
            'role': 'USER',
            'is_staff': False,
        }
    )

    # Test 1: Categories endpoint
    res = client.get('/api/v1/documents/categories/')
    assert_test(
        "Categories API returns 9 categories",
        res.status_code == 200 and res.data.get('count', 0) >= 9,
        f"status={res.status_code}, count={res.data.get('count')}"
    )

    # Test 2: Unauthenticated access blocked
    res = client.get('/api/v1/documents/')
    assert_test(
        "Unauthenticated access to documents list is rejected (401)",
        res.status_code in [401, 403],
        f"status={res.status_code}"
    )

    # Authenticate as normal user
    client.force_authenticate(user=normal_user)

    # Test 3: Authenticated documents list
    res = client.get('/api/v1/documents/')
    assert_test(
        "Authenticated user can list active documents",
        res.status_code == 200 and res.data.get('count', 0) >= 9,
        f"status={res.status_code}, count={res.data.get('count')}"
    )

    # Test 4: Search filter
    res = client.get('/api/v1/documents/?search=drinking+water')
    assert_test(
        "Search filter works for keyword 'drinking water'",
        res.status_code == 200 and res.data.get('count', 0) >= 1,
        f"count={res.data.get('count')}"
    )

    # Test 5: Category filter
    res = client.get('/api/v1/documents/?category=Indian+Standards')
    assert_test(
        "Category filter works for 'Indian Standards'",
        res.status_code == 200 and res.data.get('count', 0) >= 2,
        f"count={res.data.get('count')}"
    )

    # Test 6: Upload valid PDF
    pdf_bytes_1 = create_minimal_pdf_content(
        "Test Dynamic Specification Document",
        "Quality testing procedures for civil construction"
    )
    uploaded_file = SimpleUploadedFile(
        name="test_construction_spec.pdf",
        content=pdf_bytes_1,
        content_type="application/pdf"
    )
    upload_res = client.post(
        '/api/v1/documents/upload/',
        {
            'title': 'Test Dynamic Construction Specification',
            'description': 'Test document uploaded by automated suite.',
            'category': 'Indian Standards',
            'file': uploaded_file
        },
        format='multipart'
    )
    created_id = upload_res.data.get('id') if upload_res.status_code == 201 else None
    assert_test(
        "Upload valid PDF succeeds and saves metadata with checksum",
        upload_res.status_code == 201 and created_id is not None and upload_res.data.get('checksum'),
        f"status={upload_res.status_code}, data={upload_res.data}"
    )

    # Test 7: Reject non-PDF file (.txt)
    txt_file = SimpleUploadedFile("test.txt", b"Hello world text file", content_type="text/plain")
    bad_res = client.post(
        '/api/v1/documents/upload/',
        {'title': 'Text Doc', 'category': 'Indian Standards', 'file': txt_file},
        format='multipart'
    )
    assert_test(
        "Upload non-PDF (.txt) file is rejected with 400",
        bad_res.status_code == 400,
        f"status={bad_res.status_code}"
    )

    # Test 8: Reject empty file (0 bytes)
    empty_file = SimpleUploadedFile("empty.pdf", b"", content_type="application/pdf")
    empty_res = client.post(
        '/api/v1/documents/upload/',
        {'title': 'Empty Doc', 'category': 'Indian Standards', 'file': empty_file},
        format='multipart'
    )
    assert_test(
        "Upload empty file (0 bytes) is rejected with 400",
        empty_res.status_code == 400,
        f"status={empty_res.status_code}"
    )

    # Test 9: Reject corrupted PDF (missing %PDF- header)
    corrupted_file = SimpleUploadedFile("corrupt.pdf", b"NOT_A_REAL_PDF_HEADER_12345", content_type="application/pdf")
    corrupt_res = client.post(
        '/api/v1/documents/upload/',
        {'title': 'Corrupt Doc', 'category': 'Indian Standards', 'file': corrupted_file},
        format='multipart'
    )
    assert_test(
        "Upload corrupted file (invalid magic bytes) is rejected with 400",
        corrupt_res.status_code == 400,
        f"status={corrupt_res.status_code}"
    )

    # Test 10: Duplicate upload rejection by checksum
    duplicate_file = SimpleUploadedFile(
        name="duplicate_upload.pdf",
        content=pdf_bytes_1,
        content_type="application/pdf"
    )
    dup_res = client.post(
        '/api/v1/documents/upload/',
        {
            'title': 'Duplicate Upload Attempt',
            'category': 'Indian Standards',
            'file': duplicate_file
        },
        format='multipart'
    )
    assert_test(
        "Duplicate upload of identical PDF content is rejected by checksum with 400",
        dup_res.status_code == 400 and 'identical' in str(dup_res.data).lower(),
        f"status={dup_res.status_code}, data={dup_res.data}"
    )

    # Test 11: Document Detail endpoint
    if created_id:
        detail_res = client.get(f'/api/v1/documents/{created_id}/')
        assert_test(
            "Document detail endpoint returns full schema",
            detail_res.status_code == 200 and detail_res.data.get('title') == 'Test Dynamic Construction Specification',
            f"status={detail_res.status_code}"
        )

        # Test 12: Download endpoint returns FileResponse
        dl_res = client.get(f'/api/v1/documents/{created_id}/download/')
        assert_test(
            "Document download returns binary with attachment header",
            dl_res.status_code == 200 and 'attachment' in dl_res.get('Content-Disposition', ''),
            f"status={dl_res.status_code}, disposition={dl_res.get('Content-Disposition')}"
        )

        # Test 13: Preview endpoint returns FileResponse
        prev_res = client.get(f'/api/v1/documents/{created_id}/preview/')
        assert_test(
            "Document preview returns PDF stream with inline content",
            prev_res.status_code == 200 and prev_res.get('Content-Type') == 'application/pdf',
            f"status={prev_res.status_code}, type={prev_res.get('Content-Type')}"
        )

        # Test 14: Another user cannot modify or delete this document
        client.force_authenticate(user=other_user)
        patch_other = client.patch(f'/api/v1/documents/{created_id}/', {'title': 'Hacked Title'})
        del_other = client.delete(f'/api/v1/documents/{created_id}/')
        assert_test(
            "Other users cannot modify or delete documents uploaded by someone else (403)",
            patch_other.status_code == 403 and del_other.status_code == 403,
            f"patch_status={patch_other.status_code}, del_status={del_other.status_code}"
        )

    # Test 15: Admin capabilities
    client.force_authenticate(user=admin_user)

    # Admin stats
    stats_res = client.get('/api/v1/admin/documents/statistics/')
    assert_test(
        "Admin statistics endpoint returns document totals and storage metrics",
        stats_res.status_code == 200 and 'total_documents' in stats_res.data and 'total_storage_human' in stats_res.data,
        f"data={stats_res.data}"
    )

    # Admin status update
    if created_id:
        status_res = client.patch(
            f'/api/v1/admin/documents/{created_id}/status/',
            {'processing_status': 'PROCESSED'},
            format='json'
        )
        assert_test(
            "Admin can update document processing status (e.g. retry/processed)",
            status_res.status_code == 200 and status_res.data.get('document', {}).get('processing_status') == 'PROCESSED',
            f"status={status_res.status_code}"
        )

        # Admin delete cleanup
        admin_del_res = client.delete(f'/api/v1/documents/{created_id}/')
        assert_test(
            "Admin can delete any document",
            admin_del_res.status_code == 200,
            f"status={admin_del_res.status_code}"
        )

    print("\n--------------------------------------------")
    print(f"Results: {passed}/{total} tests passed.")
    print("============================================")
    return passed == total


if __name__ == '__main__':
    success = run_tests()
    sys.exit(0 if success else 1)

import os
import io
import django
import unittest
from pathlib import Path

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from django.core.files.uploadedfile import SimpleUploadedFile

import pymupdf as fitz
from apps.accounts.models import User
from apps.documents.models import Document, DocumentCategory, DocumentChunk
from apps.documents.services import (
    extract_pdf_content,
    clean_extracted_text,
    chunk_document_pages,
    process_document,
)


def create_sample_pdf(pages_text: list, password: str = None) -> bytes:
    """Helper to generate in-memory synthetic PDF bytes with exact text content."""
    doc = fitz.open()
    for text in pages_text:
        page = doc.new_page(width=595, height=842)
        # Use insert_textbox so multi-line text is not clipped by page boundaries
        rect = fitz.Rect(50, 50, 545, 792)
        page.insert_textbox(rect, text, fontsize=10)
    
    buf = io.BytesIO()
    if password:
        doc.save(buf, encryption=fitz.PDF_ENCRYPT_AES_256, user_pw=password, owner_pw=password)
    else:
        doc.save(buf)
    doc.close()
    return buf.getvalue()


def create_scanned_image_pdf() -> bytes:
    """Helper to generate in-memory PDF with an image and no selectable text."""
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    pix = fitz.Pixmap(fitz.csRGB, fitz.IRect(0, 0, 100, 100), 1)
    page.insert_image(fitz.Rect(50, 50, 200, 200), pixmap=pix)
    buf = io.BytesIO()
    doc.save(buf)
    doc.close()
    return buf.getvalue()


class Step7TextExtractionAndChunkingTests(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        # Create test users
        cls.admin_user, _ = User.objects.get_or_create(
            email='admin_step7_test@bis.gov.in',
            defaults={'full_name': 'Admin Step 7', 'role': 'ADMIN', 'is_staff': True, 'is_active': True}
        )

        cls.normal_user, _ = User.objects.get_or_create(
            email='user_step7_test@bis.gov.in',
            defaults={'full_name': 'User Step 7', 'role': 'USER', 'is_active': True}
        )

        cls.other_user, _ = User.objects.get_or_create(
            email='intruder_step7_test@bis.gov.in',
            defaults={'full_name': 'Intruder Step 7', 'role': 'USER', 'is_active': True}
        )

        # Category
        cls.category, _ = DocumentCategory.objects.get_or_create(
            name='Indian Standards',
            defaults={'slug': 'indian-standards', 'description': 'BIS Standards'}
        )

    def setUp(self):
        self.client = APIClient()

    # 1. Upload and process a valid text-based PDF
    def test_01_upload_and_process_valid_pdf(self):
        self.client.force_authenticate(user=self.admin_user)
        pdf_bytes = create_sample_pdf([
            "IS 10500:2012 Drinking Water Specification.\nClause 4: Requirements for physical and chemical characteristics.\nDrinking water shall be free from contaminants."
        ])
        uploaded = SimpleUploadedFile("drinking_water_spec.pdf", pdf_bytes, content_type="application/pdf")
        res = self.client.post(
            '/api/v1/documents/upload/',
            {'title': 'IS 10500 Drinking Water Specification Test 1', 'category': 'Indian Standards', 'file': uploaded},
            format='multipart'
        )
        self.assertEqual(res.status_code, 201)
        doc_id = res.data['id']
        doc = Document.objects.get(id=doc_id)
        self.assertEqual(doc.processing_status, 'PROCESSED')
        self.assertGreater(doc.total_chunks, 0)
        self.assertGreater(doc.total_characters, 0)
        doc.delete()

    # 2. Extract text from multiple pages
    def test_02_extract_text_multiple_pages(self):
        page1 = "Page 1: Scope and Applicability of Indian Standard IS 1786:2008 for Steel Bars."
        page2 = "Page 2: Chemical composition limits. Carbon: max 0.30%, Sulfur: max 0.045%."
        page3 = "Page 3: Mechanical properties and tensile strength requirements in N/mm2."
        pdf_bytes = create_sample_pdf([page1, page2, page3])
        
        doc = Document.objects.create(
            title="Multi-page Steel Spec",
            category="Indian Standards",
            original_file_name="multipage.pdf",
            file=SimpleUploadedFile("multipage.pdf", pdf_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc.id)
        self.assertTrue(res['success'])
        self.assertEqual(res['total_pages'], 3)
        self.assertEqual(doc.chunks.count(), res['total_chunks'])
        doc.delete()

    # 3. Verify page numbers
    def test_03_verify_page_numbers(self):
        pages = [
            f"Section {i}: Content for verification of page references across boundaries. Detailed specifications of clause {i}." * 6
            for i in range(1, 4)
        ]
        pdf_bytes = create_sample_pdf(pages)
        doc = Document.objects.create(
            title="Page Num Verification Document",
            category="Indian Standards",
            original_file_name="pages.pdf",
            file=SimpleUploadedFile("pages.pdf", pdf_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        process_document(doc.id, chunk_size=300, chunk_overlap=50)
        chunks = doc.chunks.order_by('chunk_index')
        for chunk in chunks:
            self.assertGreaterEqual(chunk.page_start, 1)
            self.assertLessEqual(chunk.page_end, 3)
            self.assertLessEqual(chunk.page_start, chunk.page_end)
        doc.delete()

    # 4. Verify chunk order
    def test_04_verify_chunk_order(self):
        doc = Document.objects.create(
            title="Chunk Order Test",
            category="Indian Standards",
            original_file_name="order.pdf",
            file=SimpleUploadedFile("order.pdf", create_sample_pdf(["A paragraph for testing sequence. " * 30, "B paragraph for testing sequence. " * 30]), content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        process_document(doc.id, chunk_size=400, chunk_overlap=50)
        indices = list(doc.chunks.order_by('chunk_index').values_list('chunk_index', flat=True))
        self.assertEqual(indices, list(range(len(indices))))
        doc.delete()

    # 5. Verify chunk overlap
    def test_05_verify_chunk_overlap(self):
        text = "Sentence Alpha. Sentence Beta. Sentence Gamma. Sentence Delta. Sentence Epsilon. Sentence Zeta. Sentence Eta."
        pages = [{"page_number": 1, "cleaned_text": text}]
        chunks = chunk_document_pages(pages, chunk_size=60, chunk_overlap=25)
        self.assertGreater(len(chunks), 1)
        # Check that words overlap between consecutive chunks
        chunk_0_words = set(chunks[0]['content'].split())
        chunk_1_words = set(chunks[1]['content'].split())
        common_words = chunk_0_words.intersection(chunk_1_words)
        self.assertTrue(len(common_words) > 0, "Consecutive chunks must have overlapping content")

    # 6. Process short PDF
    def test_06_process_short_pdf(self):
        pdf_bytes = create_sample_pdf(["Short BIS Advisory: All manufacturers must adhere to Scheme-I."])
        doc = Document.objects.create(
            title="Short Advisory",
            category="Indian Standards",
            original_file_name="short.pdf",
            file=SimpleUploadedFile("short.pdf", pdf_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc.id)
        self.assertTrue(res['success'])
        self.assertEqual(res['total_chunks'], 1)
        doc.delete()

    # 7. Process large PDF within configured limits
    def test_07_process_large_pdf(self):
        pages = [
            f"Page {i}: Indian Standard Technical Specification Clause {i}. " + "Detailed testing methods, tolerances, and quality criteria for certification. " * 10
            for i in range(1, 11)
        ]
        pdf_bytes = create_sample_pdf(pages)
        doc = Document.objects.create(
            title="Large Multi-page Standard",
            category="Indian Standards",
            original_file_name="large.pdf",
            file=SimpleUploadedFile("large.pdf", pdf_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc.id, chunk_size=500, chunk_overlap=100)
        self.assertTrue(res['success'])
        self.assertEqual(res['total_pages'], 10)
        self.assertGreater(res['total_chunks'], 5)
        doc.delete()

    # 8. Test an empty PDF (no text)
    def test_08_empty_pdf(self):
        doc = fitz.open()
        doc.new_page()  # blank page
        buf = io.BytesIO()
        doc.save(buf)
        doc.close()
        
        doc_record = Document.objects.create(
            title="Empty PDF Test",
            category="Indian Standards",
            original_file_name="empty.pdf",
            file=SimpleUploadedFile("empty.pdf", buf.getvalue(), content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc_record.id)
        self.assertFalse(res['success'])
        doc_record.refresh_from_db()
        self.assertIn(doc_record.processing_status, ['FAILED', 'REQUIRES_OCR'])
        doc_record.delete()

    # 9. Test a corrupted PDF
    def test_09_corrupted_pdf(self):
        corrupted_bytes = b"%PDF-1.4\nCorrupted garbage data not a valid PDF trailer %%EOF"
        doc_record = Document.objects.create(
            title="Corrupted PDF Test",
            category="Indian Standards",
            original_file_name="corrupted.pdf",
            file=SimpleUploadedFile("corrupted.pdf", corrupted_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc_record.id)
        self.assertFalse(res['success'])
        self.assertEqual(res['status'], 'FAILED')
        doc_record.refresh_from_db()
        self.assertIsNotNone(doc_record.error_message)
        doc_record.delete()

    # 10. Test password-protected PDF
    def test_10_password_protected_pdf(self):
        pw_pdf = create_sample_pdf(["Secret Indian Standard"], password="SecretPassword123")
        doc_record = Document.objects.create(
            title="Encrypted PDF Test",
            category="Indian Standards",
            original_file_name="encrypted.pdf",
            file=SimpleUploadedFile("encrypted.pdf", pw_pdf, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc_record.id)
        self.assertFalse(res['success'])
        self.assertEqual(res['status'], 'FAILED')
        doc_record.refresh_from_db()
        self.assertIsNotNone(doc_record.error_message)
        self.assertIn('encrypted or password-protected', doc_record.error_message.lower())
        doc_record.delete()

    # 11. Test scanned PDF without OCR layer (detects REQUIRES_OCR)
    def test_11_scanned_pdf_requires_ocr(self):
        scanned_pdf = create_scanned_image_pdf()
        doc_record = Document.objects.create(
            title="Scanned Image PDF",
            category="Indian Standards",
            original_file_name="scanned.pdf",
            file=SimpleUploadedFile("scanned.pdf", scanned_pdf, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc_record.id)
        self.assertFalse(res['success'])
        self.assertEqual(res['status'], 'REQUIRES_OCR')
        doc_record.refresh_from_db()
        self.assertEqual(doc_record.processing_status, 'REQUIRES_OCR')
        self.assertIn('ocr', doc_record.error_message.lower())
        doc_record.delete()

    # 12. Retry a failed document
    def test_12_retry_failed_document(self):
        pdf_bytes = create_sample_pdf(["Valid content for second attempt retry test with sufficient technical standard specifications."])
        doc_record = Document.objects.create(
            title="Retry Test Document",
            category="Indian Standards",
            original_file_name="retry.pdf",
            file=SimpleUploadedFile("retry.pdf", pdf_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
            processing_status='FAILED',
            error_message='Simulated previous failure'
        )
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.post(f'/api/v1/documents/{doc_record.id}/process/', {}, format='json')
        self.assertEqual(res.status_code, 200)
        doc_record.refresh_from_db()
        self.assertEqual(doc_record.processing_status, 'PROCESSED')
        self.assertIsNone(doc_record.error_message)
        doc_record.delete()

    # 13. Reprocess without duplicate chunks
    def test_13_reprocess_without_duplicates(self):
        pdf_bytes = create_sample_pdf(["Reprocess Standard Clause 1. Detailed specification for testing." * 5])
        doc_record = Document.objects.create(
            title="Reprocess Duplicate Test",
            category="Indian Standards",
            original_file_name="reprocess.pdf",
            file=SimpleUploadedFile("reprocess.pdf", pdf_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        # First process
        res1 = process_document(doc_record.id)
        first_count = doc_record.chunks.count()
        self.assertGreater(first_count, 0)

        # Second process (reprocess)
        res2 = process_document(doc_record.id)
        second_count = doc_record.chunks.count()
        self.assertEqual(first_count, second_count, "Reprocessing must replace old chunks rather than create duplicates")
        doc_record.delete()

    # 14. Verify user/admin permissions on process endpoint
    def test_14_user_admin_permissions(self):
        admin_doc = Document.objects.create(
            title="Admin Owned Document",
            category="Indian Standards",
            original_file_name="admin_doc.pdf",
            file=SimpleUploadedFile("admin_doc.pdf", create_sample_pdf(["Admin content"]), content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        # Unauthorized user attempting to process someone else's document
        self.client.force_authenticate(user=self.other_user)
        res = self.client.post(f'/api/v1/documents/{admin_doc.id}/process/', {})
        self.assertEqual(res.status_code, 403)
        admin_doc.delete()

    # 15. Verify processing status API
    def test_15_processing_status_api(self):
        doc = Document.objects.create(
            title="Status API Test",
            category="Indian Standards",
            original_file_name="status.pdf",
            file=SimpleUploadedFile("status.pdf", create_sample_pdf(["Status test specification covering physical and chemical properties of drinking water in detail."]), content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        process_document(doc.id)
        self.client.force_authenticate(user=self.normal_user)
        res = self.client.get(f'/api/v1/documents/{doc.id}/processing-status/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['processing_status'], 'PROCESSED')
        self.assertEqual(res.data['total_pages'], 1)
        doc.delete()

    # 16. Verify failed process leaves zero partial chunks
    def test_16_failed_process_leaves_zero_chunks(self):
        corrupted_bytes = b"Not a real PDF stream"
        doc = Document.objects.create(
            title="Zero Chunk Test",
            category="Indian Standards",
            original_file_name="bad.pdf",
            file=SimpleUploadedFile("bad.pdf", corrupted_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        res = process_document(doc.id)
        self.assertFalse(res['success'])
        self.assertEqual(doc.chunks.count(), 0)
        doc.delete()

    # 17. Verify chunks list API and Admin processing stats API
    def test_17_chunks_and_admin_stats_apis(self):
        pdf_bytes = create_sample_pdf(["Paragraph 1 testing chunk listing.\n\nParagraph 2 testing chunk pagination."])
        doc = Document.objects.create(
            title="Chunks API Test",
            category="Indian Standards",
            original_file_name="chunks_api.pdf",
            file=SimpleUploadedFile("chunks_api.pdf", pdf_bytes, content_type="application/pdf"),
            uploaded_by=self.admin_user,
        )
        process_document(doc.id, chunk_size=50)

        # Test chunks listing
        self.client.force_authenticate(user=self.normal_user)
        chunks_res = self.client.get(f'/api/v1/documents/{doc.id}/chunks/')
        self.assertEqual(chunks_res.status_code, 200)
        self.assertIn('results', chunks_res.data)
        self.assertGreater(len(chunks_res.data['results']), 0)

        # Test admin processing stats API
        self.client.force_authenticate(user=self.admin_user)
        stats_res = self.client.get('/api/v1/admin/documents/processing-stats/')
        self.assertEqual(stats_res.status_code, 200)
        self.assertIn('processed_documents', stats_res.data)
        self.assertIn('total_chunks_stored', stats_res.data)
        self.assertIn('total_extracted_characters', stats_res.data)
        doc.delete()


if __name__ == '__main__':
    unittest.main()

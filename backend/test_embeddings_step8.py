"""
Step 8 Verification Test Suite: Text Embeddings and FAISS Vector Database Integration.
"""

import os
import sys
import unittest
import numpy as np

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()

from django.test import TestCase, Client
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import User
from apps.documents.models import Document, DocumentCategory, DocumentChunk
from apps.embeddings.models import DocumentEmbedding
from apps.embeddings.services.vector_store import FAISSVectorStore, get_vector_store
from apps.embeddings.services.embedding_service import compute_content_hash, GeminiEmbeddingService
from apps.embeddings.services.similarity_search import semantic_search


class FAISSVectorStoreTests(TestCase):
    def setUp(self):
        self.store = get_vector_store()
        self.dim = self.store._index.d

    def test_01_vector_store_initialization(self):
        """Verify FAISS vector store initializes with correct type and dimension."""
        stats = self.store.get_stats()
        self.assertIn('ntotal', stats)
        self.assertIn('dimension', stats)
        self.assertEqual(stats['dimension'], self.dim)
        self.assertIn('IndexIDMap2', stats['index_type'])

    def test_02_add_and_search_vectors(self):
        """Verify vector addition, L2 normalization, and inner-product search."""
        np.random.seed(42)
        vecs = np.random.randn(3, self.dim).astype(np.float32)
        ids = np.array([101, 102, 103], dtype=np.int64)

        self.store.add_vectors(ids, vecs)
        self.assertGreaterEqual(self.store.ntotal, 3)

        # Search with the first vector as query; top result should be id 101 with score ~ 1.0
        distances, retrieved_ids = self.store.search(vecs[0], top_k=3)
        self.assertGreater(len(retrieved_ids), 0)
        self.assertEqual(retrieved_ids[0], 101)
        self.assertAlmostEqual(distances[0], 1.0, places=4)

        # Clean up test vectors
        self.store.remove_ids([101, 102, 103])

    def test_03_save_and_reload_persistence(self):
        """Verify index can be saved to disk and reloaded without loss."""
        np.random.seed(99)
        vec = np.random.randn(1, self.dim).astype(np.float32)
        test_id = np.array([99999], dtype=np.int64)

        self.store.add_vectors(test_id, vec)
        self.store.save()

        # Create a fresh store instance from saved disk file
        new_store = FAISSVectorStore()
        distances, retrieved_ids = new_store.search(vec[0], top_k=1)
        self.assertIn(99999, retrieved_ids)

        # Clean up
        self.store.remove_ids([99999])
        self.store.save()


class EmbeddingContentHashTests(TestCase):
    def test_04_content_hash_consistency(self):
        """Verify SHA-256 content hashing produces deterministic hex digests."""
        text = "Bureau of Indian Standards Act 2016"
        hash1 = compute_content_hash(text)
        hash2 = compute_content_hash(text)
        self.assertEqual(hash1, hash2)
        self.assertEqual(len(hash1), 64)

        # Minor modification should result in completely different hash
        hash3 = compute_content_hash(text + " ")
        self.assertNotEqual(hash1, hash3)

    def test_05_empty_text_rejection(self):
        """Verify embedding service rejects empty text input."""
        svc = GeminiEmbeddingService()
        with self.assertRaises(ValueError):
            svc.embed_text("")
        with self.assertRaises(ValueError):
            svc.embed_text("   ")


class EmbeddingsDatabaseModelTests(TestCase):
    def setUp(self):
        self.category, _ = DocumentCategory.objects.get_or_create(
            name='Test Standards Category',
            defaults={'slug': 'test-standards-category'}
        )
        self.doc = Document.objects.create(
            title='IS 1000: Testing Standards',
            original_file_name='test.pdf',
            file_size=1024,
            checksum='a' * 64,
            category='Test Standards Category',
            category_ref=self.category,
            processing_status='PROCESSED',
            indexing_status='PENDING',
        )
        self.chunk = DocumentChunk.objects.create(
            document=self.doc,
            chunk_index=0,
            content='This is a standard requirement for quality assurance and compliance.',
            page_start=1,
            page_end=1,
            character_count=69,
        )

    def test_06_document_embedding_model_creation(self):
        """Verify DocumentEmbedding record creation and foreign key relationship."""
        emb = DocumentEmbedding.objects.create(
            document_chunk=self.chunk,
            embedding_model='gemini-embedding-exp-03-07',
            vector_dimension=3072,
            faiss_vector_id=self.chunk.id,
            content_hash=compute_content_hash(self.chunk.content),
            is_indexed=True,
        )
        self.assertEqual(emb.document_chunk.document.title, 'IS 1000: Testing Standards')
        self.assertTrue(emb.is_indexed)
        self.assertEqual(self.chunk.embedding.faiss_vector_id, self.chunk.id)

    def test_07_document_indexing_fields(self):
        """Verify Document model has new Step 8 indexing fields."""
        self.doc.indexing_status = 'INDEXED'
        self.doc.total_embeddings = 1
        self.doc.save()
        self.doc.refresh_from_db()
        self.assertEqual(self.doc.indexing_status, 'INDEXED')
        self.assertEqual(self.doc.total_embeddings, 1)


class EmbeddingAPITests(TestCase):
    def setUp(self):
        self.client = Client()
        self.admin = User.objects.create_user(
            email='admin_test_unit@bis.gov.in',
            password='TestPassword@123',
            full_name='Test Admin',
            role='ADMIN',
        )
        self.regular_user = User.objects.create_user(
            email='user_test_unit@bis.gov.in',
            password='TestPassword@123',
            full_name='Test Regular User',
            role='CONSUMER',
        )

        self.admin_token = str(RefreshToken.for_user(self.admin).access_token)
        self.user_token = str(RefreshToken.for_user(self.regular_user).access_token)

    def test_08_admin_statistics_authorized(self):
        """Verify admin can access /api/v1/admin/embeddings/statistics/"""
        response = self.client.get(
            '/api/v1/admin/embeddings/statistics/',
            HTTP_AUTHORIZATION=f'Bearer {self.admin_token}'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data.get('success'))
        self.assertIn('statistics', response.data)
        stats = response.data['statistics']
        self.assertIn('faiss', stats)
        self.assertIn('total_chunks', stats)

    def test_09_admin_statistics_forbidden_for_regular_user(self):
        """Verify non-admin users receive 403 on admin statistics endpoint."""
        response = self.client.get(
            '/api/v1/admin/embeddings/statistics/',
            HTTP_AUTHORIZATION=f'Bearer {self.user_token}'
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_10_semantic_search_validation(self):
        """Verify /api/v1/search/semantic/ rejects empty or invalid query."""
        response = self.client.post(
            '/api/v1/search/semantic/',
            {'query': '', 'top_k': 5},
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {self.user_token}'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data.get('success'))


if __name__ == '__main__':
    unittest.main()

"""
Step 9 Verification Test Suite: Gemini-Powered RAG Chatbot Integration.
"""

import os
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
from apps.chat.models import Conversation, ChatMessage, Feedback
from apps.chat.services.rag_service import (
    execute_rag,
    detect_language,
    contextualize_query,
    parse_response_sections,
)


class ChatModelAndServiceUnitTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='citizen@bis.gov.in',
            password='Password@123',
            full_name='Citizen User',
            role='CONSUMER',
        )

    def test_01_language_detection(self):
        """Verify automatic detection of Hindi (Devanagari) vs English."""
        self.assertEqual(detect_language("Namaste! What is BIS?"), 'en')
        self.assertEqual(detect_language("नमस्ते, बीआईएस क्या है?"), 'hi')
        self.assertEqual(detect_language("ISI mark ke liye kaise apply kare?", default='en'), 'en')

    def test_02_followup_contextualization(self):
        """Verify follow-up short questions are contextualized with previous turns."""
        conv = Conversation.objects.create(user=self.user, title='BIS Certification')
        msg1 = ChatMessage.objects.create(
            conversation=conv, role='user', content='What is BIS ISI certification process?'
        )
        msg2 = ChatMessage.objects.create(
            conversation=conv, role='assistant', content='BIS certification assesses product conformity.'
        )

        history = [msg1, msg2]
        enriched = contextualize_query("What documents are required?", history)
        self.assertIn("BIS ISI certification process", enriched)
        self.assertIn("What documents are required?", enriched)

    def test_03_parse_response_sections(self):
        """Verify parsing of summary and bullet key points."""
        text = """BIS certification is a statutory conformity assessment process.

Key Points:
• Ensures product safety and quality
• Strengthens consumer trust in market
• Required for mandatory ISI products
"""
        parsed = parse_response_sections(text)
        self.assertIn("statutory conformity assessment", parsed['summary'])
        self.assertEqual(len(parsed['key_points']), 3)
        self.assertIn("Ensures product safety", parsed['key_points'][0])

    def test_04_conversation_and_message_models(self):
        """Verify Conversation and ChatMessage model relationships."""
        conv = Conversation.objects.create(user=self.user, title='Test Session', language='en')
        msg = ChatMessage.objects.create(
            conversation=conv,
            role='assistant',
            content='Test response text',
            summary='Test summary',
            key_points=['Point 1', 'Point 2'],
            sources=[{'citation_id': 1, 'document_title': 'IS 1000'}],
            response_status='SUCCESS',
            latency_ms=120,
        )
        self.assertEqual(conv.messages.count(), 1)
        self.assertEqual(msg.sources[0]['document_title'], 'IS 1000')


class ChatAPITests(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            email='rag_user@bis.gov.in',
            password='TestPassword@123',
            full_name='RAG User',
            role='CONSUMER',
        )
        self.admin = User.objects.create_user(
            email='rag_admin@bis.gov.in',
            password='TestPassword@123',
            full_name='RAG Admin',
            role='ADMIN',
        )
        self.token = str(RefreshToken.for_user(self.user).access_token)
        self.admin_token = str(RefreshToken.for_user(self.admin).access_token)

    def test_05_create_and_list_conversations(self):
        """Verify POST and GET /api/v1/chat/conversations/"""
        # Create
        res = self.client.post(
            '/api/v1/chat/conversations/',
            {'title': 'Gold Hallmarking Query', 'language': 'en'},
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {self.token}'
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        conv_id = res.data['conversation']['id']

        # List
        res_list = self.client.get(
            '/api/v1/chat/conversations/',
            HTTP_AUTHORIZATION=f'Bearer {self.token}'
        )
        self.assertEqual(res_list.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(res_list.data['count'], 1)

    def test_06_rename_and_delete_conversation(self):
        """Verify PATCH and DELETE /api/v1/chat/conversations/<id>/"""
        conv = Conversation.objects.create(user=self.user, title='Original Title')
        
        # Rename
        res_patch = self.client.patch(
            f'/api/v1/chat/conversations/{conv.id}/',
            {'title': 'Updated Title'},
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {self.token}'
        )
        self.assertEqual(res_patch.status_code, status.HTTP_200_OK)
        conv.refresh_from_db()
        self.assertEqual(conv.title, 'Updated Title')

        # Delete
        res_del = self.client.delete(
            f'/api/v1/chat/conversations/{conv.id}/',
            HTTP_AUTHORIZATION=f'Bearer {self.token}'
        )
        self.assertEqual(res_del.status_code, status.HTTP_200_OK)
        self.assertFalse(Conversation.objects.filter(id=conv.id).exists())

    def test_07_feedback_api(self):
        """Verify POST /api/v1/chat/messages/<id>/feedback/"""
        conv = Conversation.objects.create(user=self.user, title='Feedback Test')
        msg = ChatMessage.objects.create(
            conversation=conv, role='assistant', content='Answer to be rated'
        )

        res = self.client.post(
            f'/api/v1/chat/messages/{msg.id}/feedback/',
            {'rating': 'LIKE', 'comment': 'Very clear answer'},
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {self.token}'
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(Feedback.objects.filter(message=msg, rating='LIKE').exists())

    def test_08_admin_analytics_endpoint(self):
        """Verify admin can access /api/v1/chat/analytics/ and regular user is forbidden."""
        # Admin access
        res_admin = self.client.get(
            '/api/v1/chat/analytics/',
            HTTP_AUTHORIZATION=f'Bearer {self.admin_token}'
        )
        self.assertEqual(res_admin.status_code, status.HTTP_200_OK)
        self.assertIn('analytics', res_admin.data)
        self.assertIn('total_conversations', res_admin.data['analytics'])

        # User forbidden
        res_user = self.client.get(
            '/api/v1/chat/analytics/',
            HTTP_AUTHORIZATION=f'Bearer {self.token}'
        )
        self.assertEqual(res_user.status_code, status.HTTP_403_FORBIDDEN)

    def test_09_ask_question_validation(self):
        """Verify /api/v1/chat/ask/ validates empty question."""
        res = self.client.post(
            '/api/v1/chat/ask/',
            {'question': ''},
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {self.token}'
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


if __name__ == '__main__':
    unittest.main()

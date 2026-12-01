"""
Comprehensive Step 10 Unit & Integration Tests.
Covers:
1. Industry preferences (GET, POST, invalid)
2. Recommendations (actual DB records, fallback, why explanation)
3. Saved Answers / Bookmarks (create, list, search, remove, security isolation)
4. Application Guide (services list, service detail 7 steps, progress tracking)
5. Conversation Export (TXT and PDF format, authentication isolation)
6. Follow-up suggestions service
7. AI Quality Monitoring (evaluation, summary stats, flagged list)
8. Security / Unauthorized access checks
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.test import TestCase
import unittest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from apps.standards.models import IndianStandard
from apps.services.models import BISService
from apps.chat.models import Conversation, ChatMessage
from apps.assistant.models import (
    UserIndustryPreference, SavedAnswer,
    ApplicationGuideProgress, AIResponseQuality,
)
from apps.assistant.services.recommendations import get_recommendations
from apps.assistant.services.quality_service import evaluate_message_quality, run_quality_evaluation_for_message
from apps.assistant.services.export_service import export_conversation_txt, export_conversation_pdf

User = get_user_model()


class Step10TestSuite(TestCase):
    def setUp(self):
        # Create standard test users
        self.user1 = User.objects.create_user(
            email='testuser1@bis.gov.in',
            password='Password123!',
            full_name='Test User 1',
            role='USER'
        )
        self.user2 = User.objects.create_user(
            email='testuser2@bis.gov.in',
            password='Password123!',
            full_name='Test User 2',
            role='USER'
        )
        self.admin_user = User.objects.create_user(
            email='adminuser@bis.gov.in',
            password='Password123!',
            full_name='Admin User',
            role='ADMIN'
        )

        # Clients
        self.client1 = APIClient()
        self.client1.force_authenticate(user=self.user1)

        self.client2 = APIClient()
        self.client2.force_authenticate(user=self.user2)

        self.admin_client = APIClient()
        self.admin_client.force_authenticate(user=self.admin_user)

        self.anon_client = APIClient()

        # Seed test standard and service
        self.standard = IndianStandard.objects.create(
            is_number='IS 10500:2012',
            title='Drinking Water Specification',
            category='Food and Agriculture',
            status='active',
            description='Standard for drinking water quality requirements.'
        )
        self.service = BISService.objects.create(
            name='Product Certification Scheme (ISI Mark)',
            slug='product-certification-scheme-isi-mark-test',
            category='Conformity Assessment',
            short_description='Scheme I product certification allowing manufacturers to use ISI mark.'
        )

        # Seed conversation and messages for user1
        self.conv1 = Conversation.objects.create(
            user=self.user1,
            title='Test Conversation',
            language='en'
        )
        self.user_msg = ChatMessage.objects.create(
            conversation=self.conv1,
            role='user',
            content='What is IS 10500?',
            response_status='SUCCESS'
        )
        self.ai_msg = ChatMessage.objects.create(
            conversation=self.conv1,
            role='assistant',
            content='IS 10500:2012 is the Indian Standard for Drinking Water specification.',
            summary='IS 10500 regulates drinking water quality.',
            key_points=['Safe limits for toxic substances', 'Bacteriological parameters'],
            sources=[{
                'document_id': 9999,
                'document_title': 'IS 10500 Guidelines',
                'file_name': 'is_10500.pdf',
                'page_start': 1,
                'page_end': 3
            }],
            response_status='SUCCESS',
            latency_ms=120
        )

    # ── 1. Industry Preference Tests ──────────────────────────────────────────
    def test_get_preference_initially_none(self):
        res = self.client1.get('/api/v1/assistant/preferences/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIsNone(res.data['preference'])
        self.assertTrue(len(res.data['industry_choices']) >= 8)

    def test_save_and_update_preference(self):
        # Save
        res = self.client1.post('/api/v1/assistant/preferences/', {'industry': 'electronics'}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['preference']['industry'], 'electronics')

        # Update
        res2 = self.client1.post('/api/v1/assistant/preferences/', {'industry': 'food'}, format='json')
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertEqual(res2.data['preference']['industry'], 'food')

        # Check DB
        pref = UserIndustryPreference.objects.get(user=self.user1)
        self.assertEqual(pref.industry, 'food')

    def test_invalid_industry_preference_rejected(self):
        res = self.client1.post('/api/v1/assistant/preferences/', {'industry': 'non_existent_industry'}, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    # ── 2. Personalized Recommendations Tests ─────────────────────────────────
    def test_recommendations_with_preferences(self):
        self.client1.post('/api/v1/assistant/preferences/', {'industry': 'food'}, format='json')
        res = self.client1.get('/api/v1/assistant/recommendations/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['industry'], 'food')
        self.assertIn('standards', res.data)
        self.assertIn('services', res.data)

    def test_recommendations_service_unit(self):
        data = get_recommendations('food')
        self.assertEqual(data['industry'], 'food')
        self.assertIsInstance(data['standards'], list)
        self.assertIsInstance(data['services'], list)
        # Should include IS 10500 which is drinking water/food
        titles = [s['is_number'] for s in data['standards']]
        self.assertIn('IS 10500:2012', titles)

    # ── 3. Saved Answers / Bookmarks Tests ────────────────────────────────────
    def test_bookmark_ai_answer(self):
        res = self.client1.post('/api/v1/assistant/saved-answers/', {
            'message_id': self.ai_msg.id,
            'note': 'Important reference on drinking water'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data['created'])
        self.assertEqual(res.data['saved_answer']['note'], 'Important reference on drinking water')

    def test_list_and_search_saved_answers(self):
        # Create bookmark
        SavedAnswer.objects.create(user=self.user1, message=self.ai_msg, note='Safe drinking limits')

        # List
        res = self.client1.get('/api/v1/assistant/saved-answers/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['count'], 1)

        # Search matching
        res_match = self.client1.get('/api/v1/assistant/saved-answers/?q=drinking')
        self.assertEqual(res_match.data['count'], 1)

        # Search non-matching
        res_nomatch = self.client1.get('/api/v1/assistant/saved-answers/?q=automobile')
        self.assertEqual(res_nomatch.data['count'], 0)

    def test_remove_bookmark(self):
        saved = SavedAnswer.objects.create(user=self.user1, message=self.ai_msg)
        res = self.client1.delete(f'/api/v1/assistant/saved-answers/{saved.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(SavedAnswer.objects.filter(pk=saved.id).count(), 0)

    def test_remove_bookmark_by_message_id(self):
        SavedAnswer.objects.create(user=self.user1, message=self.ai_msg)
        res = self.client1.delete(f'/api/v1/assistant/saved-answers/by-message/{self.ai_msg.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(SavedAnswer.objects.filter(message=self.ai_msg).count(), 0)

    def test_user_cannot_access_other_users_bookmarks(self):
        saved = SavedAnswer.objects.create(user=self.user1, message=self.ai_msg)
        # User 2 tries to delete user 1's bookmark
        res = self.client2.delete(f'/api/v1/assistant/saved-answers/{saved.id}/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)
        # Verify still exists in DB
        self.assertTrue(SavedAnswer.objects.filter(pk=saved.id).exists())

    # ── 4. BIS Application Guide Tests ────────────────────────────────────────
    def test_guide_services_list(self):
        res = self.client1.get('/api/v1/assistant/guide/services/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(len(res.data['services']) >= 1)

    def test_guide_service_detail_7_steps(self):
        res = self.client1.get(f'/api/v1/assistant/guide/services/{self.service.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        steps = res.data['guide_steps']
        self.assertEqual(len(steps), 7)
        self.assertEqual(steps[0]['step'], 1)
        self.assertEqual(steps[6]['step'], 7)
        self.assertIn('official_link', steps[6])

    def test_guide_progress_save(self):
        res = self.client1.post(f'/api/v1/assistant/guide/services/{self.service.id}/progress/', {
            'current_step': 3,
            'completed_steps': [1, 2]
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        progress = ApplicationGuideProgress.objects.get(user=self.user1, service=self.service)
        self.assertEqual(progress.current_step, 3)
        self.assertEqual(progress.completed_steps, [1, 2])

    # ── 5. Conversation Export Tests ──────────────────────────────────────────
    def test_export_txt(self):
        res = self.client1.get(f'/api/v1/assistant/conversations/{self.conv1.id}/export/?export_format=txt')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('text/plain', res['Content-Type'])
        content = res.content.decode('utf-8')
        self.assertIn('BIS Intelligent Assistant', content)
        self.assertIn('What is IS 10500?', content)
        self.assertIn('IS 10500:2012', content)

    def test_export_pdf(self):
        res = self.client1.get(f'/api/v1/assistant/conversations/{self.conv1.id}/export/?export_format=pdf')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(len(res.content) > 100)

    def test_export_service_functions(self):
        txt_bytes = export_conversation_txt(self.conv1, [self.user_msg, self.ai_msg])
        self.assertIsInstance(txt_bytes, bytes)
        self.assertIn(b'BIS Intelligent Assistant', txt_bytes)

        pdf_bytes = export_conversation_pdf(self.conv1, [self.user_msg, self.ai_msg])
        self.assertIsInstance(pdf_bytes, bytes)
        self.assertTrue(len(pdf_bytes) > 0)

    def test_user_cannot_export_other_users_conversation(self):
        res = self.client2.get(f'/api/v1/assistant/conversations/{self.conv1.id}/export/?format=txt')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    # ── 6. AI Quality Monitoring Tests ────────────────────────────────────────
    def test_evaluate_message_quality_logic(self):
        q = evaluate_message_quality(self.ai_msg)
        self.assertTrue(q['has_sources'])
        self.assertEqual(q['source_count'], 1)
        self.assertTrue(q['has_key_points'])
        self.assertEqual(q['response_status'], 'SUCCESS')

    def test_admin_quality_monitoring_api(self):
        res = self.admin_client.get('/api/v1/assistant/quality/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('summary', res.data)
        self.assertIn('total_responses', res.data['summary'])
        self.assertIn('top_topics', res.data)

    def test_admin_flagged_responses_api(self):
        # Create a flagged quality record
        run_quality_evaluation_for_message(self.ai_msg.id)
        res = self.admin_client.get('/api/v1/assistant/quality/flagged/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('records', res.data)

    def test_non_admin_cannot_access_quality_monitoring(self):
        res = self.client1.get('/api/v1/assistant/quality/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        res2 = self.client1.get('/api/v1/assistant/quality/flagged/')
        self.assertEqual(res2.status_code, status.HTTP_403_FORBIDDEN)

    # ── 7. Unauthorized / Security Tests ──────────────────────────────────────
    def test_unauthenticated_requests_rejected(self):
        endpoints = [
            ('/api/v1/assistant/preferences/', 'get'),
            ('/api/v1/assistant/recommendations/', 'get'),
            ('/api/v1/assistant/saved-answers/', 'get'),
            ('/api/v1/assistant/guide/services/', 'get'),
            ('/api/v1/assistant/quality/', 'get'),
        ]
        for url, method in endpoints:
            with self.subTest(url=url):
                res = getattr(self.anon_client, method)(url)
                self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


if __name__ == '__main__':
    unittest.main()

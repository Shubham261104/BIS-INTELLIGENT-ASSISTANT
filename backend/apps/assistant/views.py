"""
Step 10 — Advanced Assistant API Views.
Covers: industry preferences, recommendations, saved answers, follow-ups,
conversation export, BIS application guide, AI quality monitoring.
"""
import logging
from django.http import HttpResponse
from django.db.models import Count, Avg, Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from apps.assistant.models import (
    UserIndustryPreference, SavedAnswer,
    ApplicationGuideProgress, AIResponseQuality,
    INDUSTRY_CHOICES,
)
from apps.assistant.serializers import (
    IndustryPreferenceSerializer,
    IndustryPreferenceUpdateSerializer,
    SavedAnswerBriefSerializer,
    SavedAnswerCreateSerializer,
    ApplicationGuideProgressSerializer,
    ApplicationGuideProgressUpdateSerializer,
    AIResponseQualitySerializer,
)
from apps.assistant.services.recommendations import get_recommendations
from apps.assistant.services.followups import generate_followups
from apps.assistant.services.export_service import export_conversation_txt, export_conversation_pdf
from apps.assistant.services.quality_service import run_bulk_quality_evaluation
from apps.chat.models import Conversation, ChatMessage

logger = logging.getLogger(__name__)


def _is_admin(user):
    return getattr(user, 'role', '') == 'ADMIN' or getattr(user, 'is_staff', False) or getattr(user, 'is_superuser', False)


# ─── Industry Preference ──────────────────────────────────────────────────────

class IndustryPreferenceView(APIView):
    """
    GET  /api/v1/assistant/preferences/   → get current preference
    POST /api/v1/assistant/preferences/   → set/update preference
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        pref = UserIndustryPreference.objects.filter(user=request.user).first()
        if not pref:
            return Response({
                'success': True,
                'preference': None,
                'industry_choices': [{'value': k, 'label': v} for k, v in INDUSTRY_CHOICES],
            })
        return Response({
            'success': True,
            'preference': IndustryPreferenceSerializer(pref).data,
            'industry_choices': [{'value': k, 'label': v} for k, v in INDUSTRY_CHOICES],
        })

    def post(self, request):
        ser = IndustryPreferenceUpdateSerializer(data=request.data)
        if not ser.is_valid():
            return Response({'success': False, 'errors': ser.errors}, status=status.HTTP_400_BAD_REQUEST)

        pref, _ = UserIndustryPreference.objects.update_or_create(
            user=request.user,
            defaults={'industry': ser.validated_data['industry']}
        )
        return Response({
            'success': True,
            'preference': IndustryPreferenceSerializer(pref).data,
            'message': 'Industry preference saved successfully.'
        })


# ─── Recommendations ──────────────────────────────────────────────────────────

class RecommendationsView(APIView):
    """
    GET /api/v1/assistant/recommendations/
    Returns actual DB standards and services for the user's chosen industry.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        pref = UserIndustryPreference.objects.filter(user=request.user).first()
        industry = pref.industry if pref else 'other'

        # Allow query param override
        industry = request.query_params.get('industry', industry)
        valid_industries = [k for k, _ in INDUSTRY_CHOICES]
        if industry not in valid_industries:
            industry = 'other'

        data = get_recommendations(industry)
        return Response({'success': True, **data})


# ─── Saved Answers (Bookmarks) ───────────────────────────────────────────────

class SavedAnswerListView(APIView):
    """
    GET  /api/v1/assistant/saved-answers/           → list user's bookmarks
    POST /api/v1/assistant/saved-answers/           → bookmark a message
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        qs = SavedAnswer.objects.filter(user=request.user).select_related(
            'message', 'message__conversation'
        )
        if q:
            qs = qs.filter(
                Q(message__content__icontains=q) |
                Q(message__summary__icontains=q) |
                Q(note__icontains=q)
            )
        qs = qs.order_by('-created_at')
        serializer = SavedAnswerBriefSerializer(qs, many=True)
        return Response({'success': True, 'count': qs.count(), 'saved_answers': serializer.data})

    def post(self, request):
        ser = SavedAnswerCreateSerializer(data=request.data)
        if not ser.is_valid():
            return Response({'success': False, 'errors': ser.errors}, status=status.HTTP_400_BAD_REQUEST)

        message_id = ser.validated_data['message_id']
        note = ser.validated_data.get('note', '')

        # Verify message belongs to user
        try:
            msg = ChatMessage.objects.get(pk=message_id, role='assistant', conversation__user=request.user)
        except ChatMessage.DoesNotExist:
            return Response({'success': False, 'message': 'Message not found.'}, status=status.HTTP_404_NOT_FOUND)

        saved, created = SavedAnswer.objects.get_or_create(
            user=request.user,
            message=msg,
            defaults={'note': note}
        )
        if not created and note:
            saved.note = note
            saved.save(update_fields=['note'])

        return Response({
            'success': True,
            'created': created,
            'saved_answer': SavedAnswerBriefSerializer(saved).data,
            'message': 'Answer bookmarked successfully.' if created else 'Bookmark updated.'
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class SavedAnswerDetailView(APIView):
    """
    GET    /api/v1/assistant/saved-answers/<id>/  → get single bookmark
    DELETE /api/v1/assistant/saved-answers/<id>/  → remove bookmark
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            saved = SavedAnswer.objects.select_related(
                'message', 'message__conversation'
            ).get(pk=pk, user=request.user)
        except SavedAnswer.DoesNotExist:
            return Response({'success': False, 'message': 'Saved answer not found.'}, status=status.HTTP_404_NOT_FOUND)

        return Response({'success': True, 'saved_answer': SavedAnswerBriefSerializer(saved).data})

    def delete(self, request, pk):
        try:
            saved = SavedAnswer.objects.get(pk=pk, user=request.user)
        except SavedAnswer.DoesNotExist:
            return Response({'success': False, 'message': 'Saved answer not found.'}, status=status.HTTP_404_NOT_FOUND)

        saved.delete()
        return Response({'success': True, 'message': 'Bookmark removed.'})


class SavedAnswerByMessageView(APIView):
    """
    DELETE /api/v1/assistant/saved-answers/by-message/<message_id>/
    Quick unbookmark by original message ID.
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request, message_id):
        deleted, _ = SavedAnswer.objects.filter(user=request.user, message_id=message_id).delete()
        if deleted:
            return Response({'success': True, 'message': 'Bookmark removed.'})
        return Response({'success': False, 'message': 'No bookmark found for this message.'}, status=status.HTTP_404_NOT_FOUND)


# ─── Follow-Up Suggestions ────────────────────────────────────────────────────

class FollowUpSuggestionsView(APIView):
    """
    POST /api/v1/assistant/follow-ups/
    Body: { message_id: int }   OR   { question: str, answer: str }
    Returns 2-4 suggested follow-up questions.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        message_id = request.data.get('message_id')
        question_text = request.data.get('question', '')
        answer_text = request.data.get('answer', '')

        if message_id:
            try:
                msg = ChatMessage.objects.get(pk=message_id, role='assistant', conversation__user=request.user)
                # Find the preceding user message
                user_msg = ChatMessage.objects.filter(
                    conversation=msg.conversation,
                    role='user',
                    created_at__lt=msg.created_at
                ).order_by('-created_at').first()
                question_text = user_msg.content if user_msg else ''
                answer_text = msg.content
            except ChatMessage.DoesNotExist:
                return Response({'success': False, 'message': 'Message not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not question_text or not answer_text:
            return Response({'success': False, 'message': 'question and answer are required.'}, status=status.HTTP_400_BAD_REQUEST)

        followups = generate_followups(question_text, answer_text, count=3)
        return Response({'success': True, 'followups': followups})


# ─── Conversation Export ──────────────────────────────────────────────────────

class ConversationExportView(APIView):
    """
    GET /api/v1/assistant/conversations/<id>/export/?export_format=pdf|txt
    Downloads conversation as PDF or plain text.
    Only accessible by the conversation owner.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            conversation = Conversation.objects.get(pk=pk, user=request.user)
        except Conversation.DoesNotExist:
            return Response({'success': False, 'message': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        messages = list(conversation.messages.order_by('created_at'))
        export_format = (request.query_params.get('export_format') or request.query_params.get('type') or 'txt').lower()

        safe_title = conversation.title[:30].replace(' ', '_').replace('/', '-')

        if export_format == 'pdf':
            content = export_conversation_pdf(conversation, messages)
            # If reportlab is missing, export_conversation_pdf returns text bytes
            content_type = 'application/pdf' if content[:4] == b'%PDF' else 'text/plain; charset=utf-8'
            ext = 'pdf' if content_type == 'application/pdf' else 'txt'
            response = HttpResponse(content, content_type=content_type)
            response['Content-Disposition'] = f'attachment; filename="BIS_Chat_{safe_title}.{ext}"'
        else:
            content = export_conversation_txt(conversation, messages)
            response = HttpResponse(content, content_type='text/plain; charset=utf-8')
            response['Content-Disposition'] = f'attachment; filename="BIS_Chat_{safe_title}.txt"'

        return response


# ─── BIS Application Guide ────────────────────────────────────────────────────

class ApplicationGuideServiceListView(APIView):
    """
    GET /api/v1/assistant/guide/services/
    Returns available BIS services for the guide selection step.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from apps.services.models import BISService
        services = [
            {
                'id': s.id,
                'name': s.name,
                'category': s.category,
                'description': s.short_description or s.detailed_description or '',
            }
            for s in BISService.objects.order_by('category', 'name')
        ]
        return Response({'success': True, 'services': services})


class ApplicationGuideDetailView(APIView):
    """
    GET /api/v1/assistant/guide/services/<service_id>/
    Returns detailed guidance steps for a specific BIS service.
    Uses real service data from DB; never fabricates requirements.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, service_id):
        from apps.services.models import BISService
        from apps.documents.models import Document

        try:
            service = BISService.objects.get(pk=service_id)
        except BISService.DoesNotExist:
            return Response({'success': False, 'message': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Find related documents (if any match service name keywords)
        keywords = service.name.split()[:3]
        related_docs = []
        if keywords:
            q = Q()
            for kw in keywords:
                if len(kw) > 3:
                    q |= Q(title__icontains=kw)
            docs = Document.objects.filter(q, processing_status='completed')[:3]
            for d in docs:
                related_docs.append({
                    'id': d.id,
                    'title': d.title,
                    'original_file_name': d.original_file_name,
                })

        # Build guidance steps from actual service data
        guide_steps = [
            {
                'step': 1,
                'title': 'Select Service',
                'description': f"You have selected: {service.name}",
                'content': getattr(service, 'short_description', '') or getattr(service, 'detailed_description', '') or 'Please refer to the official BIS documentation for this service.',
                'is_complete': False,
            },
            {
                'step': 2,
                'title': 'Understand Eligibility',
                'description': 'Review eligibility requirements for this BIS service.',
                'content': (
                    getattr(service, 'eligibility_criteria', None) or
                    'Eligibility information is available in the official BIS guidelines. '
                    'Refer to the BIS website (www.bis.gov.in) for the latest eligibility criteria.'
                ),
                'is_complete': False,
            },
            {
                'step': 3,
                'title': 'Required Documents',
                'description': 'Documents typically required for this service.',
                'content': (
                    getattr(service, 'required_documents', None) or
                    'Required documents vary by service. Common documents include: application form, '
                    'business registration proof, test reports, product specifications, and factory inspection records. '
                    'Refer to the official BIS guidelines for the exact document list.'
                ),
                'is_complete': False,
            },
            {
                'step': 4,
                'title': 'Application Process',
                'description': 'Step-by-step application procedure.',
                'content': (
                    getattr(service, 'application_process', None) or
                    'The application process typically involves: (1) Submitting an online application on the BIS portal, '
                    '(2) Document verification by BIS officers, '
                    '(3) Product testing at BIS-recognized laboratories, '
                    '(4) Factory inspection (if applicable), '
                    '(5) Grant of licence/certificate upon successful evaluation.'
                ),
                'is_complete': False,
            },
            {
                'step': 5,
                'title': 'Testing & Inspection',
                'description': 'Testing or inspection requirements where applicable.',
                'content': (
                    'Product samples may be required for testing at BIS-recognized or accredited laboratories. '
                    'Factory inspections may be conducted by BIS officers. '
                    'Refer to the specific scheme guidelines for detailed testing protocols.'
                ),
                'is_complete': False,
            },
            {
                'step': 6,
                'title': 'Fees & Timelines',
                'description': 'Information about fees and processing timelines.',
                'content': (
                    'Fee information is published on the official BIS website and is subject to change. '
                    'Do not rely on third-party sources for fee details. '
                    'Visit www.bis.gov.in or contact BIS regional offices for current fee schedules and processing times.'
                ),
                'is_complete': False,
            },
            {
                'step': 7,
                'title': 'Official BIS Resource',
                'description': 'Official submission and reference links.',
                'content': (
                    'Submit your application through the official BIS portal: https://www.bis.gov.in\n'
                    'For queries: helpdesk@bis.gov.in | 1800-11-4040 (Toll Free)\n\n'
                    'IMPORTANT: This is an informational guide only. '
                    'This tool does not submit applications or guarantee approvals. '
                    'Always verify requirements with official BIS sources before proceeding.'
                ),
                'is_complete': False,
                'official_link': 'https://www.bis.gov.in',
            },
        ]

        # Fetch existing progress for this user and service
        progress = ApplicationGuideProgress.objects.filter(
            user=request.user, service=service
        ).first()

        if progress:
            completed = set(progress.completed_steps)
            for step in guide_steps:
                step['is_complete'] = step['step'] in completed
            current_step = progress.current_step
        else:
            current_step = 1

        return Response({
            'success': True,
            'service': {
                'id': service.id,
                'name': service.name,
                'category': service.category,
                'description': getattr(service, 'short_description', '') or getattr(service, 'detailed_description', ''),
            },
            'guide_steps': guide_steps,
            'current_step': current_step,
            'related_documents': related_docs,
        })


class ApplicationGuideProgressView(APIView):
    """
    POST /api/v1/assistant/guide/services/<service_id>/progress/
    Save or update user's progress through the guide.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, service_id):
        from apps.services.models import BISService

        try:
            service = BISService.objects.get(pk=service_id)
        except BISService.DoesNotExist:
            return Response({'success': False, 'message': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)

        ser = ApplicationGuideProgressUpdateSerializer(data=request.data)
        if not ser.is_valid():
            return Response({'success': False, 'errors': ser.errors}, status=status.HTTP_400_BAD_REQUEST)

        progress, _ = ApplicationGuideProgress.objects.update_or_create(
            user=request.user,
            service=service,
            defaults={
                'current_step': ser.validated_data['current_step'],
                'completed_steps': ser.validated_data.get('completed_steps', []),
            }
        )

        return Response({
            'success': True,
            'progress': ApplicationGuideProgressSerializer(progress).data,
            'message': 'Progress saved.'
        })


# ─── AI Quality Monitoring (Admin Only) ───────────────────────────────────────

class QualityMonitoringView(APIView):
    """
    GET /api/v1/assistant/quality/
    Admin-only: AI response quality summary statistics.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not _is_admin(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        # Trigger evaluation for new messages
        try:
            new_evaluated = run_bulk_quality_evaluation(limit=100)
        except Exception as exc:
            logger.warning("Bulk quality eval error: %s", exc)
            new_evaluated = 0

        from apps.chat.models import ChatMessage
        total_responses = ChatMessage.objects.filter(role='assistant').count()
        total_evaluated = AIResponseQuality.objects.count()

        # Quality breakdown
        passed = AIResponseQuality.objects.filter(quality_status='pass').count()
        flagged = AIResponseQuality.objects.filter(quality_status='flagged').count()
        no_context = AIResponseQuality.objects.filter(quality_status='no_context').count()
        failed_q = AIResponseQuality.objects.filter(quality_status='failed').count()

        with_valid_cites = AIResponseQuality.objects.filter(all_sources_valid=True).count()
        without_cites = AIResponseQuality.objects.filter(has_sources=False).count()

        avg_latency = ChatMessage.objects.filter(role='assistant').aggregate(
            avg=Avg('latency_ms')
        )['avg'] or 0

        # Feedback
        from apps.chat.models import Feedback
        likes = Feedback.objects.filter(rating='LIKE').count()
        dislikes = Feedback.objects.filter(rating='DISLIKE').count()
        total_fb = likes + dislikes
        neg_pct = round((dislikes / total_fb * 100), 1) if total_fb > 0 else 0.0

        # Most frequent unanswered questions (questions where response was NO_CONTEXT)
        unanswered_qs = list(
            ChatMessage.objects.filter(role='assistant', response_status='NO_CONTEXT')
            .values_list('conversation__messages__content', flat=True)[:10]
        )
        # Frequently searched topics (most common words in user queries)
        from apps.chat.models import ChatMessage as CM
        recent_user_msgs = CM.objects.filter(role='user').order_by('-created_at').values_list('content', flat=True)[:200]

        import re
        from collections import Counter
        stopwords = {'what', 'is', 'the', 'how', 'can', 'i', 'a', 'an', 'of', 'for', 'in', 'to', 'and', 'or', 'do', 'are', 'my', 'me', 'it'}
        word_freq: Counter = Counter()
        for content in recent_user_msgs:
            words = re.findall(r'\b[a-zA-Z]{4,}\b', content.lower())
            for w in words:
                if w not in stopwords:
                    word_freq[w] += 1
        top_topics = [{'topic': w, 'count': c} for w, c in word_freq.most_common(10)]

        return Response({
            'success': True,
            'newly_evaluated': new_evaluated,
            'summary': {
                'total_responses': total_responses,
                'total_evaluated': total_evaluated,
                'passed': passed,
                'flagged': flagged,
                'no_context': no_context,
                'failed': failed_q,
                'with_valid_citations': with_valid_cites,
                'without_citations': without_cites,
                'average_latency_ms': round(avg_latency, 1),
                'negative_feedback_pct': neg_pct,
                'feedback': {'likes': likes, 'dislikes': dislikes},
            },
            'top_topics': top_topics,
        })


class FlaggedResponsesView(APIView):
    """
    GET /api/v1/assistant/quality/flagged/
    Admin-only: Table of flagged AI responses for review.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not _is_admin(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        status_filter = request.query_params.get('status', '')
        qs = AIResponseQuality.objects.select_related('message', 'message__conversation').order_by('-evaluated_at')

        if status_filter in ['flagged', 'no_context', 'failed', 'pass']:
            qs = qs.filter(quality_status=status_filter)
        else:
            qs = qs.filter(quality_status__in=['flagged', 'no_context', 'failed'])

        qs = qs[:50]
        serializer = AIResponseQualitySerializer(qs, many=True)
        return Response({'success': True, 'count': len(serializer.data), 'records': serializer.data})

import logging
from django.db.models import Count, Avg, Q
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from apps.chat.models import Conversation, ChatMessage, Feedback
from apps.chat.serializers import (
    ConversationListSerializer,
    ConversationDetailSerializer,
    AskQuestionRequestSerializer,
    FeedbackRequestSerializer,
    ConversationTitleUpdateSerializer,
    ChatMessageSerializer,
)
from apps.chat.services.rag_service import execute_rag

logger = logging.getLogger(__name__)


def is_admin_user(user):
    return getattr(user, 'role', '') == 'ADMIN' or getattr(user, 'is_staff', False) or getattr(user, 'is_superuser', False)


class AskQuestionView(APIView):
    """
    POST /api/v1/chat/ask/
    Submit a user question to the RAG pipeline.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = AskQuestionRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        question = serializer.validated_data['question']
        conversation_id = serializer.validated_data.get('conversation_id')
        language = serializer.validated_data.get('language', 'en')

        try:
            result = execute_rag(
                user=request.user,
                question=question,
                conversation_id=conversation_id,
                preferred_language=language,
            )
            return Response({'success': True, **result}, status=status.HTTP_200_OK)
        except Exception as exc:
            logger.error("RAG execution failed: %s", exc, exc_info=True)
            return Response({
                'success': False,
                'message': 'Failed to process question through BIS Intelligent Assistant.',
                'error': str(exc)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ConversationListCreateView(APIView):
    """
    GET /api/v1/chat/conversations/ -> List user's conversations
    POST /api/v1/chat/conversations/ -> Create new conversation session
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        conversations = Conversation.objects.filter(user=request.user).order_by('-updated_at')
        serializer = ConversationListSerializer(conversations, many=True)
        return Response({'success': True, 'count': len(serializer.data), 'conversations': serializer.data})

    def post(self, request):
        title = request.data.get('title', 'New Conversation').strip() or 'New Conversation'
        language = request.data.get('language', 'en')
        conversation = Conversation.objects.create(user=request.user, title=title, language=language)
        serializer = ConversationDetailSerializer(conversation)
        return Response({'success': True, 'conversation': serializer.data}, status=status.HTTP_201_CREATED)


class ConversationDetailView(APIView):
    """
    GET /api/v1/chat/conversations/<id>/ -> Retrieve full messages
    PATCH /api/v1/chat/conversations/<id>/ -> Rename conversation
    DELETE /api/v1/chat/conversations/<id>/ -> Delete conversation
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            conversation = Conversation.objects.prefetch_related('messages', 'messages__feedback').get(pk=pk, user=request.user)
        except Conversation.DoesNotExist:
            return Response({'success': False, 'message': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ConversationDetailSerializer(conversation)
        return Response({'success': True, 'conversation': serializer.data})

    def patch(self, request, pk):
        try:
            conversation = Conversation.objects.get(pk=pk, user=request.user)
        except Conversation.DoesNotExist:
            return Response({'success': False, 'message': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ConversationTitleUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        conversation.title = serializer.validated_data['title']
        conversation.save(update_fields=['title'])
        return Response({'success': True, 'title': conversation.title})

    def delete(self, request, pk):
        try:
            conversation = Conversation.objects.get(pk=pk, user=request.user)
        except Conversation.DoesNotExist:
            return Response({'success': False, 'message': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        conversation.delete()
        return Response({'success': True, 'message': 'Conversation deleted successfully.'})


class MessageFeedbackView(APIView):
    """
    POST /api/v1/chat/messages/<id>/feedback/
    Like or dislike an assistant response message.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            message = ChatMessage.objects.get(pk=pk, role='assistant', conversation__user=request.user)
        except ChatMessage.DoesNotExist:
            return Response({'success': False, 'message': 'Message not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = FeedbackRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        rating = serializer.validated_data['rating']
        comment = serializer.validated_data.get('comment', '')

        feedback, _ = Feedback.objects.update_or_create(
            message=message,
            defaults={'user': request.user, 'rating': rating, 'comment': comment}
        )

        return Response({
            'success': True,
            'feedback_id': feedback.id,
            'rating': feedback.rating,
            'message': 'Thank you for your feedback!'
        })


class MessageRegenerateView(APIView):
    """
    POST /api/v1/chat/messages/<id>/regenerate/
    Regenerates an answer for a specific assistant message turn.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            assistant_msg = ChatMessage.objects.get(pk=pk, role='assistant', conversation__user=request.user)
        except ChatMessage.DoesNotExist:
            return Response({'success': False, 'message': 'Message not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Find the preceding user message in this conversation
        user_msg = ChatMessage.objects.filter(
            conversation=assistant_msg.conversation,
            role='user',
            created_at__lt=assistant_msg.created_at
        ).order_by('-created_at').first()

        if not user_msg:
            return Response({'success': False, 'message': 'Preceding question not found.'}, status=status.HTTP_400_BAD_REQUEST)

        # Execute RAG for the same question
        result = execute_rag(
            user=request.user,
            question=user_msg.content,
            conversation_id=assistant_msg.conversation_id,
            preferred_language=assistant_msg.conversation.language
        )

        return Response({'success': True, **result})


class ChatAnalyticsView(APIView):
    """
    GET /api/v1/chat/analytics/
    Admin metrics for RAG Assistant: conversation volume, unanswered queries, feedback ratings, latency.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin_user(request.user):
            return Response({'success': False, 'message': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        total_conversations = Conversation.objects.count()
        total_questions = ChatMessage.objects.filter(role='user').count()
        total_responses = ChatMessage.objects.filter(role='assistant').count()
        unanswered_questions = ChatMessage.objects.filter(role='assistant', response_status='NO_CONTEXT').count()
        failed_responses = ChatMessage.objects.filter(role='assistant', response_status='FAILED').count()

        avg_latency = ChatMessage.objects.filter(role='assistant').aggregate(Avg('latency_ms'))['latency_ms__avg'] or 0

        likes = Feedback.objects.filter(rating='LIKE').count()
        dislikes = Feedback.objects.filter(rating='DISLIKE').count()

        english_conversations = Conversation.objects.filter(language='en').count()
        hindi_conversations = Conversation.objects.filter(language='hi').count()

        return Response({
            'success': True,
            'analytics': {
                'total_conversations': total_conversations,
                'total_questions': total_questions,
                'total_responses': total_responses,
                'unanswered_questions': unanswered_questions,
                'failed_responses': failed_responses,
                'average_latency_ms': round(avg_latency, 1),
                'feedback': {
                    'likes': likes,
                    'dislikes': dislikes,
                    'satisfaction_rate': round((likes / (likes + dislikes) * 100), 1) if (likes + dislikes) > 0 else 100.0,
                },
                'languages': {
                    'english': english_conversations,
                    'hindi': hindi_conversations,
                }
            }
        })

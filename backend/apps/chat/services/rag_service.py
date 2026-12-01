"""
RAG Service for BIS Intelligent Assistant.
Executes semantic retrieval via FAISS and grounded answer generation via Google Gemini.
"""

import time
import re
import logging
from typing import Dict, Any, List, Optional

from django.conf import settings
from django.utils import timezone

from apps.chat.models import Conversation, ChatMessage
from apps.chat.services.prompt_builder import BIS_SYSTEM_PROMPT, build_rag_prompt
from apps.embeddings.services.similarity_search import semantic_search
from apps.documents.models import Document, DocumentChunk

logger = logging.getLogger(__name__)


def _get_gemini_client():
    from apps.core.gemini_client import get_gemini_client
    return get_gemini_client()


def detect_language(text: str, default: str = 'en') -> str:
    """
    Detects if the user text contains Devanagari script (Hindi) or defaults to specified language.
    """
    if re.search(r'[\u0900-\u097F]', text):
        return 'hi'
    return default


def contextualize_query(question: str, history: List[ChatMessage]) -> str:
    """
    If the question is a short follow-up (e.g., 'What documents are needed?', 'How much does it cost?'),
    enrich it with the context of recent conversation turns for better FAISS retrieval.
    """
    q_lower = question.lower().strip()
    followup_patterns = [
        r'^(what|which|how|where|who|why|can|is|are|tell me)\b',
        r'^(aur|kya|kaise|kitna|documents|fees|fee|cost|eligibility|process|timeline)\b',
    ]

    is_followup = len(q_lower.split()) < 7 and any(re.search(pat, q_lower) for pat in followup_patterns)

    if is_followup and history:
        # Get last user question or assistant topic
        last_user_msgs = [m.content for m in history if m.role == 'user']
        if last_user_msgs:
            last_q = last_user_msgs[-1][:120]
            return f"{last_q} - {question}"

    return question


def parse_response_sections(raw_text: str) -> Dict[str, Any]:
    """
    Extracts summary, key points, and clean content for the reference UI.
    """
    lines = [line.strip() for line in raw_text.strip().split('\n') if line.strip()]
    summary = ""
    key_points = []

    # Look for Key Points section
    kp_index = -1
    for i, line in enumerate(lines):
        if re.search(r'^(key points|मुख्य बिंदु|takeaways)[\s:]*$', line, re.IGNORECASE):
            kp_index = i
            break

    if kp_index != -1:
        # Text before Key Points is the summary
        summary = " ".join(lines[:kp_index])
        # Extract bullet points after Key Points
        for line in lines[kp_index + 1:]:
            if line.startswith(('•', '-', '*', '✔', '✓')) or re.match(r'^\d+[\.\)]', line):
                clean_point = re.sub(r'^[•\-\*✔✓\d\.\)]\s*', '', line).strip()
                if clean_point:
                    key_points.append(clean_point)
            elif not line.startswith(('Sources', 'Note', 'Important')):
                # Continue if short sentence
                if len(line) < 120 and len(key_points) < 5:
                    key_points.append(line)
            else:
                break
    else:
        # Default first paragraph as summary
        summary = lines[0] if lines else raw_text[:200]
        # Auto-extract 2-3 bullets if any exist
        for line in lines:
            if line.startswith(('•', '-', '*', '✔', '✓')) or re.match(r'^\d+[\.\)]', line):
                clean_point = re.sub(r'^[•\-\*✔✓\d\.\)]\s*', '', line).strip()
                if clean_point and len(key_points) < 4:
                    key_points.append(clean_point)

    # Clean summary of any markdown headers
    summary = re.sub(r'^#+\s*', '', summary).strip()

    return {
        'summary': summary,
        'key_points': key_points[:5],
        'content': raw_text.strip(),
    }


def execute_rag(
    user,
    question: str,
    conversation_id: Optional[int] = None,
    preferred_language: str = 'en'
) -> Dict[str, Any]:
    """
    End-to-End RAG Execution:
      1. Fetch or create conversation
      2. Contextualize query with recent history
      3. FAISS semantic search for relevant chunks
      4. Retrieve chunk & document metadata from MySQL
      5. Construct prompt & generate answer with Gemini
      6. Parse summary, key points, and genuine source citations
      7. Persist messages and return response payload
    """
    start_time = time.time()
    question = question.strip()

    # ── 1. Conversation Management ─────────────────────────────────────
    if conversation_id:
        conversation = Conversation.objects.filter(pk=conversation_id, user=user).first()
        if not conversation:
            conversation = Conversation.objects.create(
                user=user,
                title=question[:50],
                language=preferred_language
            )
    else:
        conversation = Conversation.objects.create(
            user=user,
            title=question[:50],
            language=preferred_language
        )

    # Fetch recent history
    history = list(conversation.messages.order_by('created_at'))

    # Detect language
    lang = detect_language(question, default=preferred_language or conversation.language)

    # ── 2. Query Contextualization & FAISS Retrieval ───────────────────
    search_query = contextualize_query(question, history)

    retrieved_results = []
    try:
        retrieved_results = semantic_search(query=search_query, top_k=5, threshold=0.0, user=user)
    except Exception as exc:
        logger.warning("FAISS search encountered error: %s", exc)

    # Enrich retrieved chunks with actual original file names
    enriched_chunks = []
    doc_ids = [r['document_id'] for r in retrieved_results if 'document_id' in r]
    doc_map = {d.id: d for d in Document.objects.filter(id__in=doc_ids)}

    for r in retrieved_results:
        doc = doc_map.get(r['document_id'])
        enriched_chunks.append({
            'chunk_id': r['chunk_id'],
            'document_id': r['document_id'],
            'document_title': r['document_title'],
            'file_name': doc.original_file_name if doc else f"{r['document_title']}.pdf",
            'page_start': r['page_start'],
            'page_end': r['page_end'],
            'content': r['content'],
            'score': r['score'],
        })

    # Prepare Source Citations (genuine database metadata)
    sources = []
    # Filter for quality score threshold or top results
    valid_sources = [c for c in enriched_chunks if c['score'] >= 0.25]
    if not valid_sources and enriched_chunks:
        valid_sources = enriched_chunks[:2]  # top 2 fallback

    for i, s in enumerate(valid_sources[:3], 1):
        sources.append({
            'citation_id': i,
            'document_id': s['document_id'],
            'document_title': s['document_title'],
            'file_name': s['file_name'],
            'page_start': s['page_start'],
            'page_end': s['page_end'],
            'excerpt': s['content'][:280],
            'score': round(float(s['score']), 4),
        })

    # ── 3. Gemini Generation ───────────────────────────────────────────
    prompt = build_rag_prompt(
        question=question,
        context_chunks=enriched_chunks,
        conversation_history=history,
        language=lang
    )

    models_to_try = [
        getattr(settings, 'GEMINI_CHAT_MODEL', 'gemini-3.5-flash-lite'),
        'gemini-3.8-flash',
        'gemini-2.5-flash',
    ]

    client = _get_gemini_client()
    raw_response_text = ""
    response_status = 'SUCCESS'

    for model_name in models_to_try:
        try:
            logger.info("Attempting Gemini generation with model: %s", model_name)
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config={'system_instruction': BIS_SYSTEM_PROMPT, 'temperature': 0.2}
            )
            raw_response_text = response.text or ""
            if raw_response_text:
                break
        except Exception as exc:
            logger.warning("Gemini generation failed on model %s: %s", model_name, exc)
            continue

    if not raw_response_text:
        response_status = 'FAILED'
        raw_response_text = (
            "I could not connect to the BIS AI reasoning engine at this moment. "
            "Please try again or refer to the official Bureau of Indian Standards portal."
        )

    # If the response indicates insufficient information
    if "could not find sufficient information" in raw_response_text.lower():
        response_status = 'NO_CONTEXT'

    # ── 4. Parse & Structure ───────────────────────────────────────────
    parsed = parse_response_sections(raw_response_text)
    latency_ms = int((time.time() - start_time) * 1000)

    # ── 5. Database Persistence ────────────────────────────────────────
    # Save User message
    user_msg = ChatMessage.objects.create(
        conversation=conversation,
        role='user',
        content=question,
        response_status='SUCCESS',
    )

    # Save Assistant message
    assistant_msg = ChatMessage.objects.create(
        conversation=conversation,
        role='assistant',
        content=parsed['content'],
        summary=parsed['summary'],
        key_points=parsed['key_points'],
        sources=sources,
        response_status=response_status,
        latency_ms=latency_ms,
    )

    # Update conversation updated timestamp and auto-title if needed
    if conversation.title == 'New Conversation' or len(history) == 0:
        conversation.title = question[:50]
    conversation.updated_at = timezone.now()
    conversation.save(update_fields=['title', 'updated_at'])

    return {
        'conversation_id': conversation.id,
        'conversation_title': conversation.title,
        'user_message': {
            'id': user_msg.id,
            'role': 'user',
            'content': user_msg.content,
            'created_at': user_msg.created_at.isoformat(),
        },
        'assistant_message': {
            'id': assistant_msg.id,
            'role': 'assistant',
            'content': assistant_msg.content,
            'summary': assistant_msg.summary,
            'key_points': assistant_msg.key_points,
            'sources': assistant_msg.sources,
            'response_status': assistant_msg.response_status,
            'latency_ms': assistant_msg.latency_ms,
            'created_at': assistant_msg.created_at.isoformat(),
        },
    }

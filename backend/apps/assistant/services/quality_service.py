"""
AI Response Quality evaluation service.
Uses rule-based checks only. Never claims semantic correctness.
"""
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)


def evaluate_message_quality(message) -> Dict[str, Any]:
    """
    Performs rule-based quality checks on a ChatMessage (assistant role).
    Returns a dict of quality fields — does NOT save to DB (caller decides).
    """
    from apps.documents.models import Document

    sources = message.sources or []
    has_sources = len(sources) > 0
    source_count = len(sources)
    has_key_points = bool(message.key_points)
    response_status = message.response_status

    all_sources_valid = False
    flag_reason_parts = []

    if has_sources:
        # Verify cited document IDs exist in DB
        doc_ids = [s.get('document_id') for s in sources if s.get('document_id')]
        existing_ids = set(Document.objects.filter(id__in=doc_ids).values_list('id', flat=True))
        missing = [d for d in doc_ids if d not in existing_ids]

        if missing:
            flag_reason_parts.append(f"Cited document IDs not found in DB: {missing}")
        else:
            all_sources_valid = True

        # Check page numbers are plausible
        for src in sources:
            ps = src.get('page_start')
            pe = src.get('page_end')
            if ps is not None and pe is not None and ps > pe:
                flag_reason_parts.append(f"Page range invalid in source: start {ps} > end {pe}")

    # Determine quality status
    if response_status == 'FAILED':
        quality_status = 'failed'
        flag_reason_parts.append('Response generation failed.')
    elif response_status == 'NO_CONTEXT':
        quality_status = 'no_context'
        flag_reason_parts.append('No relevant context found in FAISS index.')
    elif not has_sources:
        quality_status = 'flagged'
        flag_reason_parts.append('Response has no source citations.')
    elif not all_sources_valid:
        quality_status = 'flagged'
    else:
        quality_status = 'pass'

    return {
        'has_sources': has_sources,
        'all_sources_valid': all_sources_valid,
        'source_count': source_count,
        'has_key_points': has_key_points,
        'response_status': response_status,
        'latency_ms': message.latency_ms,
        'quality_status': quality_status,
        'flag_reason': ' | '.join(flag_reason_parts),
    }


def run_quality_evaluation_for_message(message_id: int) -> bool:
    """
    Evaluates a single assistant message and upserts its quality record.
    Returns True on success.
    """
    from apps.chat.models import ChatMessage
    from apps.assistant.models import AIResponseQuality

    try:
        msg = ChatMessage.objects.get(pk=message_id, role='assistant')
    except ChatMessage.DoesNotExist:
        return False

    quality_data = evaluate_message_quality(msg)

    AIResponseQuality.objects.update_or_create(
        message=msg,
        defaults=quality_data
    )
    return True


def run_bulk_quality_evaluation(limit: int = 200) -> int:
    """
    Evaluates all assistant messages that don't yet have a quality record.
    Returns count of records created/updated.
    """
    from apps.chat.models import ChatMessage
    from apps.assistant.models import AIResponseQuality

    already_evaluated = set(AIResponseQuality.objects.values_list('message_id', flat=True))
    pending_msgs = ChatMessage.objects.filter(role='assistant').exclude(id__in=already_evaluated)[:limit]

    count = 0
    for msg in pending_msgs:
        quality_data = evaluate_message_quality(msg)
        AIResponseQuality.objects.update_or_create(message=msg, defaults=quality_data)
        count += 1

    return count

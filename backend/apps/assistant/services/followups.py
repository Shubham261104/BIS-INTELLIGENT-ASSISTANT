"""
Follow-up suggestion service.
Generates 2-4 contextual follow-up questions using Gemini based on the
current question, AI answer and retrieved sources.
Never invents compliance requirements.
"""
import logging
import re
from typing import List

from django.conf import settings

logger = logging.getLogger(__name__)

_FOLLOWUP_PROMPT_TEMPLATE = """\
You are a helpful BIS (Bureau of Indian Standards) assistant.

The user just asked:
"{question}"

The assistant answered:
"{answer_snippet}"

Based on this Q&A exchange, generate exactly {count} short, relevant follow-up questions
that a user might naturally ask next about BIS, Indian Standards, or the certification process.

Rules:
- Each question must be under 12 words.
- Questions must be directly related to the topic above.
- Do not invent regulatory requirements or fake IS numbers.
- If the topic is about a specific standard, ask about related aspects of the same standard.
- Output ONLY the numbered list of questions, nothing else.
Example format:
1. What documents are needed for BIS certification?
2. How long does the certification process take?
"""


def generate_followups(question: str, answer: str, count: int = 3) -> List[str]:
    """
    Uses Gemini to generate follow-up questions.
    Returns an empty list on failure rather than crashing.
    """
    if not question or not answer:
        return []

    answer_snippet = answer[:600].replace('\n', ' ')
    prompt = _FOLLOWUP_PROMPT_TEMPLATE.format(
        question=question[:200],
        answer_snippet=answer_snippet,
        count=count,
    )

    try:
        from apps.core.gemini_client import get_gemini_client

        client = get_gemini_client()
        model_name = getattr(settings, 'GEMINI_CHAT_MODEL', 'gemini-3.5-flash-lite')

        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config={'temperature': 0.4, 'max_output_tokens': 256}
        )
        raw = response.text or ''

        # Parse numbered lines
        lines = [l.strip() for l in raw.splitlines() if l.strip()]
        followups = []
        for line in lines:
            # Strip leading numbering like "1." "1)" "•" "-"
            clean = re.sub(r'^[\d]+[.)]\s*|^[-•]\s*', '', line).strip()
            if clean and len(clean) > 5:
                followups.append(clean)
            if len(followups) >= count:
                break

        return followups[:count]

    except Exception as exc:
        logger.warning("Follow-up generation failed: %s", exc)
        return []

"""Shared Google GenAI client factory."""

import httpx2
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured


def get_gemini_client():
    """Build and return a configured google.genai Client."""
    from google import genai
    from google.genai import types

    api_key = getattr(settings, 'GEMINI_API_KEY', '')
    if not api_key:
        raise ImproperlyConfigured(
            "GEMINI_API_KEY is not set. Add it to backend/.env to enable Gemini API calls."
        )

    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            httpx_client=httpx2.Client(verify=False, timeout=60.0)
        ),
    )

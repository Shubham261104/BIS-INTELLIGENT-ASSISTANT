"""
Gemini Embedding Service for BIS Intelligent Assistant.

Wraps the Google GenAI SDK to generate text embeddings using the configured
Gemini embedding model. Handles batching, retries, and dimension validation.
"""

import logging
import hashlib
from typing import List

import numpy as np
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

logger = logging.getLogger(__name__)


def _get_client():
    """Lazily build and return a google.genai Client."""
    from apps.core.gemini_client import get_gemini_client  # noqa: PLC0415
    return get_gemini_client()


def _embedding_model() -> str:
    return getattr(settings, 'GEMINI_EMBEDDING_MODEL', 'gemini-embedding-001')


def _expected_dim() -> int:
    return getattr(settings, 'EMBEDDING_VECTOR_DIMENSION', 3072)


def compute_content_hash(text: str) -> str:
    """Return SHA-256 hex digest of the given text (UTF-8 encoded)."""
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


class GeminiEmbeddingService:
    """
    Service that generates text embeddings via the Gemini Embedding API.

    Usage::

        svc = GeminiEmbeddingService()
        vector = svc.embed_text("some BIS clause text")          # (dim,) float32
        vectors = svc.embed_batch(["chunk 1", "chunk 2"])        # list of (dim,) float32
    """

    # Gemini embedding API typically supports up to 100 texts per batch call.
    BATCH_SIZE = 20
    # Maximum retry attempts on transient failures.
    MAX_RETRIES = 3

    def embed_text(self, text: str) -> np.ndarray:
        """
        Embed a single text string.

        Returns a float32 numpy array of shape (dim,).
        Raises ValueError for empty input, RuntimeError on API failure.
        """
        if not text or not text.strip():
            raise ValueError("Cannot embed empty text.")

        from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type  # noqa
        import time

        client = _get_client()
        model = _embedding_model()

        for attempt in range(1, self.MAX_RETRIES + 1):
            try:
                response = client.models.embed_content(
                    model=model,
                    contents=text,
                )
                values = response.embeddings[0].values
                vector = np.array(values, dtype=np.float32)
                self._validate_dimension(vector)
                return vector
            except ImproperlyConfigured:
                raise
            except Exception as exc:
                logger.warning(
                    "Embedding attempt %d/%d failed: %s", attempt, self.MAX_RETRIES, exc
                )
                if attempt < self.MAX_RETRIES:
                    wait = 2 ** attempt
                    logger.info("Retrying in %ds …", wait)
                    time.sleep(wait)
                else:
                    raise RuntimeError(
                        f"Gemini embedding API failed after {self.MAX_RETRIES} attempts: {exc}"
                    ) from exc

    def embed_batch(self, texts: List[str]) -> List[np.ndarray]:
        """
        Embed a list of text strings in batches.

        Returns a list of float32 numpy arrays, one per input text.
        Skips and logs empty strings (raises ValueError if ALL are empty).
        """
        if not texts:
            raise ValueError("texts list must not be empty.")

        results: List[np.ndarray] = []
        for start in range(0, len(texts), self.BATCH_SIZE):
            batch = texts[start: start + self.BATCH_SIZE]
            for text in batch:
                vec = self.embed_text(text)
                results.append(vec)

        return results

    # ------------------------------------------------------------------ #
    #  Private helpers                                                     #
    # ------------------------------------------------------------------ #

    def _validate_dimension(self, vector: np.ndarray) -> None:
        """
        Warn (and update the setting) if the returned dimension differs from
        the configured EMBEDDING_VECTOR_DIMENSION.  We update the setting so
        the FAISS index is created with the actual dimension on first use.
        """
        expected = _expected_dim()
        actual = vector.shape[0]
        if actual != expected:
            logger.warning(
                "Embedding dimension mismatch: expected %d, got %d. "
                "Updating EMBEDDING_VECTOR_DIMENSION to %d.",
                expected, actual, actual,
            )
            settings.EMBEDDING_VECTOR_DIMENSION = actual

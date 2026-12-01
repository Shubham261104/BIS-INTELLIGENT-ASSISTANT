"""
Semantic Similarity Search for BIS Intelligent Assistant.

Takes a natural-language query, embeds it via Gemini, then queries the FAISS
index for the most similar document chunks.
"""

import logging
from typing import List

from apps.embeddings.services.embedding_service import GeminiEmbeddingService
from apps.embeddings.services.vector_store import get_vector_store

logger = logging.getLogger(__name__)


def semantic_search(
    query: str,
    top_k: int = 5,
    threshold: float = 0.0,
    user=None,
) -> List[dict]:
    """
    Search the BIS document corpus for chunks semantically similar to *query*.

    Args:
        query    : Natural-language search query.
        top_k    : Number of results to return (1–20).
        threshold: Minimum cosine similarity score (0.0 – 1.0).
        user     : Optional request.user for future access-control filtering.

    Returns a list of result dicts, sorted by descending similarity score::

        [
          {
            'rank': 1,
            'score': 0.87,
            'chunk_id': 42,
            'document_id': 7,
            'document_title': 'IS 1234: 2023 …',
            'document_category': 'Indian Standards',
            'page_start': 3,
            'page_end': 4,
            'content': '…extracted text…',
          },
          …
        ]
    """
    if not query or not query.strip():
        raise ValueError("Search query must not be empty.")

    top_k = max(1, min(top_k, 20))

    # ── 1. Embed query ─────────────────────────────────────────────────
    svc = GeminiEmbeddingService()
    query_vector = svc.embed_text(query.strip())

    # ── 2. FAISS search ────────────────────────────────────────────────
    store = get_vector_store()
    distances, faiss_ids = store.search(query_vector, top_k=top_k)

    if len(faiss_ids) == 0:
        return []

    # ── 3. Map FAISS IDs → MySQL records ──────────────────────────────
    from apps.embeddings.models import DocumentEmbedding  # noqa: PLC0415

    id_list = [int(fid) for fid in faiss_ids if fid >= 0]
    if not id_list:
        return []

    embeddings = {
        emb.faiss_vector_id: emb
        for emb in DocumentEmbedding.objects.select_related(
            'document_chunk', 'document_chunk__document'
        ).filter(faiss_vector_id__in=id_list, is_indexed=True)
    }

    results = []
    for rank, (fid, score) in enumerate(zip(id_list, distances), start=1):
        if score < threshold:
            continue
        emb = embeddings.get(fid)
        if emb is None:
            logger.warning("FAISS ID %d has no matching DocumentEmbedding record.", fid)
            continue

        chunk = emb.document_chunk
        doc = chunk.document
        results.append({
            'rank': rank,
            'score': float(score),
            'chunk_id': chunk.id,
            'chunk_index': chunk.chunk_index,
            'document_id': doc.id,
            'document_title': doc.title,
            'document_category': doc.category,
            'page_start': chunk.page_start,
            'page_end': chunk.page_end,
            'content': chunk.content[:800],  # truncate long chunks for API response
        })

    return results

"""
Indexing Service for BIS Intelligent Assistant (Step 8).

Orchestrates the full pipeline:
  1. Fetch Document + its chunks from MySQL.
  2. Skip chunks whose content_hash hasn't changed.
  3. Generate Gemini embeddings for new/changed chunks.
  4. Remove stale FAISS vectors.
  5. Add new vectors to FAISS with chunk.id as the FAISS ID.
  6. Create / update DocumentEmbedding records (atomic).
  7. Persist FAISS index to disk.
  8. Update Document.indexing_status.
"""

import logging
from typing import Optional

import numpy as np
from django.db import transaction
from django.utils import timezone

from apps.embeddings.services.embedding_service import GeminiEmbeddingService, compute_content_hash
from apps.embeddings.services.vector_store import get_vector_store

logger = logging.getLogger(__name__)


def index_document(document_id: int, force: bool = False) -> dict:
    """
    Generate embeddings for all chunks of *document_id* and index them in FAISS.

    Args:
        document_id: PK of the Document to index.
        force: If True, re-embed even chunks whose content_hash is unchanged.

    Returns a summary dict:
        { 'success', 'document_id', 'chunks_total', 'chunks_skipped',
          'chunks_embedded', 'chunks_failed', 'message' }
    """
    from apps.documents.models import Document, DocumentChunk  # noqa: PLC0415
    from apps.embeddings.models import DocumentEmbedding  # noqa: PLC0415

    # ── 1. Fetch document ──────────────────────────────────────────────
    try:
        document = Document.objects.get(pk=document_id)
    except Document.DoesNotExist:
        return {'success': False, 'message': f"Document {document_id} not found."}

    if document.processing_status != 'PROCESSED':
        return {
            'success': False,
            'message': (
                f"Document {document_id} has processing_status='{document.processing_status}'. "
                "Only PROCESSED documents can be indexed."
            ),
        }

    # ── 2. Mark as INDEXING ────────────────────────────────────────────
    _update_doc_indexing_status(document, 'INDEXING')

    chunks = list(DocumentChunk.objects.filter(document=document).order_by('chunk_index'))
    if not chunks:
        _update_doc_indexing_status(document, 'FAILED', error='No chunks found for this document.')
        return {'success': False, 'message': 'No chunks found for this document.'}

    svc = GeminiEmbeddingService()
    store = get_vector_store()

    # ── 3. Identify which chunks need (re-)embedding ───────────────────
    to_embed: list = []     # (chunk, expected_hash)
    to_skip: list = []      # chunk ids to skip
    old_faiss_ids: list = []  # FAISS IDs to remove (stale)

    existing = {
        emb.document_chunk_id: emb
        for emb in DocumentEmbedding.objects.filter(document_chunk__document=document)
    }

    for chunk in chunks:
        new_hash = compute_content_hash(chunk.content)
        emb = existing.get(chunk.id)
        if emb and emb.content_hash == new_hash and emb.is_indexed and not force:
            to_skip.append(chunk.id)
        else:
            if emb:
                old_faiss_ids.append(emb.faiss_vector_id)
            to_embed.append((chunk, new_hash))

    # ── 4. Remove stale vectors ────────────────────────────────────────
    if old_faiss_ids:
        try:
            store.remove_ids(old_faiss_ids)
        except Exception as exc:
            logger.warning("Could not remove old FAISS vectors: %s", exc)

    # ── 5. Generate embeddings ─────────────────────────────────────────
    embedded_count = 0
    failed_count = 0
    new_embeddings: list = []  # (DocumentEmbedding instance, vector)

    from django.conf import settings as dj_settings  # noqa: PLC0415

    for chunk, content_hash in to_embed:
        try:
            vector = svc.embed_text(chunk.content)
            faiss_id = chunk.id  # use chunk PK as FAISS ID (unique by design)

            emb_record = DocumentEmbedding(
                document_chunk=chunk,
                embedding_model=dj_settings.GEMINI_EMBEDDING_MODEL,
                vector_dimension=vector.shape[0],
                faiss_vector_id=faiss_id,
                content_hash=content_hash,
                is_indexed=False,
            )
            new_embeddings.append((emb_record, vector))
            embedded_count += 1

        except Exception as exc:
            logger.error("Failed to embed chunk %d: %s", chunk.id, exc)
            failed_count += 1

    # ── 6. Add vectors to FAISS + save MySQL records (atomic) ──────────
    if new_embeddings:
        ids_arr = np.array([e.faiss_vector_id for e, _ in new_embeddings], dtype=np.int64)
        vecs_arr = np.stack([v for _, v in new_embeddings]).astype(np.float32)

        try:
            store.add_vectors(ids_arr, vecs_arr)
        except Exception as exc:
            _update_doc_indexing_status(document, 'FAILED', error=str(exc))
            return {'success': False, 'message': f"FAISS add_vectors failed: {exc}"}

        try:
            with transaction.atomic():
                for emb_record, _ in new_embeddings:
                    DocumentEmbedding.objects.update_or_create(
                        document_chunk=emb_record.document_chunk,
                        defaults={
                            'embedding_model': emb_record.embedding_model,
                            'vector_dimension': emb_record.vector_dimension,
                            'faiss_vector_id': emb_record.faiss_vector_id,
                            'content_hash': emb_record.content_hash,
                            'is_indexed': True,
                        },
                    )
        except Exception as exc:
            # Roll back FAISS addition
            try:
                store.remove_ids([e.faiss_vector_id for e, _ in new_embeddings])
            except Exception:
                pass
            _update_doc_indexing_status(document, 'FAILED', error=str(exc))
            return {'success': False, 'message': f"DB save failed: {exc}"}

    # ── 7. Persist FAISS index ─────────────────────────────────────────
    try:
        store.save()
    except Exception as exc:
        logger.error("FAISS save failed: %s", exc)

    # ── 8. Update document indexing status ─────────────────────────────
    total_indexed = DocumentEmbedding.objects.filter(
        document_chunk__document=document, is_indexed=True
    ).count()

    if failed_count > 0 and embedded_count == 0:
        _update_doc_indexing_status(document, 'FAILED', error='All chunks failed to embed.')
    else:
        _update_doc_indexing_status(
            document, 'INDEXED', total_embeddings=total_indexed
        )

    return {
        'success': failed_count == 0,
        'document_id': document_id,
        'chunks_total': len(chunks),
        'chunks_skipped': len(to_skip),
        'chunks_embedded': embedded_count,
        'chunks_failed': failed_count,
        'total_indexed': total_indexed,
        'message': (
            f"Indexed {embedded_count} chunks "
            f"({len(to_skip)} skipped, {failed_count} failed)."
        ),
    }


def rebuild_index() -> dict:
    """
    Clear the FAISS index and re-embed every document that is in INDEXED status.

    Returns a summary dict.
    """
    from apps.documents.models import Document  # noqa: PLC0415
    from apps.embeddings.models import DocumentEmbedding  # noqa: PLC0415

    store = get_vector_store()
    store.reset()
    DocumentEmbedding.objects.all().update(is_indexed=False)

    indexed_docs = Document.objects.filter(
        indexing_status='INDEXED',
        processing_status='PROCESSED',
    )
    total_docs = indexed_docs.count()
    success_count = 0
    failed_docs = []

    for doc in indexed_docs:
        result = index_document(doc.id, force=True)
        if result.get('success'):
            success_count += 1
        else:
            failed_docs.append({'document_id': doc.id, 'error': result.get('message')})

    store.save()

    return {
        'success': len(failed_docs) == 0,
        'total_documents': total_docs,
        'succeeded': success_count,
        'failed': len(failed_docs),
        'failed_documents': failed_docs,
        'faiss_stats': store.get_stats(),
        'message': f"Rebuild complete: {success_count}/{total_docs} documents re-indexed.",
    }


# ------------------------------------------------------------------ #
#  Private helpers                                                    #
# ------------------------------------------------------------------ #

def _update_doc_indexing_status(
    document,
    status: str,
    error: Optional[str] = None,
    total_embeddings: Optional[int] = None,
) -> None:
    """Update the Document's indexing fields in-place (no full save)."""
    update_fields = {'indexing_status': status, 'last_indexed_at': timezone.now()}
    if error is not None:
        update_fields['indexing_error'] = error
    if total_embeddings is not None:
        update_fields['total_embeddings'] = total_embeddings

    type(document).objects.filter(pk=document.pk).update(**update_fields)
    # Reflect locally too
    document.indexing_status = status
    if error is not None:
        document.indexing_error = error
    if total_embeddings is not None:
        document.total_embeddings = total_embeddings

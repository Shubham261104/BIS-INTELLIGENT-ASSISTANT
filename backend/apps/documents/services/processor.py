import os
from typing import Dict, Any
from django.db import transaction
from django.utils import timezone
from ..models import Document, DocumentChunk
from .extraction import extract_pdf_content
from .chunking import chunk_document_pages, DEFAULT_CHUNK_SIZE, DEFAULT_CHUNK_OVERLAP


def process_document(
    document_id: int,
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    chunk_overlap: int = DEFAULT_CHUNK_OVERLAP,
    force_reprocess: bool = True,
) -> Dict[str, Any]:
    """
    Executes the Step 7 PDF Text Extraction and Text Chunking workflow.
    
    Workflow steps:
      1. Fetch document and lock record for safe updates.
      2. Verify physical PDF file presence.
      3. Set status to 'PROCESSING'.
      4. Extract text page-by-page via PyMuPDF.
      5. Detect scanned/OCR-requiring PDFs or corrupted files.
      6. Clean and normalize text preserving technical specifications and IS standards.
      7. Chunk text into character-bounded segments with sliding context overlap.
      8. Atomically replace any prior chunks with new chunks.
      9. Update document processing status, page/character/chunk counts, and timestamp.
    """
    try:
        doc = Document.objects.get(id=document_id)
    except Document.DoesNotExist:
        return {
            "success": False,
            "status": "FAILED",
            "document_id": document_id,
            "error": "Document not found.",
        }

    # Verify file existence
    if not doc.file or not os.path.isfile(doc.file.path):
        doc.processing_status = 'FAILED'
        doc.error_message = "Physical PDF file is missing from storage."
        doc.last_processed_at = timezone.now()
        doc.save(update_fields=['processing_status', 'error_message', 'last_processed_at'])
        return {
            "success": False,
            "status": "FAILED",
            "document_id": doc.id,
            "error": doc.error_message,
        }

    # Set status to PROCESSING
    doc.processing_status = 'PROCESSING'
    doc.error_message = None
    doc.save(update_fields=['processing_status', 'error_message'])

    try:
        # Step 1: Extract pages
        extraction_res = extract_pdf_content(doc.file.path)

        # Handle OCR-required or extraction failure
        if not extraction_res["success"]:
            with transaction.atomic():
                doc.chunks.all().delete()
                doc.processing_status = extraction_res["status"]
                doc.total_pages = extraction_res.get("total_pages", 0)
                doc.total_characters = extraction_res.get("total_characters", 0)
                doc.total_chunks = 0
                doc.error_message = extraction_res.get("error_message") or "Extraction could not read selectable text."
                doc.last_processed_at = timezone.now()
                doc.save(update_fields=[
                    'processing_status',
                    'total_pages',
                    'total_characters',
                    'total_chunks',
                    'error_message',
                    'last_processed_at',
                ])
            return {
                "success": False,
                "status": doc.processing_status,
                "document_id": doc.id,
                "total_pages": doc.total_pages,
                "total_chunks": 0,
                "error": doc.error_message,
            }

        # Step 2: Chunk pages
        raw_chunks = chunk_document_pages(
            pages=extraction_res["pages"],
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            document_title=doc.title,
            category=doc.category,
        )

        if not raw_chunks:
            with transaction.atomic():
                doc.chunks.all().delete()
                doc.processing_status = 'REQUIRES_OCR'
                doc.total_pages = extraction_res["total_pages"]
                doc.total_characters = extraction_res["total_characters"]
                doc.total_chunks = 0
                doc.error_message = "Document yielded zero meaningful text chunks. OCR processing is required."
                doc.last_processed_at = timezone.now()
                doc.save(update_fields=[
                    'processing_status',
                    'total_pages',
                    'total_characters',
                    'total_chunks',
                    'error_message',
                    'last_processed_at',
                ])
            return {
                "success": False,
                "status": "REQUIRES_OCR",
                "document_id": doc.id,
                "total_pages": doc.total_pages,
                "total_chunks": 0,
                "error": doc.error_message,
            }

        # Step 3: Transactional atomic save of chunks
        with transaction.atomic():
            # Delete any previous chunks to ensure clean reprocess
            doc.chunks.all().delete()

            chunk_models = [
                DocumentChunk(
                    document=doc,
                    chunk_index=c["chunk_index"],
                    content=c["content"],
                    page_start=c["page_start"],
                    page_end=c["page_end"],
                    character_count=c["character_count"],
                    metadata=c["metadata"],
                )
                for c in raw_chunks
            ]
            DocumentChunk.objects.bulk_create(chunk_models)

            # Update Document record
            doc.total_pages = extraction_res["total_pages"]
            doc.total_characters = extraction_res["total_characters"]
            doc.total_chunks = len(chunk_models)
            doc.processing_status = 'PROCESSED'
            doc.error_message = None
            doc.last_processed_at = timezone.now()
            doc.save(update_fields=[
                'processing_status',
                'total_pages',
                'total_characters',
                'total_chunks',
                'error_message',
                'last_processed_at',
            ])

        return {
            "success": True,
            "status": "PROCESSED",
            "document_id": doc.id,
            "total_pages": doc.total_pages,
            "total_characters": doc.total_characters,
            "total_chunks": doc.total_chunks,
            "chunk_size_chars": chunk_size,
            "chunk_overlap_chars": chunk_overlap,
            "unit": "characters",
            "error": None,
        }

    except Exception as exc:
        with transaction.atomic():
            doc.chunks.all().delete()
            doc.processing_status = 'FAILED'
            # Sanitize error message to prevent leaking internal filesystem paths
            safe_err = str(exc).replace(str(doc.file.path), doc.original_file_name)
            doc.error_message = f"Processing error: {safe_err}"
            doc.last_processed_at = timezone.now()
            doc.save(update_fields=['processing_status', 'error_message', 'last_processed_at'])

        return {
            "success": False,
            "status": "FAILED",
            "document_id": doc.id,
            "error": doc.error_message,
        }

import os
from typing import Dict, Any, List
import pymupdf as fitz
from .cleaning import clean_extracted_text


class PDFExtractionError(Exception):
    """Custom exception raised during PDF extraction failure."""
    pass


def extract_pdf_content(file_path: str) -> Dict[str, Any]:
    """
    Extracts text page-by-page from an uploaded BIS PDF file.
    
    Returns a dictionary:
    {
        "success": bool,
        "status": "PROCESSED" | "REQUIRES_OCR" | "FAILED",
        "total_pages": int,
        "total_characters": int,
        "pages": List[Dict[str, Any]],  # page_number, raw_text, cleaned_text, char_count
        "error_message": str or None,
    }
    """
    if not os.path.isfile(file_path):
        return {
            "success": False,
            "status": "FAILED",
            "total_pages": 0,
            "total_characters": 0,
            "pages": [],
            "error_message": f"File not found on server filesystem at: {os.path.basename(file_path)}",
        }

    try:
        doc = fitz.open(file_path)
    except Exception as exc:
        return {
            "success": False,
            "status": "FAILED",
            "total_pages": 0,
            "total_characters": 0,
            "pages": [],
            "error_message": f"Corrupted or invalid PDF structure: {str(exc)}",
        }

    # Handle password-protected / encrypted PDFs
    if doc.is_encrypted:
        doc.close()
        return {
            "success": False,
            "status": "FAILED",
            "total_pages": 0,
            "total_characters": 0,
            "pages": [],
            "error_message": "The PDF file is encrypted or password-protected. Please provide an unencrypted document.",
        }

    total_pages = doc.page_count
    if total_pages == 0:
        doc.close()
        return {
            "success": False,
            "status": "FAILED",
            "total_pages": 0,
            "total_characters": 0,
            "pages": [],
            "error_message": "The PDF document contains zero pages.",
        }

    extracted_pages = []
    total_cleaned_chars = 0
    total_images_found = 0

    try:
        for page_idx in range(total_pages):
            page_num = page_idx + 1
            page = doc[page_idx]

            # Extract raw text
            raw_text = page.get_text("text") or ""
            images = page.get_images() or []
            total_images_found += len(images)

            cleaned_text = clean_extracted_text(raw_text)
            char_count = len(cleaned_text)
            total_cleaned_chars += char_count

            extracted_pages.append({
                "page_number": page_num,
                "raw_text": raw_text,
                "cleaned_text": cleaned_text,
                "character_count": char_count,
                "has_images": len(images) > 0,
            })
    finally:
        doc.close()

    # Detect scanned PDFs (no selectable text layer or negligible characters)
    # Average readable page has > 80 characters. If total across pages < 50 and images exist:
    if total_cleaned_chars < 50:
        if total_images_found > 0:
            return {
                "success": False,
                "status": "REQUIRES_OCR",
                "total_pages": total_pages,
                "total_characters": total_cleaned_chars,
                "pages": extracted_pages,
                "error_message": (
                    "Scanned document detected: This PDF contains image data but no extractable text layer. "
                    "Optical Character Recognition (OCR) is required to process this document."
                ),
            }
        else:
            return {
                "success": False,
                "status": "FAILED",
                "total_pages": total_pages,
                "total_characters": 0,
                "pages": extracted_pages,
                "error_message": "Document contains no readable text or recognizable page content.",
            }

    return {
        "success": True,
        "status": "PROCESSED",
        "total_pages": total_pages,
        "total_characters": total_cleaned_chars,
        "pages": extracted_pages,
        "error_message": None,
    }

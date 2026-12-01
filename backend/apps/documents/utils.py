import os
import re
import uuid
import hashlib
from django.core.exceptions import ValidationError
from django.utils.text import slugify

MAX_PDF_SIZE_BYTES = 50 * 1024 * 1024  # 50 MB
ALLOWED_MIME_TYPES = ['application/pdf', 'application/x-pdf', 'binary/octet-stream']


def document_file_path(instance, filename):
    """
    Generate an isolated, safe server-side storage path for uploaded documents:
    documents/<year>/<month>/<uuid>_<safe_name>.pdf
    """
    base, ext = os.path.splitext(filename)
    safe_name = slugify(base)[:50] or 'document'
    unique_token = uuid.uuid4().hex[:12]
    new_filename = f"{safe_name}_{unique_token}.pdf"
    return os.path.join('documents', new_filename)


def calculate_file_checksum(file_obj):
    """
    Calculate the SHA-256 checksum of an uploaded file.
    Resets the file pointer to the beginning after reading.
    """
    sha256 = hashlib.sha256()
    file_obj.seek(0)
    for chunk in file_obj.chunks():
        sha256.update(chunk)
    file_obj.seek(0)
    return sha256.hexdigest()


def validate_pdf_file(file_obj):
    """
    Strict validation of uploaded PDF file:
    1. Size > 0 and <= MAX_PDF_SIZE_BYTES
    2. Extension must be .pdf
    3. File signature must start with %PDF-
    """
    # 1. Size check
    if not file_obj or file_obj.size == 0:
        raise ValidationError("The uploaded file is empty. Please select a valid PDF.")

    if file_obj.size > MAX_PDF_SIZE_BYTES:
        max_mb = MAX_PDF_SIZE_BYTES // (1024 * 1024)
        raise ValidationError(f"File size exceeds the maximum allowed limit of {max_mb} MB.")

    # 2. Extension check
    filename = file_obj.name.lower()
    if not filename.endswith('.pdf'):
        raise ValidationError("Invalid file format. Only PDF (.pdf) documents are permitted.")

    # 3. Magic bytes check (%PDF-)
    file_obj.seek(0)
    header = file_obj.read(10)
    file_obj.seek(0)

    if not header.startswith(b'%PDF-'):
        raise ValidationError(
            "Corrupted or invalid PDF file. The file content does not match a genuine PDF document header."
        )


def format_bytes(size_bytes):
    """
    Convert bytes into human-readable string (e.g. 1.45 MB, 520 KB).
    """
    if not size_bytes:
        return '0 B'
    units = ['B', 'KB', 'MB', 'GB']
    size = float(size_bytes)
    unit_index = 0
    while size >= 1024.0 and unit_index < len(units) - 1:
        size /= 1024.0
        unit_index += 1
    return f"{size:.2f} {units[unit_index]}"

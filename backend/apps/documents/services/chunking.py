import re
from typing import List, Dict, Any

# Sensible configuration:
# Size: ~900 characters (approx 150-180 words, suitable for dense technical standards)
# Overlap: ~150 characters (approx 25-30 words, preserves context across chunk borders)
DEFAULT_CHUNK_SIZE = 900
DEFAULT_CHUNK_OVERLAP = 150


def split_text_into_sentences(text: str) -> List[str]:
    """
    Splits text into natural sentences or clauses without breaking numbers like '10.5' or 'IS 10500:2012'.
    """
    if not text:
        return []
    # Match sentence endings: period, question mark, exclamation mark followed by whitespace or newline
    # Also splits on double newlines (paragraphs)
    pattern = r'(?<=[.!?])\s+(?=[A-Z0-9\n])|(?<=\n)\n+'
    parts = re.split(pattern, text)
    sentences = [p.strip() for p in parts if p.strip()]
    return sentences if sentences else [text]


def chunk_document_pages(
    pages: List[Dict[str, Any]],
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    chunk_overlap: int = DEFAULT_CHUNK_OVERLAP,
    document_title: str = "",
    category: str = "",
) -> List[Dict[str, Any]]:
    """
    Divides extracted pages into structured chunks.
    
    NOTE ON UNITS:
    This chunker operates strictly on character counts (not tokens), respecting
    paragraph and sentence boundaries. Each chunk has:
      - chunk_index: 0-indexed integer
      - content: cleaned string with character length <= chunk_size (except single sentences larger than chunk_size)
      - page_start: 1-indexed page where chunk begins
      - page_end: 1-indexed page where chunk concludes
      - character_count: exact len(content)
      - metadata: JSON-serializable dictionary with context, chunk_size, and overlap units
    """
    if not pages:
        return []

    # Flatten pages into page-annotated blocks
    page_blocks = []
    for p in pages:
        page_num = p.get('page_number', 1)
        cleaned = p.get('cleaned_text', '').strip()
        if not cleaned:
            continue
        # Split page into paragraphs
        paragraphs = [para.strip() for para in cleaned.split('\n\n') if para.strip()]
        for para in paragraphs:
            page_blocks.append({
                "page_number": page_num,
                "text": para,
            })

    if not page_blocks:
        return []

    chunks = []
    chunk_index = 0

    current_pieces = []
    current_pages = []
    current_length = 0

    for block in page_blocks:
        block_text = block['text']
        block_page = block['page_number']

        # If a single paragraph is longer than chunk_size, split by sentences
        if len(block_text) > chunk_size:
            sentences = split_text_into_sentences(block_text)
        else:
            sentences = [block_text]

        for sentence in sentences:
            sentence_len = len(sentence)

            # Check if adding this sentence exceeds chunk_size
            if current_length > 0 and (current_length + sentence_len + 1) > chunk_size:
                # Emit current accumulated chunk
                chunk_content = " ".join(current_pieces).strip()
                p_start = min(current_pages) if current_pages else block_page
                p_end = max(current_pages) if current_pages else block_page

                chunks.append({
                    "chunk_index": chunk_index,
                    "content": chunk_content,
                    "page_start": p_start,
                    "page_end": p_end,
                    "character_count": len(chunk_content),
                    "metadata": {
                        "unit": "characters",
                        "target_chunk_size": chunk_size,
                        "overlap_size": chunk_overlap,
                        "document_title": document_title,
                        "category": category,
                        "page_start": p_start,
                        "page_end": p_end,
                    }
                })
                chunk_index += 1

                # Calculate overlap pieces from the tail of current_pieces
                overlap_pieces = []
                overlap_len = 0
                for piece in reversed(current_pieces):
                    if overlap_len + len(piece) <= chunk_overlap:
                        overlap_pieces.insert(0, piece)
                        overlap_len += len(piece) + 1
                    else:
                        break

                current_pieces = list(overlap_pieces)
                current_pages = [current_pages[-1]] if current_pages else [block_page]
                current_length = sum(len(p) for p in current_pieces) + (len(current_pieces) - 1 if current_pieces else 0)

            # Add current sentence to chunk accumulator
            current_pieces.append(sentence)
            current_pages.append(block_page)
            current_length += sentence_len + 1

    # Emit final remaining piece
    if current_pieces:
        chunk_content = " ".join(current_pieces).strip()
        if chunk_content:
            p_start = min(current_pages) if current_pages else 1
            p_end = max(current_pages) if current_pages else p_start
            chunks.append({
                "chunk_index": chunk_index,
                "content": chunk_content,
                "page_start": p_start,
                "page_end": p_end,
                "character_count": len(chunk_content),
                "metadata": {
                    "unit": "characters",
                    "target_chunk_size": chunk_size,
                    "overlap_size": chunk_overlap,
                    "document_title": document_title,
                    "category": category,
                    "page_start": p_start,
                    "page_end": p_end,
                }
            })

    return chunks

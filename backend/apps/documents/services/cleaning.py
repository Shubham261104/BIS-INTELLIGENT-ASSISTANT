import re

def clean_extracted_text(text: str) -> str:
    """
    Cleans extracted text from PDF documents while strictly preserving:
    - Indian Standards numbers (e.g. IS 10500:2012, IS 1786:2008, IS/ISO 9001)
    - Clause and sub-clause hierarchy (e.g. Clause 4.1.2, 5.3, Table 2, Annex A)
    - Units of measurement, scientific formulas, percentages (mg/L, N/mm2, kN, %, deg C)
    - Meaningful headings, bullet points, and numbered lists
    """
    if not text:
        return ""

    # 1. Remove null bytes and non-printable control characters (retain \n and \t)
    cleaned = re.sub(r'[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', text)

    # 2. Normalize Windows (\r\n) and legacy Mac (\r) line breaks to standard Unix (\n)
    cleaned = cleaned.replace('\r\n', '\n').replace('\r', '\n')

    # 3. Normalize non-breaking spaces and form-feed characters to regular space
    cleaned = cleaned.replace('\u00a0', ' ').replace('\u200b', '')

    # 4. Replace excessive horizontal spaces/tabs within lines with a single space
    cleaned = re.sub(r'[ \t]+', ' ', cleaned)

    # 5. Clean leading/trailing spaces for each line while preserving blank lines
    lines = [line.strip() for line in cleaned.split('\n')]
    cleaned = '\n'.join(lines)

    # 6. Normalize repeated line breaks (3 or more consecutive \n -> 2 \n)
    # This preserves paragraph and section breaks without excessive vertical whitespace
    cleaned = re.sub(r'\n{3,}', '\n\n', cleaned)

    return cleaned.strip()

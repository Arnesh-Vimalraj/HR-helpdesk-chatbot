from pathlib import Path
from typing import Dict, List

from services.pdf_reader import extract_document_segments


def chunk_text(text: str, chunk_size: int = 750, overlap: int = 120) -> List[str]:
    """Split text into overlapping chunks preferring sentence or line boundaries."""
    normalized = " ".join(text.split())
    if not normalized:
        return []
    if len(normalized) <= chunk_size:
        return [normalized]

    chunks: List[str] = []
    start = 0
    text_len = len(normalized)

    while start < text_len:
        end = min(start + chunk_size, text_len)
        if end < text_len:
            split_at = max(
                normalized.rfind(". ", start + chunk_size // 2, end),
                normalized.rfind("; ", start + chunk_size // 2, end),
                normalized.rfind(" ", start + chunk_size // 2, end),
            )
            if split_at > start:
                end = split_at + 1

        piece = normalized[start:end].strip()
        if piece:
            chunks.append(piece)

        if end >= text_len:
            break
        start = max(end - overlap, start + 1)

    return chunks


def process_document_to_chunks(
    document_id: int,
    filename: str,
    category: str,
    file_path: Path,
    jurisdiction: str = "Company Internal",
    source_type: str = "Internal Company Policy",
    is_company_approved: bool = False,
    version: int = 1,
) -> List[Dict]:
    """Extract text preserving page numbers and build chunk records with full metadata."""
    segments = extract_document_segments(file_path)
    chunk_records: List[Dict] = []
    global_idx = 0

    for segment in segments:
        page_num = int(segment["page"])
        sub_chunks = chunk_text(segment["text"])
        for chunk in sub_chunks:
            chunk_records.append(
                {
                    "id": f"doc_{document_id}_v{version}_chunk_{global_idx}",
                    "text": chunk,
                    "metadata": {
                        "document_id": int(document_id),
                        "document_name": filename,
                        "category": category,
                        "page": page_num,
                        "chunk_index": global_idx,
                        "jurisdiction": jurisdiction,
                        "source_type": source_type,
                        "is_company_approved": bool(is_company_approved),
                        "version": int(version),
                    },
                }
            )
            global_idx += 1

    return chunk_records

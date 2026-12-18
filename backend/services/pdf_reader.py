from pathlib import Path
from typing import Dict, List

from docx import Document as DocxDocument


def extract_pdf_pages(file_path: Path) -> List[Dict]:
    """Extract cleaned text per page using PyMuPDF, falling back to pypdf if blocked."""
    segments: List[Dict] = []

    try:
        import fitz  # PyMuPDF

        with fitz.open(str(file_path)) as doc:
            for index, page in enumerate(doc, start=1):
                text = page.get_text("text") or ""
                cleaned = "\n".join(line.strip() for line in text.splitlines() if line.strip())
                if cleaned:
                    segments.append({"page": index, "text": cleaned})
        return segments
    except (ImportError, OSError):
        from pypdf import PdfReader

        reader = PdfReader(str(file_path))
        for index, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            cleaned = "\n".join(line.strip() for line in text.splitlines() if line.strip())
            if cleaned:
                segments.append({"page": index, "text": cleaned})
        return segments


def extract_docx_sections(file_path: Path) -> List[Dict]:
    """Extract paragraphs and tables from a DOCX file into numbered page-like sections."""
    doc = DocxDocument(str(file_path))
    blocks: List[str] = []

    for para in doc.paragraphs:
        txt = para.text.strip()
        if txt:
            blocks.append(txt)

    for table in doc.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if cells:
                blocks.append(" | ".join(cells))

    if not blocks:
        return []

    segments: List[Dict] = []
    current_lines: List[str] = []
    current_len = 0
    section_num = 1
    max_section_chars = 1800

    for block in blocks:
        if current_lines and current_len + len(block) > max_section_chars:
            segments.append({"page": section_num, "text": "\n".join(current_lines)})
            section_num += 1
            current_lines = []
            current_len = 0
        current_lines.append(block)
        current_len += len(block) + 1

    if current_lines:
        segments.append({"page": section_num, "text": "\n".join(current_lines)})

    return segments


def extract_document_segments(file_path: Path) -> List[Dict]:
    """Dispatch extraction based on file extension (.pdf or .docx)."""
    suffix = file_path.suffix.lower()
    if suffix == ".pdf":
        return extract_pdf_pages(file_path)
    if suffix == ".docx":
        return extract_docx_sections(file_path)
    raise ValueError(f"Unsupported document format: {suffix}")

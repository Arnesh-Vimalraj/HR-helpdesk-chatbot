from datetime import datetime, timezone
from pathlib import Path
import re
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from config import settings
from database.constants import (
    HR_CATEGORIES,
    JURISDICTION_OPTIONS,
    SOURCE_TYPE_OPTIONS,
    infer_jurisdiction_and_source,
    normalize_category,
)
from database.db import get_db
from database.models import Admin, Document
from database.seed import compute_checksum
from services.auth_service import get_current_admin
from services.document_processor import process_document_to_chunks
from services.vector_store import (
    add_document_chunks,
    delete_document_vectors,
    update_document_chunk_metadata,
)

router = APIRouter(prefix="/api/documents", tags=["Documents"])

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


def _sanitize_filename(filename: str) -> str:
    base = Path(filename).name
    sanitized = re.sub(r"[^A-Za-z0-9._-]", "_", base)
    return sanitized or "hr_document.pdf"


def _format_size(num_bytes: int) -> str:
    if num_bytes >= 1024 * 1024:
        return f"{num_bytes / (1024 * 1024):.1f} MB"
    return f"{max(1, round(num_bytes / 1024, 1))} KB"


def _serialize_doc(doc: Document) -> dict:
    return {
        "id": doc.id,
        "title": doc.title,
        "filename": doc.filename,
        "category": doc.category,
        "description": doc.description,
        "file_size": doc.file_size,
        "upload_date": doc.upload_date.strftime("%b %d, %Y") if doc.upload_date else "",
        "upload_iso": doc.upload_date.isoformat() if doc.upload_date else "",
        "status": doc.status,
        "indexing_status": doc.indexing_status or "Indexed",
        "chunks_count": int(doc.chunks_count or 0),
        "indexing_error": doc.indexing_error,
        "jurisdiction": doc.jurisdiction or "Company Internal",
        "source_type": doc.source_type or "Internal Company Policy",
        "is_company_approved": bool(doc.is_company_approved),
        "version": int(doc.version or 1),
    }


def _validate_and_read_upload(file: UploadFile) -> tuple[str, str, bytes]:
    if not file.filename:
        raise HTTPException(status_code=400, detail="A document file is required.")

    safe_name = _sanitize_filename(file.filename)
    ext = Path(safe_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Only PDF and DOCX files are allowed.",
        )

    content = file.file.read()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size limit of {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    return safe_name, ext, content


def _validate_category(category: str) -> str:
    normalized = normalize_category(category)
    if normalized not in HR_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid category '{category}'. Allowed categories: {', '.join(HR_CATEGORIES)}.",
        )
    return normalized


@router.get("")
def list_documents(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    query = db.query(Document).order_by(Document.upload_date.desc(), Document.id.desc())
    if category and category.lower() != "all":
        norm_cat = normalize_category(category)
        query = query.filter(Document.category == norm_cat)

    docs = query.all()
    if search:
        term = search.strip().lower()
        docs = [
            d
            for d in docs
            if term in d.title.lower()
            or term in d.filename.lower()
            or term in d.category.lower()
            or term in (d.jurisdiction or "").lower()
            or term in (d.source_type or "").lower()
            or term in (d.description or "").lower()
        ]
    return {
        "documents": [_serialize_doc(d) for d in docs],
        "categories": HR_CATEGORIES,
        "jurisdictions": JURISDICTION_OPTIONS,
        "source_types": SOURCE_TYPE_OPTIONS,
    }


@router.get("/{doc_id}")
def get_document(
    doc_id: int,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return _serialize_doc(doc)


@router.post("/upload", status_code=status.HTTP_201_CREATED)
def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    category: str = Form(...),
    description: str = Form(""),
    jurisdiction: Optional[str] = Form(default=None),
    source_type: Optional[str] = Form(default=None),
    is_company_approved: Optional[bool] = Form(default=None),
    replace_id: Optional[int] = Form(default=None),
    replace_existing: bool = Form(default=False),
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    clean_title = title.strip()
    clean_desc = description.strip()
    if not clean_title:
        raise HTTPException(status_code=400, detail="Document title is required.")
    clean_category = _validate_category(category)

    safe_name, ext, content = _validate_and_read_upload(file)
    checksum = compute_checksum(content)

    resolved_jurisdiction, resolved_source_type, default_approved = infer_jurisdiction_and_source(
        safe_name, clean_title, jurisdiction, source_type
    )
    approved_flag = (
        bool(is_company_approved)
        if is_company_approved is not None
        else default_approved
    )

    # Identify target document if replacing, otherwise prevent duplicates
    existing_doc: Optional[Document] = None
    if replace_id is not None:
        existing_doc = db.query(Document).filter(Document.id == replace_id).first()
        if not existing_doc:
            raise HTTPException(status_code=404, detail="Target document to replace was not found.")
    else:
        same_checksum = db.query(Document).filter(Document.checksum == checksum).first()
        if same_checksum and not replace_existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"Duplicate document rejected: '{same_checksum.filename}' with identical "
                    f"content already exists in '{same_checksum.category}' (v{same_checksum.version})."
                ),
            )

        same_name_or_title = (
            db.query(Document)
            .filter(
                Document.category == clean_category,
                (Document.filename == safe_name) | (Document.title == clean_title),
            )
            .first()
        )
        if same_name_or_title:
            if not replace_existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=(
                        f"Duplicate document rejected: '{same_name_or_title.filename}' already "
                        f"exists in '{clean_category}'. Edit the existing document or enable Replace."
                    ),
                )
            existing_doc = same_name_or_title

    upload_dir = settings.resolved_upload_dir
    upload_dir.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}_{safe_name}"
    dest_path = upload_dir / stored_name
    dest_path.write_bytes(content)

    if existing_doc:
        old_path = Path(existing_doc.file_path)
        # Remove old version vectors BEFORE indexing the replacement so versions never mix
        delete_document_vectors(existing_doc.id)

        existing_doc.title = clean_title
        existing_doc.filename = safe_name
        existing_doc.category = clean_category
        existing_doc.description = clean_desc
        existing_doc.file_path = str(dest_path)
        existing_doc.file_size = _format_size(len(content))
        existing_doc.upload_date = datetime.now(timezone.utc)
        existing_doc.status = "Published"
        existing_doc.indexing_status = "Indexing"
        existing_doc.indexing_error = None
        existing_doc.jurisdiction = resolved_jurisdiction
        existing_doc.source_type = resolved_source_type
        existing_doc.is_company_approved = approved_flag
        existing_doc.version = int(existing_doc.version or 1) + 1
        existing_doc.checksum = checksum
        db.commit()
        db.refresh(existing_doc)
        doc_record = existing_doc
        if old_path.exists() and old_path != dest_path:
            old_path.unlink(missing_ok=True)
    else:
        doc_record = Document(
            title=clean_title,
            filename=safe_name,
            category=clean_category,
            description=clean_desc,
            file_path=str(dest_path),
            file_size=_format_size(len(content)),
            status="Published",
            indexing_status="Indexing",
            chunks_count=0,
            jurisdiction=resolved_jurisdiction,
            source_type=resolved_source_type,
            is_company_approved=approved_flag,
            version=1,
            checksum=checksum,
        )
        db.add(doc_record)
        db.commit()
        db.refresh(doc_record)

    try:
        chunks = process_document_to_chunks(
            document_id=doc_record.id,
            filename=doc_record.filename,
            category=doc_record.category,
            file_path=dest_path,
            jurisdiction=doc_record.jurisdiction,
            source_type=doc_record.source_type,
            is_company_approved=bool(doc_record.is_company_approved),
            version=int(doc_record.version),
        )
        if not chunks:
            raise ValueError("No readable text could be extracted from the uploaded file.")
        indexed_count = add_document_chunks(chunks)
        doc_record.chunks_count = indexed_count
        doc_record.indexing_status = "Indexed"
        doc_record.indexing_error = None
        db.commit()
        db.refresh(doc_record)
    except Exception as exc:
        delete_document_vectors(doc_record.id)
        dest_path.unlink(missing_ok=True)
        if existing_doc is None:
            db.delete(doc_record)
            db.commit()
        else:
            doc_record.indexing_status = "Failed"
            doc_record.chunks_count = 0
            doc_record.indexing_error = str(exc)
            db.commit()
        raise HTTPException(
            status_code=400,
            detail=f"Failed to process document ({ext.lstrip('.')}): {exc}",
        ) from exc

    return {
        "status": "success",
        "chunks_indexed": indexed_count,
        "document": _serialize_doc(doc_record),
    }


@router.put("/{doc_id}")
def update_document(
    doc_id: int,
    title: str = Form(...),
    category: str = Form(...),
    description: str = Form(""),
    jurisdiction: Optional[str] = Form(default=None),
    source_type: Optional[str] = Form(default=None),
    is_company_approved: Optional[bool] = Form(default=None),
    file: Optional[UploadFile] = File(default=None),
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    clean_title = title.strip()
    clean_desc = description.strip()
    if not clean_title:
        raise HTTPException(status_code=400, detail="Document title is required.")
    clean_category = _validate_category(category)

    resolved_jurisdiction, resolved_source_type, _default_approved = infer_jurisdiction_and_source(
        file.filename if (file and file.filename) else doc.filename,
        clean_title,
        jurisdiction or doc.jurisdiction,
        source_type or doc.source_type,
    )
    approved_flag = (
        bool(is_company_approved)
        if is_company_approved is not None
        else bool(doc.is_company_approved)
    )

    if file is not None and file.filename:
        safe_name, _ext, content = _validate_and_read_upload(file)
        new_checksum = compute_checksum(content)

        # Prevent duplicate content matching a different document
        dup = (
            db.query(Document)
            .filter(Document.checksum == new_checksum, Document.id != doc.id)
            .first()
        )
        if dup:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Another document ('{dup.filename}') already has this identical file content.",
            )

        upload_dir = settings.resolved_upload_dir
        upload_dir.mkdir(parents=True, exist_ok=True)
        stored_name = f"{uuid.uuid4().hex}_{safe_name}"
        dest_path = upload_dir / stored_name
        dest_path.write_bytes(content)

        old_path = Path(doc.file_path)
        delete_document_vectors(doc.id)

        doc.filename = safe_name
        doc.file_path = str(dest_path)
        doc.file_size = _format_size(len(content))
        doc.checksum = new_checksum
        doc.version = int(doc.version or 1) + 1
        doc.upload_date = datetime.now(timezone.utc)
        if old_path.exists() and old_path != dest_path:
            old_path.unlink(missing_ok=True)

        doc.title = clean_title
        doc.category = clean_category
        doc.description = clean_desc
        doc.jurisdiction = resolved_jurisdiction
        doc.source_type = resolved_source_type
        doc.is_company_approved = approved_flag
        doc.status = "Published"
        doc.indexing_status = "Indexing"
        doc.indexing_error = None
        db.commit()
        db.refresh(doc)

        chunks = process_document_to_chunks(
            document_id=doc.id,
            filename=doc.filename,
            category=doc.category,
            file_path=dest_path,
            jurisdiction=doc.jurisdiction,
            source_type=doc.source_type,
            is_company_approved=bool(doc.is_company_approved),
            version=int(doc.version),
        )
        indexed_count = add_document_chunks(chunks)
        doc.chunks_count = indexed_count
        doc.indexing_status = "Indexed" if indexed_count > 0 else "Failed"
        db.commit()
        db.refresh(doc)
    else:
        doc.title = clean_title
        doc.category = clean_category
        doc.description = clean_desc
        doc.jurisdiction = resolved_jurisdiction
        doc.source_type = resolved_source_type
        doc.is_company_approved = approved_flag
        db.commit()
        db.refresh(doc)

        updated_count = update_document_chunk_metadata(
            document_id=doc.id,
            updates={
                "category": doc.category,
                "jurisdiction": doc.jurisdiction,
                "source_type": doc.source_type,
                "is_company_approved": bool(doc.is_company_approved),
                "version": int(doc.version or 1),
            },
        )
        if updated_count > 0 and doc.chunks_count != updated_count:
            doc.chunks_count = updated_count
            doc.indexing_status = "Indexed"
            db.commit()
            db.refresh(doc)

    return {"status": "success", "document": _serialize_doc(doc)}


@router.delete("/{doc_id}")
def delete_document(
    doc_id: int,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    delete_document_vectors(doc.id)
    file_path = Path(doc.file_path)
    if file_path.exists():
        file_path.unlink(missing_ok=True)

    db.delete(doc)
    db.commit()
    return {"status": "success", "message": "Document and its vectors deleted."}

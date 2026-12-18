import hashlib
from pathlib import Path
from sqlalchemy.orm import Session

from config import settings
from database.constants import infer_jurisdiction_and_source, normalize_category
from database.models import Admin, Document, FAQ
from services.auth_service import hash_password


CATEGORY_FILTER_MAP = {
    "Employee Handbook": "onboarding",
    "Leave Policy": "leave",
    "Leave Policies": "leave",
    "Workplace Complaints and POSH": "complaint",
    "Complaint Procedures": "complaint",
    "Payroll and Tax Information": "payroll",
    "Payroll Information": "payroll",
    "Holidays": "holidays",
    "Employee Benefits and Insurance": "benefits",
    "Employee Benefits": "benefits",
    "Working Hours and Attendance": "hours",
    "Working Hours": "hours",
    "Joining and Resignation": "onboarding",
    "Joining Procedures": "onboarding",
    "General HR Policies": "leave",
}

INITIAL_FAQS = [
    {
        "question": "How many annual leave days do employees receive?",
        "answer": (
            "Full-time employees receive 20 days of Annual Leave per year, accrued monthly, "
            "plus 12 Casual Leave days and 10 Sick Leave days."
        ),
        "category": "Leave Policy",
        "filter_key": "leave",
        "popular": True,
    },
    {
        "question": "What are the core collaboration hours for hybrid teams?",
        "answer": (
            "Core collaboration hours are 10:00 AM to 4:00 PM Monday through Friday, "
            "during which all team members should be reachable for meetings."
        ),
        "category": "Working Hours and Attendance",
        "filter_key": "hours",
        "popular": False,
    },
    {
        "question": "How do I claim my annual $1,200 learning & training stipend?",
        "answer": (
            "Get manager approval for the course or certification, then upload the invoice "
            "in the Benefits Portal before the 25th of the month."
        ),
        "category": "Employee Benefits and Insurance",
        "filter_key": "benefits",
        "popular": False,
    },
    {
        "question": "Where do new hires pick up their office ID badge and laptop?",
        "answer": (
            "Visit Building A Reception at 9:00 AM on your first day for badge issuance, "
            "followed by IT onboarding in Suite 210."
        ),
        "category": "Joining and Resignation",
        "filter_key": "onboarding",
        "popular": False,
    },
]


def _backfill_existing_documents(db: Session) -> None:
    """Backfill chunk counts and jurisdiction metadata for pre-existing DB rows."""
    from services.vector_store import count_document_vectors, update_document_chunk_metadata

    docs = db.query(Document).all()
    changed = False
    for doc in docs:
        chunk_count = count_document_vectors(doc.id)
        if doc.chunks_count != chunk_count:
            doc.chunks_count = chunk_count
            doc.indexing_status = "Indexed" if chunk_count > 0 else "Pending"
            changed = True

        inferred_j, inferred_st, _default_approved = infer_jurisdiction_and_source(
            doc.filename, doc.title
        )
        if doc.jurisdiction == "Company Internal" and inferred_j != "Company Internal":
            doc.jurisdiction = inferred_j
            doc.source_type = inferred_st
            doc.is_company_approved = False
            changed = True

        normalized_cat = normalize_category(doc.category)
        if normalized_cat != doc.category:
            doc.category = normalized_cat
            changed = True

        if chunk_count > 0:
            update_document_chunk_metadata(
                document_id=doc.id,
                updates={
                    "category": doc.category,
                    "jurisdiction": doc.jurisdiction,
                    "source_type": doc.source_type,
                    "is_company_approved": bool(doc.is_company_approved),
                    "version": int(doc.version or 1),
                },
            )
    if changed:
        db.commit()


def seed_database(db: Session) -> None:
    """Seed default administrator account and initial HR FAQs if empty."""
    existing_admin = (
        db.query(Admin)
        .filter(
            (Admin.email == settings.DEFAULT_ADMIN_EMAIL)
            | (Admin.username == settings.DEFAULT_ADMIN_USERNAME)
        )
        .first()
    )
    if not existing_admin:
        admin = Admin(
            username=settings.DEFAULT_ADMIN_USERNAME,
            email=settings.DEFAULT_ADMIN_EMAIL,
            password_hash=hash_password(settings.DEFAULT_ADMIN_PASSWORD),
            full_name=settings.DEFAULT_ADMIN_NAME,
            role=settings.DEFAULT_ADMIN_ROLE,
            unanswered_alerts=True,
            doc_indexing_alerts=True,
        )
        db.add(admin)
        db.commit()

    if db.query(FAQ).count() == 0:
        for item in INITIAL_FAQS:
            db.add(FAQ(**item))
        db.commit()

    _backfill_existing_documents(db)


def compute_checksum(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def ensure_runtime_dirs() -> None:
    db_url = settings.resolved_database_url
    if db_url.startswith("sqlite:///") and db_url != "sqlite:///:memory:":
        db_file = Path(db_url.replace("sqlite:///", "", 1))
        if db_file.parent:
            db_file.parent.mkdir(parents=True, exist_ok=True)
    Path(settings.resolved_upload_dir).mkdir(parents=True, exist_ok=True)
    Path(settings.resolved_chroma_dir).mkdir(parents=True, exist_ok=True)

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.db import get_db
from database.models import Admin, FAQ
from database.seed import CATEGORY_FILTER_MAP
from services.auth_service import get_current_admin

router = APIRouter(prefix="/api/faqs", tags=["FAQs"])


class FaqPayload(BaseModel):
    question: str = Field(..., min_length=3, max_length=1000)
    answer: str = Field(..., min_length=3, max_length=5000)
    category: str = Field(..., min_length=2, max_length=120)
    popular: Optional[bool] = False


def _serialize_faq(faq: FAQ) -> dict:
    return {
        "id": faq.id,
        "question": faq.question,
        "answer": faq.answer,
        "category": faq.category,
        "filter_key": faq.filter_key,
        "popular": faq.popular,
        "created_date": faq.created_at.strftime("%b %d, %Y") if faq.created_at else "",
        "updated_at": faq.updated_at.isoformat() if faq.updated_at else "",
    }


@router.get("")
def list_faqs(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(FAQ).order_by(FAQ.created_at.desc(), FAQ.id.desc())
    if category and category.lower() != "all":
        cat_lower = category.lower()
        faqs = [
            f
            for f in query.all()
            if f.category.lower() == cat_lower or f.filter_key.lower() == cat_lower
        ]
    else:
        faqs = query.all()

    if search:
        term = search.strip().lower()
        faqs = [
            f
            for f in faqs
            if term in f.question.lower()
            or term in f.answer.lower()
            or term in f.category.lower()
        ]

    return {"faqs": [_serialize_faq(f) for f in faqs]}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_faq(
    payload: FaqPayload,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    clean_category = payload.category.strip()
    filter_key = CATEGORY_FILTER_MAP.get(clean_category, "leave")
    faq = FAQ(
        question=payload.question.strip(),
        answer=payload.answer.strip(),
        category=clean_category,
        filter_key=filter_key,
        popular=bool(payload.popular),
    )
    db.add(faq)
    db.commit()
    db.refresh(faq)
    return {"status": "success", "faq": _serialize_faq(faq)}


@router.put("/{faq_id}")
def update_faq(
    faq_id: int,
    payload: FaqPayload,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    faq = db.query(FAQ).filter(FAQ.id == faq_id).first()
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found.")

    clean_category = payload.category.strip()
    faq.question = payload.question.strip()
    faq.answer = payload.answer.strip()
    faq.category = clean_category
    faq.filter_key = CATEGORY_FILTER_MAP.get(clean_category, faq.filter_key)
    if payload.popular is not None:
        faq.popular = payload.popular

    db.commit()
    db.refresh(faq)
    return {"status": "success", "faq": _serialize_faq(faq)}


@router.delete("/{faq_id}")
def delete_faq(
    faq_id: int,
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    faq = db.query(FAQ).filter(FAQ.id == faq_id).first()
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found.")
    db.delete(faq)
    db.commit()
    return {"status": "success", "message": "FAQ deleted."}

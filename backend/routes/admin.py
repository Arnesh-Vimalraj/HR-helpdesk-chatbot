from collections import Counter
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.db import get_db
from database.models import Admin, ChatHistory, Document, FAQ, Feedback
from services.auth_service import get_current_admin, hash_password, verify_password

router = APIRouter(prefix="/api/admin", tags=["Admin"])


class SettingsUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    email: str = Field(..., min_length=3, max_length=255)
    unanswered_alerts: bool = True
    doc_indexing_alerts: bool = True


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)


def _compute_feedback_stats(db: Session) -> tuple[int, int, float]:
    feedbacks = db.query(Feedback).all()
    helpful = sum(1 for f in feedbacks if f.rating == "helpful")
    not_helpful = sum(1 for f in feedbacks if f.rating == "not-helpful")
    total = helpful + not_helpful
    pct = round((helpful / total) * 100, 1) if total > 0 else 100.0
    return helpful, not_helpful, pct


def _build_last_7_days_activity(chats: list[ChatHistory]) -> list[dict]:
    now = datetime.now(timezone.utc).date()
    counts_by_date: Counter = Counter()
    for chat in chats:
        if chat.created_at:
            counts_by_date[chat.created_at.date()] += 1

    series = []
    for offset in range(6, -1, -1):
        day_date = now - timedelta(days=offset)
        series.append(
            {
                "label": day_date.strftime("%a"),
                "count": counts_by_date.get(day_date, 0),
            }
        )
    return series


@router.get("/dashboard")
def get_admin_dashboard(
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    docs = db.query(Document).order_by(Document.upload_date.desc(), Document.id.desc()).all()
    faqs = db.query(FAQ).all()
    chats = db.query(ChatHistory).order_by(ChatHistory.created_at.desc(), ChatHistory.id.desc()).all()
    helpful, not_helpful, helpful_pct = _compute_feedback_stats(db)

    question_counts = Counter(c.question.strip() for c in chats if c.question)
    top_questions = [
        {"question": q, "hits": count}
        for q, count in question_counts.most_common(4)
    ]

    daily_activity = _build_last_7_days_activity(chats)
    avg_per_day = round(sum(d["count"] for d in daily_activity) / 7)

    return {
        "total_documents": len(docs),
        "total_faqs": len(faqs),
        "total_questions": len(chats),
        "helpful_percentage": helpful_pct,
        "helpful_count": helpful,
        "not_helpful_count": not_helpful,
        "avg_per_day": avg_per_day,
        "daily_activity": daily_activity,
        "top_questions": top_questions,
        "recent_documents": [
            {
                "id": d.id,
                "title": d.title,
                "filename": d.filename,
                "category": d.category,
                "upload_date": d.upload_date.strftime("%b %d, %Y") if d.upload_date else "",
                "status": d.status,
            }
            for d in docs[:5]
        ],
    }


@router.get("/analytics")
def get_chatbot_analytics(
    db: Session = Depends(get_db),
    _admin: Admin = Depends(get_current_admin),
):
    chats = db.query(ChatHistory).order_by(ChatHistory.created_at.desc(), ChatHistory.id.desc()).all()
    helpful, not_helpful, helpful_pct = _compute_feedback_stats(db)
    unanswered_count = sum(1 for c in chats if not c.is_answered)

    # Map each chat ID to its latest feedback rating
    feedback_by_chat = {}
    for fb in db.query(Feedback).order_by(Feedback.created_at.asc()).all():
        feedback_by_chat[fb.chat_id] = fb.rating

    daily_usage = _build_last_7_days_activity(chats)

    # Weekly usage across last 7 weeks
    now = datetime.now(timezone.utc).date()
    weekly_usage = []
    for w_idx in range(6, -1, -1):
        start_d = now - timedelta(days=(w_idx + 1) * 7)
        end_d = now - timedelta(days=w_idx * 7)
        count = sum(
            1
            for c in chats
            if c.created_at and start_d < c.created_at.date() <= end_d
        )
        weekly_usage.append({"label": f"W{7 - w_idx}", "count": count})

    # Topic breakdown based on keyword classification
    topic_counts = Counter()
    for c in chats:
        q = (c.question or "").lower()
        if "leave" in q or "sick" in q or "casual" in q:
            topic_counts["Leave Policy"] += 1
        elif "hour" in q or "shift" in q or "break" in q:
            topic_counts["Working Hours"] += 1
        elif "benefit" in q or "insurance" in q or "stipend" in q:
            topic_counts["Benefits"] += 1
        elif "payroll" in q or "salary" in q or "payslip" in q or "tax" in q:
            topic_counts["Payroll"] += 1
        else:
            topic_counts["General HR"] += 1

    total_chats = max(len(chats), 1)
    topics = [
        {"topic": name, "percentage": round((cnt / total_chats) * 100)}
        for name, cnt in topic_counts.most_common(4)
    ]

    recent_activity = []
    for c in chats[:10]:
        fb = feedback_by_chat.get(c.id)
        if not c.is_answered:
            badge = "Unanswered"
        elif fb == "not-helpful":
            badge = "Not Helpful"
        else:
            badge = "Helpful"
        recent_activity.append(
            {
                "id": c.id,
                "question": c.question,
                "matched_policy": c.source_document or "No exact match found",
                "timestamp": c.created_at.strftime("%b %d, %I:%M %p") if c.created_at else "",
                "status": badge,
            }
        )

    return {
        "total_questions": len(chats),
        "helpful_percentage": helpful_pct,
        "helpful_count": helpful,
        "not_helpful_count": not_helpful,
        "unanswered_count": unanswered_count,
        "avg_response_time": "1.2s",
        "daily_usage": daily_usage,
        "weekly_usage": weekly_usage,
        "topics": topics,
        "recent_activity": recent_activity,
    }


@router.get("/settings")
def get_admin_settings(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    return {
        "full_name": current_admin.full_name,
        "email": current_admin.email,
        "role": current_admin.role,
        "unanswered_alerts": current_admin.unanswered_alerts,
        "doc_indexing_alerts": current_admin.doc_indexing_alerts,
        "total_documents": db.query(Document).count(),
        "total_faqs": db.query(FAQ).count(),
        "version": "HR Help Desk v2.4.0",
    }


@router.put("/settings")
def update_admin_settings(
    payload: SettingsUpdateRequest,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    new_email = payload.email.strip().lower()
    conflict = (
        db.query(Admin)
        .filter(Admin.email == new_email, Admin.id != current_admin.id)
        .first()
    )
    if conflict:
        raise HTTPException(status_code=400, detail="Email is already used by another admin.")

    current_admin.full_name = payload.full_name.strip()
    current_admin.email = new_email
    current_admin.unanswered_alerts = payload.unanswered_alerts
    current_admin.doc_indexing_alerts = payload.doc_indexing_alerts
    db.commit()
    db.refresh(current_admin)

    return {
        "status": "success",
        "full_name": current_admin.full_name,
        "email": current_admin.email,
        "role": current_admin.role,
        "unanswered_alerts": current_admin.unanswered_alerts,
        "doc_indexing_alerts": current_admin.doc_indexing_alerts,
    }


@router.post("/change-password")
def change_admin_password(
    payload: PasswordChangeRequest,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
):
    if not verify_password(payload.current_password, current_admin.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    current_admin.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"status": "success", "message": "Password updated successfully."}

from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.db import get_db
from database.models import ChatHistory, Feedback

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])


class FeedbackRequest(BaseModel):
    chat_id: int
    rating: Literal["helpful", "not-helpful"]
    comments: Optional[str] = Field(default=None, max_length=1000)


@router.post("", status_code=status.HTTP_201_CREATED)
def submit_feedback(payload: FeedbackRequest, db: Session = Depends(get_db)):
    chat = db.query(ChatHistory).filter(ChatHistory.id == payload.chat_id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat entry not found.")

    feedback = Feedback(
        chat_id=payload.chat_id,
        rating=payload.rating,
        comments=payload.comments.strip() if payload.comments else None,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return {
        "status": "success",
        "feedback_id": feedback.id,
        "chat_id": feedback.chat_id,
        "rating": feedback.rating,
    }

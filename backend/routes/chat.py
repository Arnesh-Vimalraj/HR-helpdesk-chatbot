import json
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, Header, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ai_engine.rag import answer_hr_question
from database.db import get_db
from database.models import ChatHistory

router = APIRouter(prefix="/api/chat", tags=["Chatbot"])


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)
    session_id: Optional[str] = Field(default=None, max_length=128)


@router.post("")
def ask_chatbot(
    payload: ChatRequest,
    x_session_id: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    question = payload.question.strip()
    session_id = (payload.session_id or x_session_id or str(uuid.uuid4())).strip()

    result = answer_hr_question(question=question, db=db)
    sources = result["sources"]
    primary_source = sources[0]["document"] if sources else None

    chat_row = ChatHistory(
        session_id=session_id,
        question=question,
        answer=result["answer"],
        source_document=primary_source,
        sources_json=json.dumps(sources),
        is_answered=result["is_answered"],
    )
    db.add(chat_row)
    db.commit()
    db.refresh(chat_row)

    return {
        "chat_id": chat_row.id,
        "session_id": session_id,
        "answer": result["answer"],
        "sources": sources,
        "status": result["status"],
        "error_code": result.get("error_code"),
    }


@router.get("/history")
def get_chat_history(
    session_id: Optional[str] = Query(default=None),
    x_session_id: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    # Strictly scope chat history to the caller's own session_id
    target_session = (session_id or x_session_id or "").strip()
    if not target_session:
        return {"session_id": "", "history": []}

    rows = (
        db.query(ChatHistory)
        .filter(ChatHistory.session_id == target_session)
        .order_by(ChatHistory.created_at.asc(), ChatHistory.id.asc())
        .all()
    )

    history = []
    for row in rows:
        try:
            sources = json.loads(row.sources_json or "[]")
        except ValueError:
            sources = []
        history.append(
            {
                "id": row.id,
                "question": row.question,
                "answer": row.answer,
                "source_document": row.source_document,
                "sources": sources,
                "created_at": row.created_at.strftime("%I:%M %p").lstrip("0")
                if row.created_at
                else "",
            }
        )
    return {"session_id": target_session, "history": history}

from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from database.db import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(150), nullable=False, default="HR Administrator")
    role = Column(String(150), nullable=False, default="HR Operations Lead")
    unanswered_alerts = Column(Boolean, nullable=False, default=True)
    doc_indexing_alerts = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=False)
    category = Column(String(120), nullable=False, index=True)
    description = Column(Text, nullable=False, default="")
    file_path = Column(String(500), nullable=False)
    file_size = Column(String(64), nullable=False, default="0 KB")
    upload_date = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    status = Column(String(50), nullable=False, default="Published")
    indexing_status = Column(String(50), nullable=False, default="Indexed")
    chunks_count = Column(Integer, nullable=False, default=0)
    indexing_error = Column(Text, nullable=True)
    jurisdiction = Column(String(80), nullable=False, default="Company Internal")
    source_type = Column(String(80), nullable=False, default="Internal Company Policy")
    is_company_approved = Column(Boolean, nullable=False, default=False)
    version = Column(Integer, nullable=False, default=1)
    checksum = Column(String(64), nullable=False, index=True)


class FAQ(Base):
    __tablename__ = "faqs"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    category = Column(String(120), nullable=False, index=True)
    filter_key = Column(String(64), nullable=False, default="leave")
    popular = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now)


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(128), nullable=False, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    source_document = Column(String(255), nullable=True)
    sources_json = Column(Text, nullable=False, default="[]")
    is_answered = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)

    feedbacks = relationship(
        "Feedback",
        back_populates="chat",
        cascade="all, delete-orphan",
    )


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    chat_id = Column(
        Integer,
        ForeignKey("chat_history.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    rating = Column(String(32), nullable=False)  # "helpful" | "not-helpful"
    comments = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)

    chat = relationship("ChatHistory", back_populates="feedbacks")

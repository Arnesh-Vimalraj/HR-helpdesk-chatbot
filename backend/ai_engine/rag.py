import logging
import re
from typing import Dict, List
from sqlalchemy.orm import Session

from ai_engine.gemini import GeminiServiceError, generate_gemini_answer
from ai_engine.prompts import SYSTEM_PROMPT, build_rag_user_prompt
from database.models import FAQ
from services.vector_store import search_similar_chunks

logger = logging.getLogger(__name__)


MIN_VECTOR_SIMILARITY = 0.22
FALLBACK_MESSAGE = (
    "I could not find verified information about this in the uploaded HR documents or FAQs. "
    "Please contact the HR Support Desk at hr-support@company.com for accurate guidance."
)


def _find_matching_faqs(question: str, db: Session, limit: int = 3) -> List[Dict]:
    tokens = [
        t
        for t in re.findall(r"[a-z0-9]+", question.lower())
        if len(t) > 2
        and t
        not in {
            "the", "and", "for", "are", "what", "when", "how", "can",
            "does", "with", "about", "there", "company", "policy",
        }
    ]
    if not tokens:
        return []

    faqs = db.query(FAQ).all()
    scored: List[Dict] = []
    for faq in faqs:
        haystack = f"{faq.question} {faq.answer} {faq.category}".lower()
        hits = sum(1 for tok in tokens if tok in haystack)
        if hits > 0:
            score = hits / max(len(tokens), 1)
            if score >= 0.34 or hits >= 2:
                scored.append(
                    {
                        "id": faq.id,
                        "question": faq.question,
                        "answer": faq.answer,
                        "category": faq.category,
                        "score": score,
                    }
                )
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:limit]


def answer_hr_question(question: str, db: Session) -> Dict:
    """Run full RAG retrieval + Gemini generation with jurisdiction awareness & citations."""
    chunks = search_similar_chunks(question, top_k=5)
    relevant_chunks = [c for c in chunks if c["similarity"] >= MIN_VECTOR_SIMILARITY]
    matching_faqs = _find_matching_faqs(question, db, limit=3)

    if not relevant_chunks and not matching_faqs:
        return {
            "answer": FALLBACK_MESSAGE,
            "sources": [],
            "status": "fallback",
            "is_answered": False,
        }

    context_parts: List[str] = []
    sources: List[Dict] = []
    seen_sources: set[tuple] = set()

    for chunk in relevant_chunks:
        doc_name = chunk["document_name"]
        page = int(chunk["page"])
        approved_label = "Yes" if chunk.get("is_company_approved") else "No"
        context_parts.append(
            f"[Document: {doc_name} | Page: {page} | Category: {chunk['category']} | "
            f"Jurisdiction: {chunk.get('jurisdiction', 'Company Internal')} | "
            f"Source Type: {chunk.get('source_type', 'Internal Company Policy')} | "
            f"Approved Company Policy: {approved_label} | Version: v{chunk.get('version', 1)}]\n"
            f"{chunk['text']}"
        )
        key = (doc_name, page)
        if key not in seen_sources:
            seen_sources.add(key)
            sources.append(
                {
                    "document": doc_name,
                    "page": page,
                    "category": chunk["category"],
                    "jurisdiction": chunk.get("jurisdiction", "Company Internal"),
                    "source_type": chunk.get("source_type", "Internal Company Policy"),
                    "is_company_approved": bool(chunk.get("is_company_approved", False)),
                    "version": int(chunk.get("version", 1)),
                }
            )

    for faq in matching_faqs:
        context_parts.append(
            f"[Administrator Verified FAQ | Category: {faq['category']} | "
            f"Jurisdiction: Company Internal | Approved Company Policy: Yes]\n"
            f"Q: {faq['question']}\nA: {faq['answer']}"
        )
        key = ("HR_FAQ_Database", faq["id"])
        if key not in seen_sources:
            seen_sources.add(key)
            sources.append(
                {
                    "document": f"HR FAQ ({faq['category']})",
                    "page": 1,
                    "category": faq["category"],
                    "jurisdiction": "Company Internal",
                    "source_type": "Administrator Verified FAQ",
                    "is_company_approved": True,
                    "version": 1,
                }
            )

    context_blob = "\n\n---\n\n".join(context_parts)
    user_prompt = build_rag_user_prompt(question=question, context_blocks=context_blob)

    try:
        answer = generate_gemini_answer(SYSTEM_PROMPT, user_prompt)
        return {
            "answer": answer,
            "sources": sources,
            "status": "success",
            "is_answered": True,
        }
    except GeminiServiceError as exc:
        logger.warning(
            "RAG generation failed (error_code=%s); suppressing citations for failed answer.",
            exc.error_code,
        )
        return {
            "answer": exc.user_message,
            "sources": [],
            "status": "ai_unavailable",
            "error_code": exc.error_code,
            "is_answered": False,
        }

import io
import os
from pathlib import Path
import sys

from docx import Document as DocxDocument
from fastapi.testclient import TestClient
import pytest

# Ensure backend directory is importable regardless of cwd
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Use isolated test DB, upload dir, and vector store before importing app
TEST_DIR = BACKEND_DIR / "tests" / "_tmp_runtime"
TEST_DIR.mkdir(parents=True, exist_ok=True)
os.environ["DATABASE_URL"] = f"sqlite:///{(TEST_DIR / 'test_hr.db').as_posix()}"
os.environ["UPLOAD_DIR"] = str(TEST_DIR / "uploads")
os.environ["CHROMA_PERSIST_DIR"] = str(TEST_DIR / "vector_db")

from config import settings  # noqa: E402
from main import app  # noqa: E402


def _make_pdf_bytes(text_pages: list[str]) -> bytes:
    """Create a valid multi-page PDF in pure Python without requiring C extensions."""
    objects: list[bytes] = []

    # Object 1: Catalog, Object 2: Pages, Object 3: Font
    page_ids = []
    next_id = 4
    page_entries = []
    for text in text_pages:
        page_id = next_id
        content_id = next_id + 1
        next_id += 2
        page_ids.append(page_id)
        escaped = (
            text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        )
        stream_data = f"BT /F1 12 Tf 72 720 Td ({escaped}) Tj ET".encode("latin-1")
        page_entries.append((page_id, content_id, stream_data))

    kids_str = " ".join(f"{pid} 0 R" for pid in page_ids)
    objects.append(b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    objects.append(
        f"2 0 obj\n<< /Type /Pages /Kids [{kids_str}] /Count {len(page_ids)} >>\nendobj\n".encode(
            "ascii"
        )
    )
    objects.append(
        b"3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
    )

    for page_id, content_id, stream_data in page_entries:
        objects.append(
            f"{page_id} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents {content_id} 0 R >>\nendobj\n".encode(
                "ascii"
            )
        )
        objects.append(
            f"{content_id} 0 obj\n<< /Length {len(stream_data)} >>\nstream\n".encode(
                "ascii"
            )
            + stream_data
            + b"\nendstream\nendobj\n"
        )

    out = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(out))
        out.extend(obj)

    xref_pos = len(out)
    out.extend(f"xref\n0 {len(offsets)}\n".encode("ascii"))
    out.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        out.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    out.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "ascii"
        )
    )
    return bytes(out)


def _make_docx_bytes(paragraphs: list[str]) -> bytes:
    doc = DocxDocument()
    for para in paragraphs:
        doc.add_paragraph(para)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


@pytest.fixture(scope="module")
def client():
    db_file = TEST_DIR / "test_hr.db"
    if db_file.exists():
        db_file.unlink()
    vec_file = TEST_DIR / "vector_db" / "vectors.json"
    if vec_file.exists():
        vec_file.unlink()

    with TestClient(app) as test_client:
        yield test_client


def _login_admin(client: TestClient) -> str:
    res = client.post(
        "/api/auth/login",
        json={
            "email": settings.DEFAULT_ADMIN_EMAIL,
            "password": settings.DEFAULT_ADMIN_PASSWORD,
        },
    )
    assert res.status_code == 200
    return res.json()["access_token"]


def test_01_backend_health_and_db_created(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
    assert (TEST_DIR / "test_hr.db").exists()


def test_02_admin_login_and_invalid_credentials(client: TestClient):
    bad = client.post(
        "/api/auth/login",
        json={
            "email": settings.DEFAULT_ADMIN_EMAIL,
            "password": "WrongPassword123!",
        },
    )
    assert bad.status_code == 401

    token = _login_admin(client)
    assert token

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == settings.DEFAULT_ADMIN_EMAIL


def test_03_unauthorized_users_cannot_access_admin_apis(client: TestClient):
    assert client.get("/api/documents").status_code == 401
    assert client.get("/api/admin/dashboard").status_code == 401
    assert client.get("/api/admin/analytics").status_code == 401
    assert client.get("/api/admin/settings").status_code == 401
    assert (
        client.post(
            "/api/faqs",
            json={
                "question": "Test?",
                "answer": "Test answer.",
                "category": "Leave Policies",
            },
        ).status_code
        == 401
    )


def test_04_faq_crud_and_staff_read(client: TestClient):
    token = _login_admin(client)
    headers = {"Authorization": f"Bearer {token}"}

    initial = client.get("/api/faqs")
    assert initial.status_code == 200
    assert len(initial.json()["faqs"]) >= 4

    created = client.post(
        "/api/faqs",
        headers=headers,
        json={
            "question": "What is the bereavement leave policy?",
            "answer": "Employees receive up to 5 days of paid bereavement leave.",
            "category": "Leave Policies",
        },
    )
    assert created.status_code == 201
    faq_id = created.json()["faq"]["id"]

    updated = client.put(
        f"/api/faqs/{faq_id}",
        headers=headers,
        json={
            "question": "What is the bereavement leave policy?",
            "answer": "Full-time employees receive up to 5 paid bereavement leave days.",
            "category": "Leave Policies",
        },
    )
    assert updated.status_code == 200
    assert "5 paid bereavement" in updated.json()["faq"]["answer"]

    deleted = client.delete(f"/api/faqs/{faq_id}", headers=headers)
    assert deleted.status_code == 200


def test_05_pdf_and_docx_upload_embeddings_vector_store_and_rag_gemini(client: TestClient):
    token = _login_admin(client)
    headers = {"Authorization": f"Bearer {token}"}

    pdf_bytes = _make_pdf_bytes(
        [
            "Company Leave Policy 2026: Full-time staff receive 14 casual leave days and 20 annual leave days per calendar year.",
            "Page 2 Leave Approval: Requests must be submitted 48 hours in advance via the Employee Portal.",
        ]
    )
    up_pdf = client.post(
        "/api/documents/upload",
        headers=headers,
        data={
            "title": "Sample Leave Policy 2026",
            "category": "Leave Policy",
            "description": "Sample leave rules for testing.",
            "jurisdiction": "Company Internal",
            "source_type": "Internal Company Policy",
            "is_company_approved": "true",
        },
        files={"file": ("Leave_Policy_Test.pdf", pdf_bytes, "application/pdf")},
    )
    assert up_pdf.status_code == 201, up_pdf.text
    pdf_doc = up_pdf.json()["document"]
    assert up_pdf.json()["chunks_indexed"] >= 2
    assert pdf_doc["indexing_status"] == "Indexed"
    assert pdf_doc["chunks_count"] >= 2
    assert pdf_doc["category"] == "Leave Policy"
    assert pdf_doc["is_company_approved"] is True

    # 1b. Duplicate document upload must be rejected with 409 Conflict
    dup_pdf = client.post(
        "/api/documents/upload",
        headers=headers,
        data={
            "title": "Duplicate Leave Policy",
            "category": "Leave Policy",
            "description": "Should be rejected as duplicate.",
        },
        files={"file": ("Leave_Policy_Test_Copy.pdf", pdf_bytes, "application/pdf")},
    )
    assert dup_pdf.status_code == 409

    # 1c. Invalid category rejected
    bad_cat = client.post(
        "/api/documents/upload",
        headers=headers,
        data={"title": "Bad Cat", "category": "Unknown Category", "description": "Bad"},
        files={"file": ("Other.pdf", _make_pdf_bytes(["Some text"]), "application/pdf")},
    )
    assert bad_cat.status_code == 400

    # 2. Upload sample DOCX (Indian Government Reference, NOT approved as company policy)
    docx_bytes = _make_docx_bytes(
        [
            "India POSH Act 2013 Reference: Organizations with 10 or more employees must constitute an Internal Complaints Committee (ICC).",
            "Employees may submit workplace harassment complaints within 3 months of an incident.",
        ]
    )
    up_docx = client.post(
        "/api/documents/upload",
        headers=headers,
        data={
            "title": "India POSH Act Reference",
            "category": "Workplace Complaints and POSH",
            "description": "Indian government reference material.",
            "jurisdiction": "India (Government Reference)",
            "source_type": "Indian Government Reference",
            "is_company_approved": "false",
        },
        files={
            "file": (
                "India_POSH_Act_Reference.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert up_docx.status_code == 201, up_docx.text
    docx_doc = up_docx.json()["document"]
    assert up_docx.json()["chunks_indexed"] >= 1
    assert docx_doc["jurisdiction"] == "India (Government Reference)"
    assert docx_doc["is_company_approved"] is False

    # 3. Verify invalid file type rejected
    bad_file = client.post(
        "/api/documents/upload",
        headers=headers,
        data={"title": "Invalid", "category": "Holidays", "description": "Bad"},
        files={"file": ("script.exe", b"MZ...", "application/octet-stream")},
    )
    assert bad_file.status_code == 400

    # 4. Ask Chatbot question grounded in PDF (real vector search + Gemini API)
    session_id = "pytest-session-1"
    chat_res = client.post(
        "/api/chat",
        json={
            "question": "How many casual leave days are in the uploaded leave policy?",
            "session_id": session_id,
        },
    )
    assert chat_res.status_code == 200
    body = chat_res.json()
    assert body["status"] in ("success", "ai_unavailable")
    if body["status"] == "success":
        assert len(body["sources"]) >= 1
        assert any(
            s["document"] == "Leave_Policy_Test.pdf" and s["page"] == 1
            for s in body["sources"]
        )
        assert "14" in body["answer"]
    else:
        assert body["sources"] == []

    # 4b. Replace PDF with updated version (18 casual leave days instead of 14) & verify NO old version chunks remain
    pdf_v2_bytes = _make_pdf_bytes(
        [
            "Updated Company Leave Policy 2027: Full-time staff receive 18 casual leave days and 22 annual leave days per calendar year.",
        ]
    )
    rep_pdf = client.put(
        f"/api/documents/{pdf_doc['id']}",
        headers=headers,
        data={
            "title": "Sample Leave Policy 2027",
            "category": "Leave Policy",
            "description": "Updated leave policy.",
            "jurisdiction": "Company Internal",
            "source_type": "Internal Company Policy",
            "is_company_approved": "true",
        },
        files={"file": ("Leave_Policy_Test.pdf", pdf_v2_bytes, "application/pdf")},
    )
    assert rep_pdf.status_code == 200, rep_pdf.text
    assert rep_pdf.json()["document"]["version"] == 2

    from services.vector_store import search_similar_chunks

    after_replace_chunks = [
        c
        for c in search_similar_chunks("casual leave days", top_k=10)
        if c["document_id"] == pdf_doc["id"]
    ]
    assert len(after_replace_chunks) >= 1
    assert all(c["version"] == 2 for c in after_replace_chunks)
    assert all("14 casual leave" not in c["text"] for c in after_replace_chunks)
    assert any("18 casual leave" in c["text"] for c in after_replace_chunks)

    # 4c. Query unapproved Indian Government Reference -> verify retrieval metadata & citation rules
    posh_chunks = search_similar_chunks(
        "What does the POSH Act say about Internal Complaints Committee?", top_k=5
    )
    assert any(
        c["document_name"] == "India_POSH_Act_Reference.docx"
        and c["jurisdiction"] == "India (Government Reference)"
        and c["is_company_approved"] is False
        for c in posh_chunks
    )
    posh_res = client.post(
        "/api/chat",
        json={
            "question": "What does the POSH Act say about Internal Complaints Committee?",
            "session_id": session_id,
        },
    )
    assert posh_res.status_code == 200
    posh_body = posh_res.json()
    if posh_body["status"] == "success":
        assert any(
            s["document"] == "India_POSH_Act_Reference.docx"
            and s["jurisdiction"] == "India (Government Reference)"
            and s["is_company_approved"] is False
            for s in posh_body["sources"]
        )
    else:
        assert posh_body["sources"] == []

    # 5. Ask unknown question -> safe fallback without inventing policies
    unknown_res = client.post(
        "/api/chat",
        json={
            "question": "What is the reimbursement policy for lunar space shuttle tickets?",
            "session_id": session_id,
        },
    )
    assert unknown_res.status_code == 200
    assert unknown_res.json()["status"] == "fallback"
    assert unknown_res.json()["sources"] == []

    # 6. Session-scoped chat history isolation
    hist_own = client.get(f"/api/chat/history?session_id={session_id}")
    assert hist_own.status_code == 200
    assert len(hist_own.json()["history"]) == 3

    hist_other = client.get("/api/chat/history?session_id=someone-else")
    assert hist_other.status_code == 200
    assert hist_other.json()["history"] == []

    # 7. Feedback submission
    chat_id = body["chat_id"]
    fb_res = client.post(
        "/api/feedback",
        json={"chat_id": chat_id, "rating": "helpful", "comments": "Accurate citation"},
    )
    assert fb_res.status_code == 201

    # 8. Delete uploaded documents and verify vectors are removed
    del_pdf = client.delete(f"/api/documents/{pdf_doc['id']}", headers=headers)
    assert del_pdf.status_code == 200
    del_docx = client.delete(f"/api/documents/{docx_doc['id']}", headers=headers)
    assert del_docx.status_code == 200

    remaining = search_similar_chunks("casual leave days", top_k=5)
    assert all(r["document_id"] != pdf_doc["id"] for r in remaining)


def test_06_hr_info_and_admin_dashboard_analytics_logout(client: TestClient):
    token = _login_admin(client)
    headers = {"Authorization": f"Bearer {token}"}

    hr_all = client.get("/api/hr-information")
    assert hr_all.status_code == 200
    assert len(hr_all.json()["categories"]) >= 10

    hr_payroll = client.get("/api/hr-information/payroll")
    assert hr_payroll.status_code == 200
    assert hr_payroll.json()["details"]["informational_only"] is True

    dash = client.get("/api/admin/dashboard", headers=headers)
    assert dash.status_code == 200
    assert "total_documents" in dash.json()
    assert "total_questions" in dash.json()

    analytics = client.get("/api/admin/analytics", headers=headers)
    assert analytics.status_code == 200
    assert "helpful_percentage" in analytics.json()

    logout = client.post("/api/auth/logout", headers=headers)
    assert logout.status_code == 200
    after_logout = client.get("/api/auth/me", headers=headers)
    assert after_logout.status_code == 401


def test_07_gemini_error_handling_retries_and_pii_minimization(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
):
    from types import SimpleNamespace
    from google.genai import errors as genai_errors
    from ai_engine import gemini
    from ai_engine.prompts import sanitize_question_for_llm

    # 1. Verify PII redaction helper
    masked = sanitize_question_for_llm(
        "Email me at john.doe@example.com or call 9876543210 about working hours."
    )
    assert "john.doe@example.com" not in masked
    assert "9876543210" not in masked
    assert "working hours" in masked

    # 2. Verify /api/health and /api/health/ai never leak GEMINI_API_KEY
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "secret-dummy-key-never-expose")
    monkeypatch.setattr(gemini.time, "sleep", lambda _s: None)

    class _FakeClient:
        def __init__(self, handler):
            self.models = SimpleNamespace(
                generate_content=handler,
                get=lambda model: SimpleNamespace(name=model),
            )

    monkeypatch.setattr(gemini, "_build_client", lambda timeout_seconds=None: _FakeClient(lambda **_k: None))
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["provider"] == "gemini"
    assert health.json()["ai_service"]["status"] == "ok"
    assert "secret-dummy-key-never-expose" not in health.text

    # 3. Missing API key -> ai_unavailable, missing_api_key, no citations exposed
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    missing = client.post(
        "/api/chat",
        json={"question": "How many annual leave days do employees receive?"},
    )
    assert missing.status_code == 200
    assert missing.json()["status"] == "ai_unavailable"
    assert missing.json()["error_code"] == "missing_api_key"
    assert missing.json()["sources"] == []

    # 4. Invalid API key -> non-retryable 401/403 mapped cleanly
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "invalid-key")
    attempts = {"invalid": 0}

    def _invalid_key_handler(**_kwargs):
        attempts["invalid"] += 1
        raise genai_errors.APIError(
            403, {"error": {"message": "API key not valid.", "status": "PERMISSION_DENIED"}}
        )

    monkeypatch.setattr(gemini, "_build_client", lambda timeout_seconds=None: _FakeClient(_invalid_key_handler))
    invalid = client.post(
        "/api/chat",
        json={"question": "How many annual leave days do employees receive?"},
    )
    assert invalid.status_code == 200
    assert invalid.json()["status"] == "ai_unavailable"
    assert invalid.json()["error_code"] == "invalid_api_key"
    assert invalid.json()["sources"] == []
    assert attempts["invalid"] == 1

    # 5. Transient 429 rate limit retries and succeeds on attempt 2
    attempts["retry"] = 0

    def _retry_then_succeed(**_kwargs):
        attempts["retry"] += 1
        if attempts["retry"] == 1:
            raise genai_errors.APIError(
                429, {"error": {"message": "Rate limit reached", "status": "RESOURCE_EXHAUSTED"}}
            )
        return SimpleNamespace(
            prompt_feedback=None,
            candidates=[SimpleNamespace(finish_reason="STOP")],
            text="Full-time employees receive 20 annual leave days per HR FAQ (Leave Policy, Page 1).",
        )

    monkeypatch.setattr(gemini, "_build_client", lambda timeout_seconds=None: _FakeClient(_retry_then_succeed))
    ok_res = client.post(
        "/api/chat",
        json={"question": "How many annual leave days do employees receive?"},
    )
    assert ok_res.status_code == 200
    assert ok_res.json()["status"] == "success"
    assert "20 annual leave" in ok_res.json()["answer"]
    assert len(ok_res.json()["sources"]) >= 1
    assert attempts["retry"] == 2

    # 6. Exhausted 429 rate limit -> rate_limited & no citations
    def _always_429(**_kwargs):
        raise genai_errors.APIError(
            429, {"error": {"message": "Too many requests per minute", "status": "RESOURCE_EXHAUSTED"}}
        )

    monkeypatch.setattr(gemini, "_build_client", lambda timeout_seconds=None: _FakeClient(_always_429))
    limited = client.post(
        "/api/chat",
        json={"question": "How many annual leave days do employees receive?"},
    )
    assert limited.status_code == 200
    assert limited.json()["status"] == "ai_unavailable"
    assert limited.json()["error_code"] == "rate_limited"
    assert limited.json()["sources"] == []

    # 7. Blocked response -> blocked_response & no citations
    def _blocked_handler(**_kwargs):
        return SimpleNamespace(
            prompt_feedback=SimpleNamespace(block_reason="SAFETY"),
            candidates=[],
            text="",
        )

    monkeypatch.setattr(gemini, "_build_client", lambda timeout_seconds=None: _FakeClient(_blocked_handler))
    blocked = client.post(
        "/api/chat",
        json={"question": "How many annual leave days do employees receive?"},
    )
    assert blocked.status_code == 200
    assert blocked.json()["status"] == "ai_unavailable"
    assert blocked.json()["error_code"] == "blocked_response"
    assert blocked.json()["sources"] == []

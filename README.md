# HR Help Desk & AI Chatbot (Full-Stack Project)

AI-powered **HR Help Desk Chatbot** built with a preserved **React + TypeScript + Tailwind CSS** frontend and a modular **Python FastAPI** backend using **SQLite (SQLAlchemy)**, **ChromaDB**, **Sentence Transformers**, **PyMuPDF / pypdf / python-docx**, and the **Google Gemini API (`google-genai`)**.

> **Scope Notice:** This is an **HR Information System**, not a full HR management system. Payroll and leave pages are informational only; no salary processing, bank transfers, attendance editing, leave approvals, or public complaint collection are implemented.

---

## Architecture & Project Structure

```text
├── backend/
│   ├── main.py                      # FastAPI entry point, CORS, lifespan DB init/seed, health checks
│   ├── config.py                    # Environment configuration (pydantic-settings)
│   ├── requirements.txt             # Lightweight Python dependencies (Vercel-compatible)
│   ├── requirements-local.txt       # Full local RAG stack (PyMuPDF, ChromaDB, Sentence Transformers, pytest)
│   ├── .env.example                 # Template environment variables
│   ├── database/
│   │   ├── db.py                    # SQLite engine, session & pragma setup
│   │   ├── models.py                # Admin, Document, FAQ, ChatHistory, Feedback ORM models
│   │   └── seed.py                  # Default admin & initial FAQs seeder
│   ├── routes/
│   │   ├── auth.py                  # POST /api/auth/login, /logout, GET /api/auth/me
│   │   ├── documents.py             # Upload, list, get, update, delete HR PDF/DOCX docs
│   │   ├── faqs.py                  # Public GET + Admin POST/PUT/DELETE FAQs
│   │   ├── chat.py                  # POST /api/chat, GET /api/chat/history
│   │   ├── feedback.py              # POST /api/feedback
│   │   ├── hr_information.py        # GET /api/hr-information & /api/hr-information/{slug}
│   │   └── admin.py                 # Dashboard metrics, analytics, settings, password change
│   ├── ai_engine/
│   │   ├── gemini.py                # Google Gen AI SDK client, retries, error handling & health check
│   │   ├── embeddings.py            # Sentence Transformers embedding loader (with NumPy fallback)
│   │   ├── prompts.py               # Grounded HR assistant system prompt & PII minimization
│   │   └── rag.py                   # Retrieval-Augmented Generation + safe fallback
│   ├── services/
│   │   ├── auth_service.py          # bcrypt password hashing, JWT creation/revocation
│   │   ├── pdf_reader.py            # PyMuPDF / pypdf (PDF) & python-docx (DOCX) extraction
│   │   ├── document_processor.py    # Overlapping chunker with page/document metadata
│   │   └── vector_store.py          # ChromaDB persistent vector collection (with NumPy JSON fallback)
│   ├── uploads/                     # Uploaded HR documents (gitignored)
│   ├── vector_db/                   # ChromaDB persistence directory (gitignored)
│   └── tests/
│       └── test_backend.py          # Automated pytest suite
├── public/images/                   # Hero & AI avatar assets
├── src/
│   ├── services/api.ts              # Fetch API client, JWT & session helpers
│   ├── hooks/useHrTopic.ts          # HR information topic loader
│   ├── context/AppContext.tsx       # React state synced with FastAPI backend
│   ├── components/                  # StaffLayout & AdminLayout
│   ├── pages/staff/                 # 9 Staff Portal screens
│   └── pages/admin/                 # 8 Admin Console screens
├── stitch_ai_hr_help_desk/          # Original Stitch HTML reference designs
├── vercel.json                      # Vercel multi-service configuration (Vite frontend + FastAPI backend)
├── render.yaml                      # Render Blueprint configuration (free static site + Python API)
├── vite.config.ts                   # Vite config + /api proxy to http://127.0.0.1:8000
└── package.json
```

---

## Setup & Running on Windows (PowerShell)

### 1. Prerequisites

- **Python 3.11+** (or Python 3.12 / 3.14 via `py`)
- **Node.js 20+** and **npm**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 2. Configure Backend Environment Variables

Copy `backend\.env.example` to `backend\.env` (if not already present) and add your key and secrets:

```powershell
Copy-Item backend\.env.example backend\.env
```

Required backend environment variables in `backend\.env` (never commit `.env` or put `GEMINI_API_KEY` in `VITE_*` frontend env vars):
- `AI_PROVIDER=gemini`
- `GEMINI_API_KEY=<your-gemini-api-key>`
- `GEMINI_MODEL=gemini-3.5-flash-lite`
- `GEMINI_TIMEOUT=30`
- `DATABASE_URL=sqlite:///./hr_help_desk.db`
- `EMBEDDING_MODEL=all-MiniLM-L6-v2`
- `CHROMA_PERSIST_DIR=./vector_db`
- `UPLOAD_DIR=./uploads`
- `DEFAULT_ADMIN_EMAIL=sarah.jenkins@company.com`
- `DEFAULT_ADMIN_PASSWORD=Admin@2026` *(change in production)*

### 3. Install Backend Dependencies

For full local RAG (PyMuPDF, ChromaDB, Sentence Transformers, pytest) plus Gemini:

```powershell
py -m pip install -r backend\requirements-local.txt
```

Or for the lightweight cloud dependency set only:

```powershell
py -m pip install -r backend\requirements.txt
```

### 4. Start the FastAPI Backend (Database Auto-Initializes on Startup)

```powershell
cd backend
py -m uvicorn main:app --reload
```

- Backend API: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/api/health`
- AI Service Health Check: `http://127.0.0.1:8000/api/health/ai`

### 5. Install & Start the React Frontend

Open a second PowerShell terminal in the project root:

```powershell
npm install
npm run dev
```

- Frontend URL: `http://127.0.0.1:5173` (Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`).

To build for production:

```powershell
npm run build
npm run preview
```

### 6. Run Backend Automated Tests

```powershell
py -m pytest backend\tests\test_backend.py -v
```

---

## Cloud Deployment Notes

- **Vercel (`vercel.json`):** Hosts both the Vite frontend (`/(.*)`) and FastAPI backend (`/api/(.*)`). Set `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_TIMEOUT`, `AI_PROVIDER=gemini`, `JWT_SECRET_KEY`, `DEFAULT_ADMIN_EMAIL`, and `DEFAULT_ADMIN_PASSWORD` in **Vercel Project Settings → Environment Variables**. Note that Vercel Functions write SQLite/uploads to ephemeral `/tmp`, so uploaded documents and new chat records reset when serverless instances recycle.
- **Render (`render.yaml`):** Configured as a free Python web service (`hr-helpdesk-api`) and free Static Site (`hr-helpdesk-frontend`). Set `GEMINI_API_KEY`, `CORS_ORIGINS`, `VITE_API_BASE_URL`, `DEFAULT_ADMIN_EMAIL`, and `DEFAULT_ADMIN_PASSWORD` in the Render Dashboard. For persistent SQLite/ChromaDB storage on Render, upgrade from `plan: free` (`/tmp` resets on spin-down) to a paid instance with a persistent disk or external database.

---

## Troubleshooting

- **Missing / Invalid Gemini API Key (`missing_api_key` / `invalid_api_key`)**:
  Verify `GEMINI_API_KEY` is set in `backend/.env` (locally) or in your Vercel/Render Dashboard environment variables, then check `GET /api/health/ai`.
- **Rate Limits / Quota (`rate_limited` / `quota_exceeded`)**:
  `backend/ai_engine/gemini.py` automatically retries transient rate limits (`429`/`5xx`) with exponential backoff up to 3 attempts. If quota is exhausted, check your Google AI Studio quota/billing or try a lower-cost Flash-Lite model (`GEMINI_MODEL=gemini-3.1-flash-lite`).
- **Windows Application Control blocks `.pyd` DLLs (`_mupdf`, `_C`)**:
  `pdf_reader.py`, `embeddings.py`, and `vector_store.py` automatically fall back to pure-Python/NumPy alternatives when native C-extensions are blocked by Windows policy.
- **Admin Login Returns 401**:
  Verify `DEFAULT_ADMIN_EMAIL` and `DEFAULT_ADMIN_PASSWORD` in `backend/.env` match the credentials entered on `/admin/login`.

# HR Help Desk & AI Chatbot (Full-Stack Project)

AI-powered **HR Help Desk Chatbot** built with a preserved **React + TypeScript + Tailwind CSS** frontend and a modular **Python FastAPI** backend using **SQLite (SQLAlchemy)**, **ChromaDB**, **Sentence Transformers**, **PyMuPDF / python-docx**, and local **Ollama (`qwen3.5:4b`)**.

> **Scope Notice:** This is an **HR Information System**, not a full HR management system. Payroll and leave pages are informational only; no salary processing, bank transfers, attendance editing, leave approvals, or public complaint collection are implemented.

---

## Architecture & Project Structure

```text
├── backend/
│   ├── main.py                      # FastAPI entry point, CORS, lifespan DB init/seed
│   ├── config.py                    # Environment configuration (pydantic-settings)
│   ├── requirements.txt             # Python dependencies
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
│   │   ├── ollama.py                # Local Ollama HTTP client (qwen3.5:4b)
│   │   ├── embeddings.py            # Sentence Transformers embedding loader
│   │   ├── prompts.py               # Grounded HR assistant system & RAG prompts
│   │   └── rag.py                   # Retrieval-Augmented Generation + safe fallback
│   ├── services/
│   │   ├── auth_service.py          # bcrypt password hashing, JWT creation/revocation
│   │   ├── pdf_reader.py            # PyMuPDF (PDF) & python-docx (DOCX) extraction
│   │   ├── document_processor.py    # Overlapping chunker with page/document metadata
│   │   └── vector_store.py          # ChromaDB persistent vector collection & search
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
├── vite.config.ts                   # Vite config + /api proxy to http://127.0.0.1:8000
└── package.json
```

---

## Setup & Running on Windows (PowerShell)

### 1. Prerequisites

- **Python 3.11+** (or Python 3.14 via `py`)
- **Node.js 20+** and **npm**
- **Ollama** installed and running locally with `qwen3.5:4b`:
  ```powershell
  ollama list
  ```
  (If `qwen3.5:4b` is missing: `ollama pull qwen3.5:4b`)

### 2. Configure Backend Environment Variables

Copy `backend\.env.example` to `backend\.env` (if not already present) and update secrets:

```powershell
Copy-Item backend\.env.example backend\.env
```

Default `backend\.env` values:
- `DATABASE_URL=sqlite:///./hr_help_desk.db`
- `OLLAMA_BASE_URL=http://localhost:11434`
- `OLLAMA_MODEL=qwen3.5:4b`
- `EMBEDDING_MODEL=all-MiniLM-L6-v2`
- `DEFAULT_ADMIN_EMAIL=sarah.jenkins@company.com`
- `DEFAULT_ADMIN_PASSWORD=Admin@2026` *(change in production)*

### 3. Install Backend Dependencies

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

## Troubleshooting

- **Windows Application Control / Smart App Control blocks `.pyd` DLLs (`_mupdf`, `_util_cy`, `cygrpc`, `_C`, `_regex`)**:
  If Windows blocks newly installed Python C-extensions (`ImportError: DLL load failed ... An Application Control policy has blocked this file`), allow Python's virtual environment / `site-packages` in Windows Security (App & browser control) or run the backend inside **WSL2 (Ubuntu)** or **Docker** where native Linux wheels execute without Windows App Control restrictions.
- **Ollama Connection / Timeout**:
  Ensure Ollama is running (`ollama serve`) and `qwen3.5:4b` is available (`curl http://localhost:11434/api/tags`). If Ollama is down, `/api/chat` returns a safe user-friendly message without exposing internal errors.
- **Admin Login Returns 401**:
  Verify `DEFAULT_ADMIN_EMAIL` and `DEFAULT_ADMIN_PASSWORD` in `backend/.env` match the credentials entered on `/admin/login`.

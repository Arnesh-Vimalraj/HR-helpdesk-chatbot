# HR Help Desk & AI Chatbot (Full-Stack Project)

AI-powered **HR Help Desk Chatbot** built with a preserved **React + TypeScript + Tailwind CSS** frontend and a modular **Python FastAPI** backend using **SQLite (SQLAlchemy)**, **ChromaDB**, **Sentence Transformers**, **PyMuPDF / python-docx**, and local **Ollama (`qwen3.5:4b`)**.

> **Scope Notice:** This is an **HR Information System**, not a full HR management system. Payroll and leave pages are informational only; no salary processing, bank transfers, attendance editing, leave approvals, or public complaint collection are implemented.

---

## Architecture & Project Structure

```text
├── backend/
│   ├── main.py                      # FastAPI entry point, CORS, lifespan DB init/seed
│   ├── config.py                    # Environment configuration (pydantic-settings)
│   ├── requirements.txt             # Production Python dependencies
│   ├── requirements-dev.txt         # Development & test dependencies (pytest)
│   ├── Procfile                     # Startup command for Railway / PaaS
│   ├── railway.json                 # Railway build & deploy configuration
│   ├── .env.example                 # Template backend environment variables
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

Production dependencies:

```powershell
py -m pip install -r backend\requirements.txt
```

Including test dependencies (`pytest`):

```powershell
py -m pip install -r backend\requirements-dev.txt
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

## Deployment (Vercel Frontend + Render / Railway Backend)

> **Why split deployment?** Vercel Serverless Python Functions have a **500 MB** bundle size limit and an ephemeral read-only filesystem. Installing `sentence-transformers` (PyTorch + CUDA runtime libraries), `chromadb`, and `pymupdf` expands to **~6.1 GB**, triggering `LAMBDA_SIZE_EXCEEDED`. Deploying the **React + Vite frontend on Vercel** and the **FastAPI AI backend on Render or Railway** preserves all RAG, embedding, document-processing, and SQLite/ChromaDB features cleanly.

### 1. Deploy the FastAPI Backend (Render or Railway)

#### Option A: Render (using `render.yaml`)

1. Push your repository to GitHub/GitLab.
2. In the **Render Dashboard**, click **New +** -> **Blueprint** (or **Web Service** with **Root Directory** set to `backend`).
3. Confirm the build & start commands (automatically loaded from `render.yaml`):
   - **Build Command:**
     `pip install --upgrade pip && pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt`
   - **Start Command:**
     `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/api/health`
4. Set the required environment variables in Render (see table below).
5. **Persistent storage (Required for production data):** Render's container filesystem is ephemeral across deploys/restarts. Attach a **Render Persistent Disk** (e.g. mounted at `/var/data`) and set:
   - `DATABASE_URL=sqlite:////var/data/hr_help_desk.db`
   - `CHROMA_PERSIST_DIR=/var/data/vector_db`
   - `UPLOAD_DIR=/var/data/uploads`
   - `HF_HOME=/var/data/hf_cache` *(caches downloaded `all-MiniLM-L6-v2` weights across restarts)*
6. **Memory & Ollama notes:**
   - `SentenceTransformer` (`all-MiniLM-L6-v2`) loads lazily on first embedding/query so `/api/health` responds quickly, but PyTorch + ChromaDB + FastAPI typically requires **>512 MB RAM** under indexing/query load (use a Render plan with >=1–2 GB RAM for reliable production operation).
   - Render cannot reach `http://localhost:11434`. Set `OLLAMA_BASE_URL` to a remotely hosted Ollama endpoint; if unreachable, `/api/chat` still runs retrieval and returns `status: "ai_unavailable"` with retrieved policy sources.

#### Option B: Railway (using `backend/railway.json` & `backend/Procfile`)

1. In the **Railway Dashboard**, create a new project from your GitHub repo.
2. Set the service **Root Directory** to `backend` (Railway automatically reads `backend/railway.json` and `backend/Procfile`).
3. Add the required environment variables in Railway's **Variables** tab.
4. *(Recommended)* Attach a Railway Volume (e.g. `/data`) and point `DATABASE_URL`, `CHROMA_PERSIST_DIR`, and `UPLOAD_DIR` to paths inside `/data`.

#### Backend Environment Variables

| Variable | Description | Example |
| :--- | :--- | :--- |
| `APP_ENV` | Runtime environment | `production` |
| `JWT_SECRET_KEY` | Strong random secret (32+ chars) | *(auto-generated)* |
| `CORS_ORIGINS` | Allowed frontend origin(s), comma-separated, no trailing slash | `https://your-app.vercel.app` |
| `CORS_ORIGIN_REGEX` | Optional regex for Vercel preview URLs | `^https://your-app-.*\.vercel\.app$` |
| `OLLAMA_BASE_URL` | Reachable Ollama endpoint URL | `https://your-ollama-endpoint` |
| `OLLAMA_MODEL` | Ollama model name | `qwen3.5:4b` |
| `EMBEDDING_MODEL` | Sentence Transformers model | `all-MiniLM-L6-v2` |
| `DEFAULT_ADMIN_EMAIL` | Initial admin login email | `sarah.jenkins@company.com` |
| `DEFAULT_ADMIN_PASSWORD` | Strong initial admin password | *(set securely)* |

### 2. Deploy the Vite React Frontend (Vercel)

`vercel.json` and `.vercelignore` are preconfigured so Vercel builds only the Vite frontend (`dist/`) and excludes `backend/`, `datasets/`, and local databases.

1. In the **Vercel Dashboard**, import the repository (ensure **Root Directory** is `.` or blank, and **Framework Preset** is **Vite**, with Install Command `npm ci`, Build Command `npm run build`, Output Directory `dist`).
   - If you previously configured the Vercel project before `vercel.json` and `.vercelignore` were committed/pushed, reset any dashboard overrides so Vercel does not scan `backend/`.
2. Add the environment variable:
   - `VITE_API_BASE_URL=https://your-backend-service.onrender.com` *(or your Railway URL, without a trailing slash)*
3. Deploy the project.
4. Copy your deployed Vercel URL (e.g. `https://hr-helpdesk-chatbot.vercel.app`), set it as `CORS_ORIGINS` on Render/Railway, and redeploy/restart the backend.
5. Verify `https://<your-backend>/api/health` returns `{"status": "ok", ...}` and test the frontend chat & admin login.

---

## Troubleshooting

- **Windows Application Control / Smart App Control blocks `.pyd` DLLs (`_mupdf`, `_util_cy`, `cygrpc`, `_C`, `_regex`)**:
  If Windows blocks newly installed Python C-extensions (`ImportError: DLL load failed ... An Application Control policy has blocked this file`), allow Python's virtual environment / `site-packages` in Windows Security (App & browser control) or run the backend inside **WSL2 (Ubuntu)** or **Docker** where native Linux wheels execute without Windows App Control restrictions.
- **Ollama Connection / Timeout**:
  Ensure Ollama is running (`ollama serve`) and `qwen3.5:4b` is available (`curl http://localhost:11434/api/tags`). If Ollama is down, `/api/chat` returns a safe user-friendly message without exposing internal errors.
- **Admin Login Returns 401**:
  Verify `DEFAULT_ADMIN_EMAIL` and `DEFAULT_ADMIN_PASSWORD` in `backend/.env` match the credentials entered on `/admin/login`.

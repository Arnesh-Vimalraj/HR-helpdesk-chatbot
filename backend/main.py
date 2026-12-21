from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from ai_engine.gemini import check_gemini_health
from database.db import SessionLocal, init_db
from database.seed import ensure_runtime_dirs, seed_database
from routes import admin, auth, chat, documents, faqs, feedback, hr_information

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_runtime_dirs()
    init_db()
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="2.4.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(faqs.router)
app.include_router(chat.router)
app.include_router(feedback.router)
app.include_router(hr_information.router)
app.include_router(admin.router)


@app.get("/api/health")
def health_check():
    ai_health = check_gemini_health(timeout_seconds=5.0)
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "provider": settings.AI_PROVIDER,
        "model": settings.GEMINI_MODEL,
        "ai_service": ai_health,
    }


@app.get("/api/health/ai")
def ai_health_check():
    return check_gemini_health(timeout_seconds=8.0)

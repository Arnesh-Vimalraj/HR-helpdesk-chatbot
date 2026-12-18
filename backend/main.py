from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database.db import SessionLocal, init_db
from database.seed import ensure_runtime_dirs, seed_database
from routes import admin, auth, chat, documents, faqs, feedback, hr_information

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if settings.APP_ENV.lower() == "production":
        if settings.JWT_SECRET_KEY == "change-this-dev-secret-key-at-least-32-bytes-long":
            logger.warning("Using default JWT_SECRET_KEY in production; set a strong secret env var.")
        if settings.DEFAULT_ADMIN_PASSWORD == "Admin@2026":
            logger.warning("Using default DEFAULT_ADMIN_PASSWORD in production; change it immediately.")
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
    allow_origin_regex=settings.CORS_ORIGIN_REGEX or None,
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
@app.get("/health", include_in_schema=False)
def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "model": settings.OLLAMA_MODEL}

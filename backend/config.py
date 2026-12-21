import os
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent
IS_VERCEL = bool(os.getenv("VERCEL"))
DEFAULT_RUNTIME_DIR = Path("/tmp") if IS_VERCEL else BASE_DIR


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "HR Help Desk API"
    APP_ENV: str = "production" if IS_VERCEL else "development"
    DATABASE_URL: str = f"sqlite:///{(DEFAULT_RUNTIME_DIR / 'hr_help_desk.db').as_posix()}"
    JWT_SECRET_KEY: str = "change-this-dev-secret-key-at-least-32-bytes-long"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    AI_PROVIDER: str = "gemini"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_TIMEOUT: int = 30

    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    CHROMA_PERSIST_DIR: str = str(DEFAULT_RUNTIME_DIR / "vector_db")
    UPLOAD_DIR: str = str(DEFAULT_RUNTIME_DIR / "uploads")
    MAX_UPLOAD_SIZE_MB: int = 25

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    DEFAULT_ADMIN_USERNAME: str = "sarah.jenkins"
    DEFAULT_ADMIN_EMAIL: str = "sarah.jenkins@company.com"
    DEFAULT_ADMIN_PASSWORD: str = "Admin@2026"
    DEFAULT_ADMIN_NAME: str = "Sarah Jenkins"
    DEFAULT_ADMIN_ROLE: str = "HR Operations Lead"

    @property
    def cors_origins_list(self) -> List[str]:
        origins = [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]
        for env_key in ("VERCEL_URL", "VERCEL_BRANCH_URL", "VERCEL_PROJECT_PRODUCTION_URL"):
            host = (os.getenv(env_key) or "").strip()
            if host:
                origin = host if host.startswith(("http://", "https://")) else f"https://{host}"
                if origin not in origins:
                    origins.append(origin)
        return origins

    @property
    def resolved_database_url(self) -> str:
        if self.DATABASE_URL.startswith("sqlite:///./"):
            rel = self.DATABASE_URL.replace("sqlite:///./", "", 1)
            return f"sqlite:///{(DEFAULT_RUNTIME_DIR / rel).as_posix()}"
        return self.DATABASE_URL

    @property
    def resolved_upload_dir(self) -> Path:
        p = Path(self.UPLOAD_DIR)
        return p if p.is_absolute() else (DEFAULT_RUNTIME_DIR / p).resolve()

    @property
    def resolved_chroma_dir(self) -> Path:
        p = Path(self.CHROMA_PERSIST_DIR)
        return p if p.is_absolute() else (DEFAULT_RUNTIME_DIR / p).resolve()


settings = Settings()

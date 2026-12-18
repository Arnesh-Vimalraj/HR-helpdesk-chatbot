from sqlalchemy import create_engine, event, text
from sqlalchemy.orm import declarative_base, sessionmaker

from config import settings

database_url = settings.resolved_database_url
connect_args = {"check_same_thread": False} if database_url.startswith("sqlite") else {}

engine = create_engine(database_url, connect_args=connect_args, future=True)

if database_url.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _ensure_document_columns() -> None:
    """Safely add new metadata columns to an existing SQLite documents table."""
    desired_columns = {
        "indexing_status": "VARCHAR(50) NOT NULL DEFAULT 'Indexed'",
        "chunks_count": "INTEGER NOT NULL DEFAULT 0",
        "indexing_error": "TEXT",
        "jurisdiction": "VARCHAR(80) NOT NULL DEFAULT 'Company Internal'",
        "source_type": "VARCHAR(80) NOT NULL DEFAULT 'Internal Company Policy'",
        "is_company_approved": "BOOLEAN NOT NULL DEFAULT 0",
    }
    with engine.begin() as conn:
        rows = conn.execute(text("PRAGMA table_info(documents)")).fetchall()
        existing_cols = {row[1] for row in rows}
        for col_name, col_def in desired_columns.items():
            if col_name not in existing_cols:
                conn.execute(
                    text(f"ALTER TABLE documents ADD COLUMN {col_name} {col_def}")
                )


def init_db():
    from database import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    if database_url.startswith("sqlite"):
        _ensure_document_columns()

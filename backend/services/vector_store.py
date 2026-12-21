import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np

from ai_engine.embeddings import embed_query, embed_texts
from config import settings

logger = logging.getLogger(__name__)

COLLECTION_NAME = "hr_documents"
_chroma_collection = None
_chroma_unavailable = False


def _get_chroma_collection():
    global _chroma_collection, _chroma_unavailable
    if _chroma_unavailable:
        return None
    if _chroma_collection is not None:
        return _chroma_collection
    try:
        import chromadb

        settings.resolved_chroma_dir.mkdir(parents=True, exist_ok=True)
        client = chromadb.PersistentClient(path=str(settings.resolved_chroma_dir))
        collection = client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )
        legacy_path = settings.resolved_chroma_dir / "vectors.json"
        if (collection.metadata or {}).get("hnsw:space") != "cosine" and (
            collection.count() == 0 or legacy_path.exists()
        ):
            client.delete_collection(COLLECTION_NAME)
            collection = client.get_or_create_collection(
                name=COLLECTION_NAME,
                metadata={"hnsw:space": "cosine"},
            )
        if collection.count() == 0 and legacy_path.exists():
            try:
                legacy_records = json.loads(legacy_path.read_text(encoding="utf-8"))
            except (ValueError, OSError):
                legacy_records = []
            if isinstance(legacy_records, list) and legacy_records:
                batch_size = 100
                for start in range(0, len(legacy_records), batch_size):
                    batch = legacy_records[start : start + batch_size]
                    collection.upsert(
                        ids=[r["id"] for r in batch],
                        documents=[r["text"] for r in batch],
                        metadatas=[r.get("metadata", {}) for r in batch],
                        embeddings=[r["embedding"] for r in batch],
                    )
                logger.info(
                    "Migrated %d existing vectors from vectors.json into ChromaDB.",
                    len(legacy_records),
                )
        _chroma_collection = collection
        return _chroma_collection
    except (ImportError, OSError) as exc:
        logger.warning(
            "ChromaDB unavailable (%s); using existing persistent NumPy vector store.",
            exc,
        )
        _chroma_unavailable = True
        return None


def _local_store_path() -> Path:
    settings.resolved_chroma_dir.mkdir(parents=True, exist_ok=True)
    return settings.resolved_chroma_dir / "vectors.json"


def _load_local_records() -> List[Dict]:
    path = _local_store_path()
    if not path.exists():
        return []
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (ValueError, OSError):
        return []


def _save_local_records(records: List[Dict]) -> None:
    path = _local_store_path()
    path.write_text(json.dumps(records), encoding="utf-8")


def add_document_chunks(chunks: List[Dict]) -> int:
    if not chunks:
        return 0
    ids = [c["id"] for c in chunks]
    documents = [c["text"] for c in chunks]
    metadatas = [c["metadata"] for c in chunks]
    embeddings = embed_texts(documents)

    collection = _get_chroma_collection()
    if collection is not None:
        collection.upsert(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
            embeddings=embeddings,
        )
        return len(chunks)

    existing = {r["id"]: r for r in _load_local_records()}
    for cid, text, meta, emb in zip(ids, documents, metadatas, embeddings):
        existing[cid] = {
            "id": cid,
            "text": text,
            "metadata": meta,
            "embedding": emb,
        }
    _save_local_records(list(existing.values()))
    return len(chunks)


def delete_document_vectors(document_id: int) -> None:
    collection = _get_chroma_collection()
    if collection is not None:
        collection.delete(where={"document_id": int(document_id)})
        return

    records = [
        r
        for r in _load_local_records()
        if int(r.get("metadata", {}).get("document_id", -1)) != int(document_id)
    ]
    _save_local_records(records)


def count_document_vectors(document_id: int) -> int:
    collection = _get_chroma_collection()
    if collection is not None:
        res = collection.get(where={"document_id": int(document_id)}, include=[])
        return len(res.get("ids", []))

    return sum(
        1
        for r in _load_local_records()
        if int(r.get("metadata", {}).get("document_id", -1)) == int(document_id)
    )


def update_document_chunk_metadata(document_id: int, updates: Dict[str, Any]) -> int:
    """Update metadata on existing chunks for a document without re-embedding."""
    collection = _get_chroma_collection()
    if collection is not None:
        res = collection.get(where={"document_id": int(document_id)}, include=["metadatas"])
        ids = res.get("ids", [])
        metas = res.get("metadatas", [])
        if not ids:
            return 0
        updated_metas = [{**(m or {}), **updates} for m in metas]
        collection.update(ids=ids, metadatas=updated_metas)
        return len(ids)

    records = _load_local_records()
    count = 0
    for rec in records:
        meta = rec.get("metadata", {})
        if int(meta.get("document_id", -1)) == int(document_id):
            meta.update(updates)
            rec["metadata"] = meta
            count += 1
    if count > 0:
        _save_local_records(records)
    return count


def count_vectors() -> int:
    collection = _get_chroma_collection()
    if collection is not None:
        return collection.count()
    return len(_load_local_records())


def _format_match(text: str, meta: Dict[str, Any], similarity: float) -> Dict[str, Any]:
    return {
        "text": text,
        "document_id": meta.get("document_id"),
        "document_name": meta.get("document_name", "HR_Policy_Document"),
        "category": meta.get("category", "General HR Policies"),
        "page": int(meta.get("page", 1)),
        "chunk_index": int(meta.get("chunk_index", 0)),
        "jurisdiction": meta.get("jurisdiction", "Company Internal"),
        "source_type": meta.get("source_type", "Internal Company Policy"),
        "is_company_approved": bool(meta.get("is_company_approved", False)),
        "version": int(meta.get("version", 1)),
        "similarity": round(max(0.0, similarity), 4),
    }


def search_similar_chunks(
    query: str,
    top_k: int = 5,
    category: Optional[str] = None,
) -> List[Dict]:
    collection = _get_chroma_collection()
    if collection is not None:
        total = collection.count()
        if total == 0:
            return []

        query_embedding = embed_query(query)
        where_filter = {"category": category} if category else None

        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, total),
            where=where_filter,
            include=["documents", "metadatas", "distances"],
        )

        docs = results.get("documents", [[]])[0]
        metas = results.get("metadatas", [[]])[0]
        dists = results.get("distances", [[]])[0]

        matches = [
            _format_match(text, meta or {}, 1.0 - float(dist))
            for text, meta, dist in zip(docs, metas, dists)
        ]
        matches.sort(key=lambda item: item["similarity"], reverse=True)
        return matches

    records = _load_local_records()
    if category:
        records = [
            r for r in records if r.get("metadata", {}).get("category") == category
        ]
    if not records:
        return []

    q_vec = np.array(embed_query(query), dtype=np.float32)
    q_norm = float(np.linalg.norm(q_vec))
    if q_norm == 0:
        return []

    matches: List[Dict] = []
    for rec in records:
        r_vec = np.array(rec.get("embedding", []), dtype=np.float32)
        if r_vec.shape != q_vec.shape:
            continue
        r_norm = float(np.linalg.norm(r_vec))
        sim = float(np.dot(q_vec, r_vec) / (q_norm * r_norm)) if r_norm > 0 else 0.0
        matches.append(_format_match(rec["text"], rec.get("metadata", {}), sim))

    matches.sort(key=lambda item: item["similarity"], reverse=True)
    return matches[:top_k]

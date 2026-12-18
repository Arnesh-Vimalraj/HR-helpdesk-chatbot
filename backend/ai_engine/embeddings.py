from functools import lru_cache
import hashlib
import logging
import re
from typing import List

import numpy as np

from config import settings

logger = logging.getLogger(__name__)

FALLBACK_DIM = 384
STOPWORDS = {
    "the", "and", "for", "are", "what", "when", "where", "who", "why", "how",
    "can", "does", "with", "about", "there", "from", "this", "that", "into",
    "your", "our", "you", "have", "has", "will", "all", "per", "any", "not",
    "in", "on", "at", "to", "of", "is", "it", "or", "by", "as", "an", "be",
}


def _hashed_embed(text: str) -> List[float]:
    """Deterministic pure-NumPy n-gram + word embedding fallback when torch is blocked."""
    vec = np.zeros(FALLBACK_DIM, dtype=np.float32)
    tokens = [
        t for t in re.findall(r"[a-z0-9]+", text.lower())
        if len(t) > 1 and t not in STOPWORDS
    ]
    if not tokens:
        return vec.tolist()

    def _add_feature(feature: str, weight: float) -> None:
        digest = hashlib.blake2b(feature.encode("utf-8"), digest_size=8).digest()
        idx = int.from_bytes(digest[:4], "little") % FALLBACK_DIM
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        vec[idx] += sign * weight

    for tok in tokens:
        _add_feature(f"w:{tok}", 2.0)
        if len(tok) >= 4:
            for i in range(len(tok) - 2):
                _add_feature(f"c3:{tok[i:i+3]}", 0.6)

    for i in range(len(tokens) - 1):
        _add_feature(f"bg:{tokens[i]}_{tokens[i+1]}", 1.5)

    norm = float(np.linalg.norm(vec))
    if norm > 0:
        vec /= norm
    return vec.tolist()


@lru_cache(maxsize=1)
def _load_sentence_transformer():
    try:
        from sentence_transformers import SentenceTransformer

        return SentenceTransformer(settings.EMBEDDING_MODEL)
    except (ImportError, OSError) as exc:
        logger.warning(
            "SentenceTransformer unavailable (%s); using NumPy hashed embeddings fallback.",
            exc,
        )
        return None


def embed_texts(texts: List[str]) -> List[List[float]]:
    if not texts:
        return []
    model = _load_sentence_transformer()
    if model is not None:
        vectors = model.encode(texts, normalize_embeddings=True)
        return vectors.tolist()
    return [_hashed_embed(t) for t in texts]


def embed_query(query: str) -> List[float]:
    model = _load_sentence_transformer()
    if model is not None:
        vector = model.encode([query], normalize_embeddings=True)[0]
        return vector.tolist()
    return _hashed_embed(query)

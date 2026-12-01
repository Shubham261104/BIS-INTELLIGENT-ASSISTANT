"""
FAISS Vector Store for BIS Intelligent Assistant.

Provides a thread-safe singleton that wraps a FAISS IndexIDMap2(IndexFlatIP)
index backed by L2-normalised vectors for cosine-similarity search.

The index and its metadata JSON are persisted to settings.VECTOR_STORE_DIR.
"""

import json
import logging
import threading
from pathlib import Path
from typing import Tuple

import numpy as np
from django.conf import settings

logger = logging.getLogger(__name__)

_lock = threading.Lock()
_instance = None   # module-level singleton


def _store_dir() -> Path:
    path = Path(getattr(settings, 'VECTOR_STORE_DIR', 'vector_store'))
    path.mkdir(parents=True, exist_ok=True)
    return path


def _index_path() -> Path:
    return _store_dir() / 'bis_faiss.index'


def _meta_path() -> Path:
    return _store_dir() / 'index_metadata.json'


def _dim() -> int:
    return getattr(settings, 'EMBEDDING_VECTOR_DIMENSION', 3072)


class FAISSVectorStore:
    """Thread-safe FAISS index wrapper."""

    def __init__(self):
        self._rw_lock = threading.RLock()
        self._index = None
        self._meta: dict = {}
        self._load_or_create()

    # ------------------------------------------------------------------ #
    #  Lifecycle                                                           #
    # ------------------------------------------------------------------ #

    def _load_or_create(self):
        import faiss  # noqa: PLC0415

        idx_path = _index_path()
        meta_path = _meta_path()

        if idx_path.exists():
            try:
                self._index = faiss.read_index(str(idx_path))
                if meta_path.exists():
                    self._meta = json.loads(meta_path.read_text(encoding='utf-8'))
                logger.info(
                    "FAISS index loaded from %s  (ntotal=%d)", idx_path, self._index.ntotal
                )
                return
            except Exception as exc:
                logger.error("Failed to load FAISS index (%s); creating fresh one.", exc)

        # Create a new flat inner-product index wrapped with IDMap2
        dim = _dim()
        flat = faiss.IndexFlatIP(dim)
        self._index = faiss.IndexIDMap2(flat)
        self._meta = {'dimension': dim, 'index_type': 'IndexIDMap2(IndexFlatIP)', 'ntotal': 0}
        logger.info("Created new FAISS index (dim=%d)", dim)

    # ------------------------------------------------------------------ #
    #  Write operations                                                    #
    # ------------------------------------------------------------------ #

    def add_vectors(self, ids: np.ndarray, vectors: np.ndarray) -> None:
        """
        L2-normalise *vectors* and add them to the FAISS index with *ids*.

        ids    : int64 numpy array, shape (n,)
        vectors: float32 numpy array, shape (n, dim)
        """
        import faiss  # noqa: PLC0415

        if vectors.ndim == 1:
            vectors = vectors.reshape(1, -1)
        if ids.ndim == 0:
            ids = ids.reshape(1)

        normed = np.ascontiguousarray(vectors, dtype=np.float32)
        faiss.normalize_L2(normed)

        with self._rw_lock:
            self._index.add_with_ids(normed, ids.astype(np.int64))
            self._meta['ntotal'] = self._index.ntotal
            self._meta['dimension'] = self._index.d
        logger.debug("Added %d vectors to FAISS (ntotal=%d)", len(ids), self._index.ntotal)

    def remove_ids(self, ids: list) -> None:
        """Remove vectors by their FAISS IDs."""
        import faiss  # noqa: PLC0415

        if not ids:
            return
        id_array = np.ascontiguousarray(ids, dtype=np.int64)
        with self._rw_lock:
            self._index.remove_ids(faiss.IDSelectorBatch(id_array))
            self._meta['ntotal'] = self._index.ntotal
        logger.debug("Removed %d vectors from FAISS (ntotal=%d)", len(ids), self._index.ntotal)

    def reset(self) -> None:
        """Clear all vectors from the index (keeps dimension / type)."""
        import faiss  # noqa: PLC0415

        with self._rw_lock:
            dim = self._index.d
            flat = faiss.IndexFlatIP(dim)
            self._index = faiss.IndexIDMap2(flat)
            self._meta['ntotal'] = 0
        logger.info("FAISS index reset (all vectors cleared)")

    def save(self) -> None:
        """Persist the FAISS index and metadata JSON to disk."""
        import faiss  # noqa: PLC0415

        with self._rw_lock:
            faiss.write_index(self._index, str(_index_path()))
            self._meta['ntotal'] = self._index.ntotal
            _meta_path().write_text(
                json.dumps(self._meta, indent=2), encoding='utf-8'
            )
        logger.info("FAISS index saved (ntotal=%d)", self._meta.get('ntotal', 0))

    # ------------------------------------------------------------------ #
    #  Read operations                                                     #
    # ------------------------------------------------------------------ #

    def search(
        self, query_vector: np.ndarray, top_k: int = 5
    ) -> Tuple[np.ndarray, np.ndarray]:
        """
        Search for top_k nearest neighbours.

        Returns (distances, ids) as float32 / int64 numpy arrays of shape (top_k,).
        """
        import faiss  # noqa: PLC0415

        if self._index.ntotal == 0:
            return np.array([], dtype=np.float32), np.array([], dtype=np.int64)

        vec = np.ascontiguousarray(query_vector.reshape(1, -1), dtype=np.float32)
        faiss.normalize_L2(vec)

        with self._rw_lock:
            distances, ids = self._index.search(vec, min(top_k, self._index.ntotal))

        return distances[0], ids[0]

    def get_stats(self) -> dict:
        """Return basic index statistics."""
        with self._rw_lock:
            return {
                'ntotal': self._index.ntotal,
                'dimension': self._index.d,
                'index_type': self._meta.get('index_type', 'IndexIDMap2(IndexFlatIP)'),
                'index_file': str(_index_path()),
                'index_exists': _index_path().exists(),
            }

    @property
    def ntotal(self) -> int:
        return self._index.ntotal


# ------------------------------------------------------------------ #
#  Singleton accessor                                                 #
# ------------------------------------------------------------------ #

def get_vector_store() -> FAISSVectorStore:
    """Return the process-level FAISSVectorStore singleton."""
    global _instance
    if _instance is None:
        with _lock:
            if _instance is None:
                _instance = FAISSVectorStore()
    return _instance


def reset_vector_store() -> None:
    """Force a fresh FAISSVectorStore to be created on next access (for tests)."""
    global _instance
    with _lock:
        _instance = None

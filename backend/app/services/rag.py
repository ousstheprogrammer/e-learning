"""Recherche dans les cours : TF-IDF lexical (toujours disponible) + similarité d'embeddings si un service est configuré.
En production, les vecteurs peuvent être stockés dans pgvector (voir README) ; ici ils sont conservés en JSON pour rester portable."""
import re, unicodedata, threading
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sqlalchemy.orm import Session
from ..models import DocChunk, Document
from . import llm

STOP = set("le la les un une des de du d l et ou en au aux a à est sont ce cette ces que qui quoi dans par pour sur avec sans se sa son ses leur leurs il elle ils elles on nous vous je tu ne pas plus ou où comme mais donc car si y the of and to is are".split())

def norm(t: str) -> str:
    t = unicodedata.normalize("NFKD", t.lower())
    return "".join(c for c in t if not unicodedata.combining(c))

def tok(t: str):
    return [w for w in re.findall(r"[a-z0-9]{2,}", norm(t)) if w not in STOP]

class Index:
    def __init__(self):
        self.lock = threading.Lock()
        self.ver = 0
        self.built = -1
        self.vec = None; self.mat = None; self.ids = []; self.meta = {}; self.emb = None

    def invalidate(self):
        self.ver += 1

    def build(self, db: Session):
        with self.lock:
            if self.built == self.ver and self.vec is not None:
                return
            rows = db.query(DocChunk, Document).join(Document, Document.id == DocChunk.doc_id).filter(Document.status == "ready").all()
            self.ids = [c.id for c, _ in rows]
            self.meta = {c.id: dict(id=c.id, doc_id=d.id, doc=d.title, page=c.page, label=c.label, text=c.text, owner=d.owner_id, module=d.module_id, kind=d.kind) for c, d in rows}
            texts = [" ".join(tok(self.meta[i]["text"])) for i in self.ids]
            if texts:
                self.vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1, token_pattern=r"\S+")
                self.mat = self.vec.fit_transform(texts)
            else:
                self.vec = TfidfVectorizer(); self.mat = None
            embs = [c.embedding for c, _ in rows]
            self.emb = np.array(embs, dtype=float) if embs and all(e for e in embs) else None
            self.built = self.ver

    def search(self, db: Session, query: str, user_id: int | None, k=6, module=None, doc_id=None):
        self.build(db)
        if self.mat is None or not self.ids:
            return []
        q = self.vec.transform([" ".join(tok(query))])
        sc = (self.mat @ q.T).toarray().ravel()
        if self.emb is not None:
            try:
                qe = llm.embed([query])
                if qe:
                    e = np.array(qe[0]); sims = self.emb @ e / (np.linalg.norm(self.emb, axis=1) * np.linalg.norm(e) + 1e-9)
                    sc = 0.4 * sc / (sc.max() + 1e-9) + 0.6 * sims
            except Exception:
                pass
        out = []
        for idx in np.argsort(-sc)[: k * 6]:
            m = self.meta[self.ids[idx]]
            if sc[idx] <= 0.02: break
            if m["owner"] not in (None, user_id): continue
            if module and m["module"] != module: continue
            if doc_id and m["doc_id"] != doc_id: continue
            out.append({**m, "score": float(sc[idx])})
            if len(out) >= k: break
        return out

INDEX = Index()

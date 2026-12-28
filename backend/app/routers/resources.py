import re
from urllib.parse import urlparse, parse_qs
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import or_
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import Resource, Module, Chapter, User
from ..security import current_user

router = APIRouter(prefix="/api/resources")
_YT = re.compile(r"^[A-Za-z0-9_-]{11}$")

def youtube_id(url: str) -> str | None:
    """Extrait l'identifiant d'une vidéo YouTube (watch, youtu.be, shorts, embed, live). Renvoie None sinon."""
    try:
        u = urlparse(url.strip()); host = (u.hostname or "").lower().removeprefix("www.").removeprefix("m.")
        vid = None
        if host == "youtu.be": vid = u.path.strip("/").split("/")[0]
        elif host in ("youtube.com", "youtube-nocookie.com", "music.youtube.com"):
            if u.path == "/watch": vid = (parse_qs(u.query).get("v") or [None])[0]
            else:
                m = re.match(r"^/(?:shorts|embed|live|v)/([^/?#]+)", u.path); vid = m.group(1) if m else None
        return vid if vid and _YT.match(vid) else None
    except Exception:
        return None

def clean_url(url: str) -> str:
    url = url.strip()
    if not re.match(r"^https?://", url, re.I): url = "https://" + url   # pas de javascript:, data:, file:…
    u = urlparse(url)
    if u.scheme not in ("http", "https") or not u.hostname or "." not in u.hostname: raise HTTPException(422, "Adresse invalide : saisissez un lien http(s) complet.")
    return url

def out(r: Resource, me: User, owners: dict[int, str]):
    return {"id": r.id, "kind": r.kind, "title": r.title, "url": r.url, "yt_id": r.yt_id, "thumb": f"https://i.ytimg.com/vi/{r.yt_id}/hqdefault.jpg" if r.yt_id else None,
            "source": r.source, "description": r.description, "module_id": r.module_id, "chapter_id": r.chapter_id, "shared": r.shared,
            "mine": r.owner_id == me.id, "can_edit": r.owner_id == me.id or me.role == "admin", "added_by": owners.get(r.owner_id) if r.owner_id else None, "created_at": r.created_at.isoformat()}

def owners_of(db: Session, rows):
    ids = {r.owner_id for r in rows if r.owner_id}
    return {u.id: u.name for u in db.query(User).filter(User.id.in_(ids))} if ids else {}

class ResIn(BaseModel):
    url: str = Field(min_length=4, max_length=1000)
    title: str = Field(min_length=2, max_length=250)
    description: str = Field(default="", max_length=1500)
    source: str = Field(default="", max_length=120)
    module_id: str | None = None
    chapter_id: str | None = None
    kind: str | None = None
    shared: bool = False

class ResPatch(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=250)
    description: str | None = Field(default=None, max_length=1500)
    source: str | None = Field(default=None, max_length=120)
    module_id: str | None = None
    chapter_id: str | None = None
    shared: bool | None = None

def check_scope(db: Session, module_id, chapter_id):
    if chapter_id:
        ch = db.get(Chapter, chapter_id)
        if not ch: raise HTTPException(404, "Chapitre introuvable")
        return ch.module_id, chapter_id
    if module_id and not db.get(Module, module_id): raise HTTPException(404, "Module introuvable")
    return module_id or None, None

@router.get("")
def list_resources(module: str | None = None, chapter: str | None = None, kind: str | None = None, q: str | None = None, limit: int = Query(200, le=500),
                   db: Session = Depends(get_db), me: User = Depends(current_user)):
    qs = db.query(Resource).filter(or_(Resource.shared == True, Resource.owner_id == me.id))  # noqa: E712
    if module: qs = qs.filter(Resource.module_id == module)
    if chapter: qs = qs.filter(Resource.chapter_id == chapter)
    if kind: qs = qs.filter(Resource.kind == kind)
    if q: qs = qs.filter(or_(Resource.title.ilike(f"%{q}%"), Resource.description.ilike(f"%{q}%"), Resource.source.ilike(f"%{q}%")))
    rows = qs.order_by(Resource.id.desc()).limit(limit).all(); ow = owners_of(db, rows)
    return {"resources": [out(r, me, ow) for r in rows]}

@router.get("/preview")
def preview(url: str, me: User = Depends(current_user)):
    """Pré-remplit titre et chaîne d'une vidéo YouTube via oEmbed (si le serveur a accès à Internet). Sinon : saisie manuelle."""
    url = clean_url(url); vid = youtube_id(url)
    if not vid: return {"ok": False, "kind": "pdf" if url.lower().split("?")[0].endswith(".pdf") else "link", "yt_id": None}
    try:
        r = httpx.get("https://www.youtube.com/oembed", params={"url": f"https://www.youtube.com/watch?v={vid}", "format": "json"}, timeout=5)
        r.raise_for_status(); j = r.json()
        return {"ok": True, "kind": "video", "yt_id": vid, "title": j.get("title", ""), "source": j.get("author_name", "")}
    except Exception:
        return {"ok": False, "kind": "video", "yt_id": vid, "note": "Titre non récupéré automatiquement : saisissez-le."}

@router.post("")
def create(b: ResIn, db: Session = Depends(get_db), me: User = Depends(current_user)):
    if b.shared and me.role != "admin": raise HTTPException(403, "Seul un administrateur peut partager une ressource avec tous les étudiants.")
    url = clean_url(b.url); vid = youtube_id(url); mod, ch = check_scope(db, b.module_id, b.chapter_id)
    kind = b.kind if b.kind in ("video", "link", "pdf") else ("video" if vid else "pdf" if url.lower().split("?")[0].endswith(".pdf") else "link")
    r = Resource(owner_id=me.id, shared=b.shared, kind=kind, title=b.title.strip(), url=url, yt_id=vid, source=b.source.strip(), description=b.description.strip(), module_id=mod, chapter_id=ch)
    db.add(r); db.commit(); db.refresh(r); return out(r, me, {me.id: me.name})

def get_owned(db: Session, rid: int, me: User) -> Resource:
    r = db.get(Resource, rid)
    if not r: raise HTTPException(404, "Ressource introuvable")
    if r.owner_id != me.id and me.role != "admin": raise HTTPException(403, "Vous ne pouvez modifier que vos propres ressources.")
    return r

@router.patch("/{rid}")
def patch(rid: int, b: ResPatch, db: Session = Depends(get_db), me: User = Depends(current_user)):
    r = get_owned(db, rid, me); d = b.model_dump(exclude_unset=True)
    if "shared" in d:
        if d["shared"] and me.role != "admin": raise HTTPException(403, "Seul un administrateur peut partager une ressource.")
        r.shared = bool(d["shared"])
    if "module_id" in d or "chapter_id" in d:
        r.module_id, r.chapter_id = check_scope(db, d.get("module_id", r.module_id), d.get("chapter_id"))
    for k in ("title", "description", "source"):
        if k in d and d[k] is not None: setattr(r, k, d[k].strip())
    db.commit(); return out(r, me, owners_of(db, [r]))

@router.delete("/{rid}")
def delete(rid: int, db: Session = Depends(get_db), me: User = Depends(current_user)):
    r = get_owned(db, rid, me); db.delete(r); db.commit(); return {"ok": True}

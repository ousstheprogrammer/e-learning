from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import InfoPage, User
from ..security import current_user, admin_user
from ..seed import info_sage_femme as default_sf
from .resources import clean_url

router = APIRouter(prefix="/api/info")
KINDS = {"officiel", "presse", "orientation", "autre"}
DEFAULTS = {default_sf.SLUG: default_sf}

class SectionIn(BaseModel):
    heading: str = Field(min_length=1, max_length=150)
    icon: str = Field(default="Info", max_length=40)
    body: str = Field(default="", max_length=6000)

class SourceIn(BaseModel):
    title: str = Field(min_length=2, max_length=250)
    url: str = Field(min_length=4, max_length=1000)
    kind: str = "autre"
    note: str = Field(default="", max_length=250)

class PageIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    intro: str = Field(default="", max_length=3000)
    sections: list[SectionIn] = Field(max_length=20)
    sources: list[SourceIn] = Field(default_factory=list, max_length=30)
    reviewed_on: str = Field(default="", max_length=20)

def out(p: InfoPage, me: User):
    return {"slug": p.slug, "title": p.title, "intro": p.intro, "sections": p.sections, "sources": p.sources, "reviewed_on": p.reviewed_on,
            "updated_at": p.updated_at.isoformat(), "updated_by": p.updated_by, "origin": "external", "can_edit": me.role == "admin", "has_default": p.slug in DEFAULTS}

@router.get("")
def list_pages(db: Session = Depends(get_db), me: User = Depends(current_user)):
    return {"pages": [{"slug": p.slug, "title": p.title} for p in db.query(InfoPage).order_by(InfoPage.title)]}

@router.get("/{slug}")
def get_page(slug: str, db: Session = Depends(get_db), me: User = Depends(current_user)):
    p = db.get(InfoPage, slug)
    if not p: raise HTTPException(404, "Page introuvable")
    return out(p, me)

@router.put("/{slug}")
def save_page(slug: str, body: PageIn, db: Session = Depends(get_db), me: User = Depends(admin_user)):
    p = db.get(InfoPage, slug)
    if not p: raise HTTPException(404, "Page introuvable")
    srcs = []
    for s in body.sources:
        srcs.append({"title": s.title.strip(), "url": clean_url(s.url), "kind": s.kind if s.kind in KINDS else "autre", "note": s.note.strip()})
    p.title = body.title.strip(); p.intro = body.intro.strip()
    p.sections = [{"heading": s.heading.strip(), "icon": s.icon.strip() or "Info", "body": s.body.strip()} for s in body.sections]
    p.sources = srcs; p.reviewed_on = body.reviewed_on.strip()
    p.updated_at = datetime.now(timezone.utc).replace(tzinfo=None); p.updated_by = me.name
    db.commit(); return out(p, me)

@router.post("/{slug}/reset")
def reset_page(slug: str, db: Session = Depends(get_db), me: User = Depends(admin_user)):
    """Restaure le contenu d'origine fourni avec l'application."""
    m = DEFAULTS.get(slug); p = db.get(InfoPage, slug)
    if not m or not p: raise HTTPException(404, "Pas de contenu d'origine pour cette page")
    p.title, p.intro, p.sections, p.sources, p.reviewed_on = m.TITLE, m.INTRO, m.SECTIONS, m.SOURCES, m.REVIEWED_ON
    p.updated_at = datetime.now(timezone.utc).replace(tzinfo=None); p.updated_by = "Contenu d'origine"
    db.commit(); return out(p, me)

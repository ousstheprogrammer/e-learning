from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import *
from ..security import admin_user, hash_pw
from ..services.rag import INDEX

router = APIRouter(prefix="/api/admin", dependencies=[Depends(admin_user)])

@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    return {"users": db.query(func.count(User.id)).scalar(), "students": db.query(func.count(User.id)).filter(User.role == "student").scalar(),
            "modules": db.query(func.count(Module.id)).scalar(), "chapters": db.query(func.count(Chapter.id)).scalar(),
            "questions": db.query(func.count(Question.id)).filter(Question.status == "published").scalar(),
            "pending_questions": db.query(func.count(Question.id)).filter(Question.status == "pending").scalar(),
            "unvalidated": db.query(func.count(Question.id)).filter(Question.status == "published", Question.validated == False).scalar(),  # noqa: E712
            "pending_cards": db.query(func.count(Flashcard.id)).filter(Flashcard.status == "pending").scalar(),
            "documents": db.query(func.count(Document.id)).scalar(), "attempts": db.query(func.count(Attempt.id)).scalar(),
            "avg_score": db.query(func.avg(Attempt.score * 100.0 / Attempt.total)).filter(Attempt.total > 0).scalar(),
            "active_7d": db.query(func.count(func.distinct(Activity.user_id))).filter(Activity.created_at >= func.datetime("now", "-7 day")).scalar() if db.bind.dialect.name == "sqlite" else None,
            "by_module": [{"id": m.id, "title": m.title, "chapters": len(m.chapters), "attempts": db.query(func.count(Attempt.id)).filter(Attempt.module_id == m.id).scalar()} for m in db.query(Module).order_by(Module.position)]}

# ---- Utilisateurs ----
@router.get("/users")
def users(db: Session = Depends(get_db)):
    return [{"id": u.id, "email": u.email, "name": u.name, "role": u.role, "active": u.active, "created_at": u.created_at.isoformat(), "last_login": u.last_login.isoformat() if u.last_login else None,
             "attempts": db.query(func.count(Attempt.id)).filter(Attempt.user_id == u.id).scalar()} for u in db.query(User).order_by(User.id.desc())]

class UserPatch(BaseModel):
    role: str | None = None
    active: bool | None = None
    password: str | None = Field(None, min_length=8)

@router.patch("/users/{uid}")
def patch_user(uid: int, b: UserPatch, admin: User = Depends(admin_user), db: Session = Depends(get_db)):
    u = db.get(User, uid)
    if not u: raise HTTPException(404, "Utilisateur introuvable")
    if u.id == admin.id and (b.role == "student" or b.active is False): raise HTTPException(400, "Vous ne pouvez pas retirer vos propres droits ni vous désactiver.")
    if b.role in ("student", "admin"): u.role = b.role
    if b.active is not None: u.active = b.active
    if b.password: u.password_hash = hash_pw(b.password)
    db.commit(); return {"ok": True}

# ---- Modules et chapitres ----
class ModuleIn(BaseModel):
    id: str = Field(pattern=r"^[a-z0-9\-]{2,30}$")
    title: str = Field(min_length=2, max_length=200)
    short: str = ""
    description: str = ""
    color: str = "#4f6bff"
    icon: str = "BookOpen"
    objectives: list[str] = []

@router.post("/modules")
def add_module(b: ModuleIn, db: Session = Depends(get_db)):
    if db.get(Module, b.id): raise HTTPException(409, "Identifiant déjà utilisé")
    db.add(Module(**b.model_dump(), position=db.query(func.count(Module.id)).scalar())); db.commit(); return {"ok": True}

@router.delete("/modules/{mid}")
def del_module(mid: str, db: Session = Depends(get_db)):
    m = db.get(Module, mid)
    if not m: raise HTTPException(404, "Introuvable")
    for c in m.chapters: _purge_chapter(db, c.id)
    db.delete(m); db.commit(); return {"ok": True}

class ChapterIn(BaseModel):
    module_id: str
    title: str = Field(min_length=2, max_length=250)
    summary: str = ""
    src: str = ""
    points: list[str] = []
    status: str = "draft"

@router.post("/chapters")
def add_chapter(b: ChapterIn, db: Session = Depends(get_db)):
    if not db.get(Module, b.module_id): raise HTTPException(404, "Module inconnu")
    n = db.query(func.count(Chapter.id)).filter(Chapter.module_id == b.module_id).scalar()
    cid = f"{b.module_id}-c{n + 1}-{abs(hash(b.title)) % 9999}"
    secs = [{"title": b.title, "points": b.points, "src": b.src, "defs": [], "table": None, "note": None}] if b.points else []
    db.add(Chapter(id=cid, module_id=b.module_id, position=n, title=b.title, src=b.src, summary=b.summary, sections=secs, status=b.status)); db.commit()
    return {"id": cid}

class ChapterPatch(BaseModel):
    title: str | None = None
    summary: str | None = None
    status: str | None = None

@router.patch("/chapters/{cid}")
def patch_chapter(cid: str, b: ChapterPatch, db: Session = Depends(get_db)):
    c = db.get(Chapter, cid)
    if not c: raise HTTPException(404, "Introuvable")
    for k, v in b.model_dump(exclude_none=True).items(): setattr(c, k, v)
    db.commit(); return {"ok": True}

def _purge_chapter(db, cid):
    db.query(QuestionResult).filter(QuestionResult.chapter_id == cid).delete()
    db.query(CardState).filter(CardState.card_id.in_(db.query(Flashcard.id).filter(Flashcard.chapter_id == cid))).delete(synchronize_session=False)
    db.query(Flashcard).filter(Flashcard.chapter_id == cid).delete()
    db.query(Question).filter(Question.chapter_id == cid).delete()
    db.query(ChapterProgress).filter(ChapterProgress.chapter_id == cid).delete()
    db.query(PlanItem).filter(PlanItem.chapter_id == cid).delete()

@router.delete("/chapters/{cid}")
def del_chapter(cid: str, db: Session = Depends(get_db)):
    c = db.get(Chapter, cid)
    if not c: raise HTTPException(404, "Introuvable")
    _purge_chapter(db, cid); db.delete(c); db.commit(); return {"ok": True}

# ---- Validation des contenus générés ----
@router.get("/questions")
def questions(status: str = "pending", validated: bool | None = None, chapter: str | None = None, limit: int = 100, db: Session = Depends(get_db)):
    q = db.query(Question)
    if status != "all": q = q.filter(Question.status == status)
    if validated is not None: q = q.filter(Question.validated == validated)
    if chapter: q = q.filter(Question.chapter_id == chapter)
    titles = {c.id: c.title for c in db.query(Chapter).all()}
    return [{"id": x.id, "chapter_id": x.chapter_id, "chapter": titles.get(x.chapter_id), "type": x.type, "difficulty": x.difficulty, "prompt": x.prompt, "options": x.options,
             "answer": x.answer, "explanation": x.explanation, "src": x.src, "origin": x.origin, "status": x.status, "validated": x.validated} for x in q.order_by(Question.id.desc()).limit(limit)]

class QPatch(BaseModel):
    status: str | None = None
    validated: bool | None = None
    prompt: str | None = None
    explanation: str | None = None
    difficulty: str | None = None

@router.patch("/questions/{qid}")
def patch_q(qid: int, b: QPatch, db: Session = Depends(get_db)):
    q = db.get(Question, qid)
    if not q: raise HTTPException(404, "Introuvable")
    for k, v in b.model_dump(exclude_none=True).items(): setattr(q, k, v)
    if b.status == "published" and b.validated is None: q.validated = True
    db.commit(); return {"ok": True}

@router.delete("/questions/{qid}")
def del_q(qid: int, db: Session = Depends(get_db)):
    db.query(QuestionResult).filter(QuestionResult.question_id == qid).delete(); db.query(Question).filter(Question.id == qid).delete(); db.commit(); return {"ok": True}

@router.get("/cards")
def pending_cards(db: Session = Depends(get_db)):
    return [{"id": c.id, "chapter_id": c.chapter_id, "front": c.front, "back": c.back, "src": c.src, "origin": c.origin} for c in db.query(Flashcard).filter(Flashcard.status == "pending").limit(200)]

@router.patch("/cards/{cid}")
def patch_card(cid: int, status: str, db: Session = Depends(get_db)):
    c = db.get(Flashcard, cid)
    if not c: raise HTTPException(404, "Introuvable")
    if status == "rejected":
        db.delete(c)
    else:
        c.status = "published"
    db.commit(); return {"ok": True}

@router.get("/documents")
def all_docs(db: Session = Depends(get_db)):
    from .ai import doc_out
    owners = {u.id: u.email for u in db.query(User).all()}
    return [{**doc_out(d), "owner": owners.get(d.owner_id, "support officiel")} for d in db.query(Document).order_by(Document.id.desc()).limit(300)]

@router.post("/reindex")
def reindex():
    INDEX.invalidate(); return {"ok": True}

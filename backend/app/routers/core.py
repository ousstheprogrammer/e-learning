from datetime import datetime, timedelta, date
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import *
from ..security import hash_pw, verify_pw, make_token, current_user

router = APIRouter(prefix="/api")

def user_out(u: User):
    return {"id": u.id, "email": u.email, "name": u.name, "role": u.role, "lang": u.lang, "theme": u.theme,
            "daily_goal_min": u.daily_goal_min, "external_on": u.external_on}

# ---------- Auth ----------
class RegisterIn(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=8, max_length=128)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

@router.post("/auth/register")
def register(b: RegisterIn, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == b.email.lower()).first():
        raise HTTPException(409, "Un compte existe déjà avec cet e-mail")
    u = User(email=b.email.lower(), name=b.name.strip(), password_hash=hash_pw(b.password))
    u.last_login = datetime.utcnow(); db.add(u); db.commit()
    return {"token": make_token(u), "user": user_out(u)}

@router.post("/auth/login")
def login(b: LoginIn, db: Session = Depends(get_db)):
    u = db.query(User).filter(User.email == b.email.lower()).first()
    if not u or not verify_pw(b.password, u.password_hash):
        raise HTTPException(401, "E-mail ou mot de passe incorrect")
    if not u.active:
        raise HTTPException(403, "Compte désactivé")
    u.last_login = datetime.utcnow(); db.commit()
    return {"token": make_token(u), "user": user_out(u)}

@router.get("/auth/me")
def me(u: User = Depends(current_user)):
    return user_out(u)

class ProfileIn(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=100)
    lang: str | None = None
    theme: str | None = None
    daily_goal_min: int | None = Field(None, ge=5, le=720)
    external_on: bool | None = None

@router.patch("/auth/me")
def update_me(b: ProfileIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    for k, v in b.model_dump(exclude_none=True).items():
        setattr(u, k, v)
    db.commit()
    return user_out(u)

class PwIn(BaseModel):
    old: str
    new: str = Field(min_length=8, max_length=128)

@router.post("/auth/password")
def change_pw(b: PwIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    if not verify_pw(b.old, u.password_hash):
        raise HTTPException(400, "Ancien mot de passe incorrect")
    u.password_hash = hash_pw(b.new); db.commit()
    return {"ok": True}

# ---------- Cours ----------
def words(ch: Chapter) -> int:
    return sum(len(" ".join(s["points"]).split()) for s in ch.sections)

def chapter_mastery(db: Session, uid: int, cids: list[str]):
    """Taux de réussite par chapitre (sur les 30 derniers résultats)."""
    out = {}
    for cid in cids:
        rows = db.query(QuestionResult.correct).filter(QuestionResult.user_id == uid, QuestionResult.chapter_id == cid).order_by(QuestionResult.id.desc()).limit(30).all()
        out[cid] = (sum(1 for r in rows if r[0]) / len(rows), len(rows)) if rows else (None, 0)
    return out

def module_card(db: Session, uid: int, m: Module):
    chs = [c for c in m.chapters if c.status != "missing"]
    ids = [c.id for c in chs]
    prog = {p.chapter_id: p for p in db.query(ChapterProgress).filter(ChapterProgress.user_id == uid, ChapterProgress.chapter_id.in_(ids or [""])).all()}
    done = sum(1 for c in ids if c in prog and prog[c].done)
    qn = db.query(func.count(Question.id)).filter(Question.chapter_id.in_(ids or [""]), Question.status == "published").scalar()
    cn = db.query(func.count(Flashcard.id)).filter(Flashcard.chapter_id.in_(ids or [""]), Flashcard.status == "published").scalar()
    seconds = sum(p.seconds for p in prog.values())
    return {"id": m.id, "title": m.title, "short": m.short, "color": m.color, "icon": m.icon, "teacher": m.teacher,
            "chapters": len(chs), "done": done, "progress": round(100 * done / len(chs)) if chs else 0, "questions": qn, "cards": cn,
            "seconds": seconds, "has_missing": any(c.status == "missing" for c in m.chapters) or bool(m.missing)}

@router.get("/modules")
def modules(u: User = Depends(current_user), db: Session = Depends(get_db)):
    return [module_card(db, u.id, m) for m in db.query(Module).filter(Module.status == "published").order_by(Module.position).all()]

@router.get("/modules/{mid}")
def module_detail(mid: str, u: User = Depends(current_user), db: Session = Depends(get_db)):
    m = db.get(Module, mid)
    if not m: raise HTTPException(404, "Module introuvable")
    card = module_card(db, u.id, m)
    ids = [c.id for c in m.chapters]
    prog = {p.chapter_id: p for p in db.query(ChapterProgress).filter(ChapterProgress.user_id == u.id, ChapterProgress.chapter_id.in_(ids)).all()}
    mast = chapter_mastery(db, u.id, ids)
    qcount = dict(db.query(Question.chapter_id, func.count()).filter(Question.chapter_id.in_(ids), Question.status == "published").group_by(Question.chapter_id).all())
    ccount = dict(db.query(Flashcard.chapter_id, func.count()).filter(Flashcard.chapter_id.in_(ids), Flashcard.status == "published").group_by(Flashcard.chapter_id).all())
    chs = []
    for c in m.chapters:
        p = prog.get(c.id)
        rate, n = mast[c.id]
        chs.append({"id": c.id, "title": c.title, "src": c.src, "summary": c.summary, "status": c.status, "note": c.note,
                    "questions": qcount.get(c.id, 0), "cards": ccount.get(c.id, 0), "done": bool(p and p.done), "seconds": p.seconds if p else 0,
                    "success": None if rate is None else round(100 * rate), "answered": n, "minutes": max(10, round(words(c) / 110) + 5)})
    return {**card, "description": m.description, "objectives": m.objectives, "docs": m.docs, "missing": m.missing, "chapter_list": chs}

@router.get("/chapters/{cid}")
def chapter_detail(cid: str, u: User = Depends(current_user), db: Session = Depends(get_db)):
    c = db.get(Chapter, cid)
    if not c: raise HTTPException(404, "Chapitre introuvable")
    p = db.get(ChapterProgress, (u.id, cid))
    m = c.module
    sibs = [{"id": x.id, "title": x.title, "status": x.status} for x in m.chapters]
    return {"id": c.id, "title": c.title, "src": c.src, "summary": c.summary, "sections": c.sections, "images": c.images, "note": c.note,
            "status": c.status, "module": {"id": m.id, "title": m.title, "color": m.color}, "siblings": sibs,
            "done": bool(p and p.done), "seconds": p.seconds if p else 0,
            "questions": db.query(func.count(Question.id)).filter(Question.chapter_id == cid, Question.status == "published").scalar(),
            "cards": db.query(func.count(Flashcard.id)).filter(Flashcard.chapter_id == cid, Flashcard.status == "published").scalar()}

class ProgIn(BaseModel):
    seconds: int = Field(0, ge=0, le=3600)
    done: bool | None = None

@router.post("/chapters/{cid}/progress")
def chapter_progress(cid: str, b: ProgIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    c = db.get(Chapter, cid)
    if not c: raise HTTPException(404, "Chapitre introuvable")
    p = db.get(ChapterProgress, (u.id, cid))
    if not p:
        p = ChapterProgress(user_id=u.id, chapter_id=cid, seconds=0, done=False); db.add(p)
    p.seconds = (p.seconds or 0) + b.seconds
    if b.done is not None:
        if b.done and not p.done:
            db.add(Activity(user_id=u.id, kind="chapter", label=f"Chapitre terminé : {c.title}", module_id=c.module_id, chapter_id=cid))
        p.done = b.done
    p.last_at = datetime.utcnow()
    if b.seconds >= 30:
        db.add(Activity(user_id=u.id, kind="read", label=f"Lecture : {c.title}", module_id=c.module_id, chapter_id=cid, seconds=b.seconds))
    db.commit()
    return {"ok": True, "seconds": p.seconds, "done": p.done}

# ---------- Dashboard ----------
def recommendations(db: Session, u: User):
    recs = []
    chs = db.query(Chapter).filter(Chapter.status == "published").all()
    mast = chapter_mastery(db, u.id, [c.id for c in chs])
    for c in chs:
        rate, n = mast[c.id]
        if rate is not None and n >= 3 and rate < 0.6:
            recs.append({"kind": "weak", "chapter_id": c.id, "module_id": c.module_id, "priority": 1,
                         "text": f"Tu dois revoir « {c.title} » : tes derniers résultats ({round(rate*100)} % de réussite) montrent des difficultés sur ce chapitre."})
    due = db.query(func.count(CardState.card_id)).filter(CardState.user_id == u.id, CardState.due <= datetime.utcnow()).scalar()
    if due:
        recs.append({"kind": "cards", "priority": 2, "text": f"{due} flashcard{'s' if due > 1 else ''} à revoir aujourd'hui (répétition espacée)."})
    ex = db.query(Exam).filter(Exam.user_id == u.id, Exam.date >= date.today()).order_by(Exam.date).first()
    if ex:
        days = (ex.date - date.today()).days
        mod = db.get(Module, ex.module_id)
        recs.append({"kind": "exam", "module_id": ex.module_id, "priority": 2, "text": f"{ex.title} dans {days} jour{'s' if days > 1 else ''} : planifie une révision de « {mod.title if mod else ex.module_id} »."})
    seen = {r[0] for r in db.query(ChapterProgress.chapter_id).filter(ChapterProgress.user_id == u.id).all()}
    fresh = [c for c in chs if c.id not in seen]
    if fresh and not recs:
        c = fresh[0]
        recs.append({"kind": "start", "chapter_id": c.id, "module_id": c.module_id, "priority": 3, "text": f"Commence par « {c.title} » ({c.module.title})."})
    elif fresh:
        recs.append({"kind": "new", "chapter_id": fresh[0].id, "module_id": fresh[0].module_id, "priority": 4, "text": f"Chapitre pas encore abordé : « {fresh[0].title} »."})
    return sorted(recs, key=lambda r: r["priority"])[:5]

@router.get("/dashboard")
def dashboard(u: User = Depends(current_user), db: Session = Depends(get_db)):
    mods = db.query(Module).filter(Module.status == "published").order_by(Module.position).all()
    cards = [module_card(db, u.id, m) for m in mods]
    total_ch = sum(c["chapters"] for c in cards); done_ch = sum(c["done"] for c in cards)
    att = db.query(Attempt).filter(Attempt.user_id == u.id)
    quizzes = att.count()
    exams = att.filter(Attempt.mode.in_(["exam", "final"])).all()
    avg_exam = round(100 * sum(a.score / a.total for a in exams if a.total) / len([a for a in exams if a.total])) if any(a.total for a in exams) else None
    today0 = datetime.combine(date.today(), datetime.min.time())
    secs_total = db.query(func.coalesce(func.sum(Activity.seconds), 0)).filter(Activity.user_id == u.id).scalar()
    secs_today = db.query(func.coalesce(func.sum(Activity.seconds), 0)).filter(Activity.user_id == u.id, Activity.created_at >= today0).scalar()
    last = db.query(ChapterProgress).filter(ChapterProgress.user_id == u.id).order_by(ChapterProgress.last_at.desc()).first()
    cont = None
    if last:
        c = db.get(Chapter, last.chapter_id)
        cont = {"chapter_id": c.id, "title": c.title, "module": c.module.title, "color": c.module.color, "module_id": c.module_id, "done": last.done, "at": last.last_at.isoformat()}
    exams_up = db.query(Exam).filter(Exam.user_id == u.id, Exam.date >= date.today()).order_by(Exam.date).limit(4).all()
    acts = db.query(Activity).filter(Activity.user_id == u.id).order_by(Activity.id.desc()).limit(8).all()
    due = db.query(func.count(CardState.card_id)).filter(CardState.user_id == u.id, CardState.due <= datetime.utcnow()).scalar()
    plan_today = db.query(PlanItem).filter(PlanItem.user_id == u.id, PlanItem.date == date.today()).order_by(PlanItem.id).all()
    return {
        "user": user_out(u), "modules": cards, "modules_count": len(cards),
        "progress": round(100 * done_ch / total_ch) if total_ch else 0, "chapters_done": done_ch, "chapters_total": total_ch,
        "quizzes": quizzes, "avg_exam": avg_exam, "exams_count": len(exams),
        "minutes_total": round(secs_total / 60), "minutes_today": round(secs_today / 60), "goal_min": u.daily_goal_min,
        "continue": cont, "cards_due": due,
        "exams": [{"id": e.id, "title": e.title, "module_id": e.module_id, "date": e.date.isoformat(), "days": (e.date - date.today()).days} for e in exams_up],
        "activities": [{"kind": a.kind, "label": a.label, "at": a.created_at.isoformat(), "module_id": a.module_id, "chapter_id": a.chapter_id} for a in acts],
        "recommendations": recommendations(db, u),
        "today_plan": [{"id": p.id, "title": p.title, "minutes": p.minutes, "done": p.done, "kind": p.kind, "chapter_id": p.chapter_id, "module_id": p.module_id} for p in plan_today],
    }

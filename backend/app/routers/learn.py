import random, re, unicodedata
from datetime import datetime, timedelta, date
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..db import get_db
from ..models import *
from ..security import current_user
from .core import chapter_mastery, words

router = APIRouter(prefix="/api")
Date = date

# ================= Moteur de quiz =================
def _n(s) -> str:
    s = unicodedata.normalize("NFKD", str(s).lower().strip())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[\s×x\.\,;:!?\"'’()\[\]-]+", "", s)

def grade(q: Question, ans) -> bool | None:
    """Retourne True/False ; None si la réponse est vide."""
    if ans is None or ans == "" or ans == []:
        return None
    t = q.type
    try:
        if t == "single": return int(ans) == q.answer
        if t == "tf": return bool(ans) == bool(q.answer)
        if t == "multi": return sorted(int(a) for a in ans) == sorted(q.answer)
        if t == "fill": return _n(ans) in {_n(a) for a in q.answer}
        if t == "match":
            want = {a: b for a, b in q.answer}
            got = {p[0]: p[1] for p in ans if p and p[1]}
            return len(got) == len(want) and all(got.get(k) == v for k, v in want.items())
        if t == "open":
            return bool(ans.get("self")) if isinstance(ans, dict) else None
    except Exception:
        return False
    return False

def correct_display(q: Question):
    if q.type == "single": return q.options[q.answer]
    if q.type == "multi": return [q.options[i] for i in q.answer]
    if q.type == "tf": return "Vrai" if q.answer else "Faux"
    if q.type == "fill": return q.answer[0]
    if q.type == "match": return [f"{a} → {b}" for a, b in q.answer]
    return q.answer

def public_q(q: Question, rng=None):
    d = {"id": q.id, "chapter_id": q.chapter_id, "type": q.type, "difficulty": q.difficulty, "prompt": q.prompt, "src": q.src,
         "origin": q.origin, "validated": q.validated, "image": q.image, "options": q.options}
    if q.type == "match":
        left = [a for a, _ in q.options]; right = [b for _, b in q.options]
        (rng or random).shuffle(right)
        d["options"] = {"left": left, "right": right}
    if q.type == "multi":
        d["multiple_hint"] = True
    return d

@router.get("/quiz/questions")
def get_questions(module: str | None = None, chapters: str | None = None, difficulty: str = "mixed", types: str | None = None,
                  n: int = Query(10, ge=1, le=100), shuffle: bool = True, u: User = Depends(current_user), db: Session = Depends(get_db)):
    qs = db.query(Question).join(Chapter, Chapter.id == Question.chapter_id).filter(Question.status == "published", Chapter.status == "published")
    if module: qs = qs.filter(Chapter.module_id == module)
    if chapters: qs = qs.filter(Question.chapter_id.in_(chapters.split(",")))
    if difficulty in ("easy", "medium", "hard"): qs = qs.filter(Question.difficulty == difficulty)
    if types: qs = qs.filter(Question.type.in_(types.split(",")))
    items = qs.all()
    if shuffle: random.shuffle(items)
    items = items[:n]
    title = {c.id: c.title for c in db.query(Chapter).filter(Chapter.id.in_({q.chapter_id for q in items} or {""})).all()}
    out = []
    for q in items:
        d = public_q(q); d["chapter_title"] = title.get(q.chapter_id, ""); out.append(d)
    return {"questions": out, "available": qs.count()}

class CheckIn(BaseModel):
    question_id: int
    answer: object = None

@router.post("/quiz/check")
def check(b: CheckIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    q = db.get(Question, b.question_id)
    if not q: raise HTTPException(404, "Question introuvable")
    ok = grade(q, b.answer)
    return {"correct": ok, "explanation": q.explanation, "src": q.src, "answer": correct_display(q), "self_assessed": q.type == "open"}

class AnsIn(BaseModel):
    question_id: int
    answer: object = None

class SubmitIn(BaseModel):
    mode: str = "quiz"
    module_id: str | None = None
    chapter_ids: list[str] = []
    difficulty: str = "mixed"
    duration_s: int = 0
    limit_s: int | None = None
    answers: list[AnsIn]

@router.post("/quiz/submit")
def submit(b: SubmitIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    if not b.answers: raise HTTPException(400, "Aucune question")
    qs = {q.id: q for q in db.query(Question).filter(Question.id.in_([a.question_id for a in b.answers])).all()}
    titles = {c.id: c.title for c in db.query(Chapter).all()}
    att = Attempt(user_id=u.id, mode=b.mode if b.mode in ("quiz", "exam", "final") else "quiz", module_id=b.module_id, chapter_ids=b.chapter_ids,
                  difficulty=b.difficulty, duration_s=b.duration_s, limit_s=b.limit_s, total=len(b.answers))
    db.add(att); db.flush()
    details, score, per = [], 0, {}
    for a in b.answers:
        q = qs.get(a.question_id)
        if not q: continue
        ok = grade(q, a.answer)
        okb = bool(ok)
        score += 1 if okb else 0
        db.add(QuestionResult(user_id=u.id, attempt_id=att.id, question_id=q.id, chapter_id=q.chapter_id, correct=okb))
        p = per.setdefault(q.chapter_id, {"chapter_id": q.chapter_id, "title": titles.get(q.chapter_id, ""), "correct": 0, "total": 0})
        p["total"] += 1; p["correct"] += 1 if okb else 0
        details.append({"question_id": q.id, "chapter_id": q.chapter_id, "type": q.type, "prompt": q.prompt, "options": q.options if q.type != "match" else None,
                        "user_answer": a.answer, "answered": ok is not None, "correct": okb, "answer": correct_display(q), "explanation": q.explanation,
                        "src": q.src, "origin": q.origin, "self_assessed": q.type == "open"})
    att.score = score; att.total = len(details); att.details = [{"q": d["question_id"], "ok": d["correct"]} for d in details]
    mod = db.get(Module, b.module_id) if b.module_id else None
    label = {"quiz": "Quiz", "exam": "Examen blanc", "final": "Examen final"}[att.mode]
    db.add(Activity(user_id=u.id, kind=att.mode, label=f"{label} : {score}/{att.total}" + (f" — {mod.title}" if mod else ""), module_id=b.module_id, seconds=b.duration_s))
    db.commit()
    chapters = []
    for p in per.values():
        pct = round(100 * p["correct"] / p["total"])
        chapters.append({**p, "pct": pct, "level": "mastered" if pct >= 80 else ("medium" if pct >= 60 else "weak")})
    chapters.sort(key=lambda x: x["pct"])
    program = [{"chapter_id": c["chapter_id"], "title": c["title"],
                "advice": ("Relis la fiche, puis refais un quiz ciblé et 10 flashcards." if c["level"] == "weak" else "Un quiz de consolidation suffit.")}
               for c in chapters if c["level"] != "mastered"]
    return {"attempt_id": att.id, "score": score, "total": att.total, "pct": round(100 * score / att.total) if att.total else 0,
            "note20": round(20 * score / att.total, 1) if att.total else 0, "duration_s": b.duration_s, "details": details,
            "chapters": chapters, "program": program, "mastered": [c for c in chapters if c["level"] == "mastered"], "weak": [c for c in chapters if c["level"] == "weak"]}

@router.get("/quiz/attempts")
def attempts(limit: int = 50, u: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(Attempt).filter(Attempt.user_id == u.id).order_by(Attempt.id.desc()).limit(limit).all()
    mods = {m.id: m.title for m in db.query(Module).all()}
    return [{"id": a.id, "mode": a.mode, "module_id": a.module_id, "module": mods.get(a.module_id), "score": a.score, "total": a.total,
             "pct": round(100 * a.score / a.total) if a.total else 0, "difficulty": a.difficulty, "duration_s": a.duration_s, "at": a.created_at.isoformat()} for a in rows]

# ================= Flashcards (répétition espacée SM-2 simplifiée) =================
def cat_of(s: CardState | None) -> str:
    if not s or s.reps == 0: return "new"
    return "mastered" if s.interval >= 21 else "learning"

def cards_query(db, u, module, chapter):
    q = db.query(Flashcard).join(Chapter, Chapter.id == Flashcard.chapter_id).filter(Flashcard.status == "published", Chapter.status == "published")
    if module: q = q.filter(Chapter.module_id == module)
    if chapter: q = q.filter(Flashcard.chapter_id == chapter)
    return q

@router.get("/cards")
def list_cards(module: str | None = None, chapter: str | None = None, mode: str = "due", limit: int = 30,
               u: User = Depends(current_user), db: Session = Depends(get_db)):
    cards = cards_query(db, u, module, chapter).all()
    states = {s.card_id: s for s in db.query(CardState).filter(CardState.user_id == u.id).all()}
    now = datetime.utcnow()
    def sel(c):
        s = states.get(c.id)
        if mode == "due": return (s is None) or s.due <= now
        if mode == "hard": return s is not None and (s.lapses > 0 or s.ease < 2.2)
        if mode == "new": return s is None or s.reps == 0
        return True
    pick = [c for c in cards if sel(c)]
    if mode == "due": pick.sort(key=lambda c: (states[c.id].due if c.id in states else datetime.min))
    if mode == "random" or mode == "hard": random.shuffle(pick)
    chs = {c.id: c.title for c in db.query(Chapter).all()}
    return {"cards": [{"id": c.id, "front": c.front, "back": c.back, "src": c.src, "chapter_id": c.chapter_id, "chapter": chs.get(c.chapter_id),
                       "category": cat_of(states.get(c.id)), "interval": states[c.id].interval if c.id in states else 0} for c in pick[:limit]],
            "total_matching": len(pick)}

@router.get("/cards/stats")
def card_stats(module: str | None = None, u: User = Depends(current_user), db: Session = Depends(get_db)):
    cards = cards_query(db, u, module, None).all()
    states = {s.card_id: s for s in db.query(CardState).filter(CardState.user_id == u.id).all()}
    now = datetime.utcnow()
    cats = {"new": 0, "learning": 0, "mastered": 0}
    due = hard = 0
    for c in cards:
        s = states.get(c.id); cats[cat_of(s)] += 1
        if s is None or s.due <= now: due += 1
        if s and (s.lapses > 0 or s.ease < 2.2): hard += 1
    by_ch = {}
    chs = {c.id: c for c in db.query(Chapter).all()}
    for c in cards:
        d = by_ch.setdefault(c.chapter_id, {"chapter_id": c.chapter_id, "title": chs[c.chapter_id].title, "module_id": chs[c.chapter_id].module_id, "total": 0, "mastered": 0})
        d["total"] += 1; d["mastered"] += 1 if cat_of(states.get(c.id)) == "mastered" else 0
    reviewed = [s for s in states.values() if s.reps > 0]
    retention = round(100 * (1 - sum(s.lapses for s in reviewed) / max(1, sum(s.reps + s.lapses for s in reviewed)))) if reviewed else None
    return {"total": len(cards), **cats, "due": due, "hard": hard, "retention": retention, "by_chapter": list(by_ch.values())}

class ReviewIn(BaseModel):
    grade: int = Field(ge=0, le=3)  # 0 à revoir, 1 difficile, 2 bien, 3 facile

@router.post("/cards/{cid}/review")
def review(cid: int, b: ReviewIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    c = db.get(Flashcard, cid)
    if not c: raise HTTPException(404, "Carte introuvable")
    s = db.get(CardState, (u.id, cid))
    if not s:
        s = CardState(user_id=u.id, card_id=cid, ease=2.5, interval=0, reps=0, lapses=0, due=datetime.utcnow()); db.add(s)
    g = b.grade
    if g == 0:
        s.lapses += 1; s.reps = 0; s.interval = 0; s.ease = max(1.3, s.ease - 0.2); s.due = datetime.utcnow() + timedelta(minutes=10)
    else:
        s.reps += 1
        if s.reps == 1: s.interval = 1 if g < 3 else 3
        elif s.reps == 2: s.interval = 3 if g < 3 else 6
        else: s.interval = max(1, round(s.interval * s.ease * (0.8 if g == 1 else (1.3 if g == 3 else 1.0))))
        s.ease = max(1.3, s.ease + (-0.15 if g == 1 else (0.15 if g == 3 else 0.0)))
        s.due = datetime.utcnow() + timedelta(days=s.interval)
    s.last = datetime.utcnow()
    db.commit()
    return {"interval": s.interval, "due": s.due.isoformat(), "category": cat_of(s), "ease": round(s.ease, 2)}

@router.post("/cards/session")
def card_session(count: int = 0, seconds: int = 0, u: User = Depends(current_user), db: Session = Depends(get_db)):
    if count:
        db.add(Activity(user_id=u.id, kind="cards", label=f"Flashcards : {count} cartes révisées", seconds=seconds)); db.commit()
    return {"ok": True}

# ================= Planificateur =================
class ExamIn(BaseModel):
    module_id: str
    title: str = Field(min_length=2, max_length=200)
    date: Date
    priority: bool = False

def exam_out(e): return {"id": e.id, "module_id": e.module_id, "title": e.title, "date": e.date.isoformat(), "priority": e.priority, "days": (e.date - date.today()).days}

@router.get("/planner")
def planner(u: User = Depends(current_user), db: Session = Depends(get_db)):
    exams = db.query(Exam).filter(Exam.user_id == u.id).order_by(Exam.date).all()
    items = db.query(PlanItem).filter(PlanItem.user_id == u.id).order_by(PlanItem.date, PlanItem.id).all()
    return {"exams": [exam_out(e) for e in exams],
            "items": [{"id": i.id, "date": i.date.isoformat(), "title": i.title, "kind": i.kind, "module_id": i.module_id, "chapter_id": i.chapter_id,
                       "minutes": i.minutes, "done": i.done, "manual": i.manual} for i in items]}

@router.post("/planner/exams")
def add_exam(b: ExamIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    if not db.get(Module, b.module_id): raise HTTPException(404, "Module inconnu")
    e = Exam(user_id=u.id, module_id=b.module_id, title=b.title, date=b.date, priority=b.priority); db.add(e); db.commit()
    return exam_out(e)

@router.delete("/planner/exams/{eid}")
def del_exam(eid: int, u: User = Depends(current_user), db: Session = Depends(get_db)):
    e = db.get(Exam, eid)
    if not e or e.user_id != u.id: raise HTTPException(404, "Introuvable")
    db.delete(e); db.commit(); return {"ok": True}

class GenIn(BaseModel):
    daily_minutes: int = Field(60, ge=10, le=720)
    priority_modules: list[str] = []
    rest_days: list[int] = []  # 0 = lundi … 6 = dimanche

@router.post("/planner/generate")
def generate_plan(b: GenIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    today = date.today()
    exams = db.query(Exam).filter(Exam.user_id == u.id, Exam.date >= today).order_by(Exam.date).all()
    if not exams: raise HTTPException(400, "Ajoutez d'abord au moins une date d'examen à venir.")
    db.query(PlanItem).filter(PlanItem.user_id == u.id, PlanItem.manual == False, PlanItem.done == False, PlanItem.date >= today).delete()  # noqa: E712
    used = {}  # date -> minutes déjà occupées
    for i in db.query(PlanItem).filter(PlanItem.user_id == u.id, PlanItem.date >= today).all():
        used[i.date] = used.get(i.date, 0) + i.minutes
    created = 0
    for ex in exams:
        chs = db.query(Chapter).filter(Chapter.module_id == ex.module_id, Chapter.status == "published").all()
        mast = chapter_mastery(db, u.id, [c.id for c in chs])
        prog = {p.chapter_id: p for p in db.query(ChapterProgress).filter(ChapterProgress.user_id == u.id).all()}
        boost = 1.5 if (ex.priority or ex.module_id in b.priority_modules) else 1.0
        need = []
        for c in chs:
            rate, n = mast[c.id]
            m = rate if rate is not None else (0.5 if (c.id in prog and prog[c.id].done) else 0.0)
            vol = max(15, round(words(c) / 80) + 10)
            weight = (1.0 - m * 0.9) * boost
            if rate is not None and rate >= 0.85 and c.id in prog and prog[c.id].done: continue  # déjà maîtrisé
            need.append([c, max(10, round(vol * weight))])
        need.sort(key=lambda x: -x[1])
        last = ex.date - timedelta(days=1)
        days = [today + timedelta(days=i) for i in range((last - today).days + 1)]
        days = [d for d in days if d.weekday() not in b.rest_days]
        if not days:
            db.add(PlanItem(user_id=u.id, date=ex.date, title=f"Examen : {ex.title}", kind="exam", module_id=ex.module_id, minutes=0, manual=False)); created += 1; continue
        # les 2 derniers jours : examen blanc + flashcards
        tail = days[-2:] if len(days) >= 4 else []
        for d in tail:
            for title, kind in ((f"Examen blanc — {db.get(Module, ex.module_id).title}", "exam"), ("Flashcards à revoir", "cards")):
                if used.get(d, 0) + 25 <= b.daily_minutes + 15:
                    db.add(PlanItem(user_id=u.id, date=d, title=title, kind=kind, module_id=ex.module_id, minutes=25)); used[d] = used.get(d, 0) + 25; created += 1; break
        study = [d for d in days if d not in tail] or days
        di = 0
        for c, mins in need:
            left = mins
            while left > 0 and di < len(study) * 3:
                d = study[di % len(study)]
                free = b.daily_minutes - used.get(d, 0)
                if free < 10:
                    di += 1; continue
                chunk = min(left, free, 45)
                db.add(PlanItem(user_id=u.id, date=d, title=f"Réviser : {c.title}", kind="study", module_id=ex.module_id, chapter_id=c.id, minutes=chunk))
                used[d] = used.get(d, 0) + chunk; left -= chunk; created += 1
                if used[d] >= b.daily_minutes - 9: di += 1
            if left > 0: break  # temps insuffisant
        db.add(PlanItem(user_id=u.id, date=ex.date, title=f"Examen : {ex.title}", kind="exam", module_id=ex.module_id, minutes=0)); created += 1
    db.commit()
    return {"created": created}

class ItemIn(BaseModel):
    date: Date
    title: str = Field(min_length=2, max_length=250)
    minutes: int = Field(30, ge=0, le=720)
    module_id: str | None = None
    chapter_id: str | None = None
    kind: str = "custom"

class ItemPatch(BaseModel):
    date: Date | None = None
    title: str | None = None
    minutes: int | None = None
    done: bool | None = None

@router.post("/planner/items")
def add_item(b: ItemIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    i = PlanItem(user_id=u.id, manual=True, **b.model_dump()); db.add(i); db.commit(); return {"id": i.id}

@router.patch("/planner/items/{iid}")
def patch_item(iid: int, b: ItemPatch, u: User = Depends(current_user), db: Session = Depends(get_db)):
    i = db.get(PlanItem, iid)
    if not i or i.user_id != u.id: raise HTTPException(404, "Introuvable")
    for k, v in b.model_dump(exclude_none=True).items(): setattr(i, k, v)
    if b.date or b.title or b.minutes: i.manual = True
    db.commit(); return {"ok": True}

@router.delete("/planner/items/{iid}")
def del_item(iid: int, u: User = Depends(current_user), db: Session = Depends(get_db)):
    i = db.get(PlanItem, iid)
    if not i or i.user_id != u.id: raise HTTPException(404, "Introuvable")
    db.delete(i); db.commit(); return {"ok": True}

# ================= Analytics =================
@router.get("/analytics")
def analytics(u: User = Depends(current_user), db: Session = Depends(get_db)):
    mods = db.query(Module).filter(Module.status == "published").order_by(Module.position).all()
    chs = db.query(Chapter).filter(Chapter.status == "published").all()
    mast = chapter_mastery(db, u.id, [c.id for c in chs])
    prog = {p.chapter_id: p for p in db.query(ChapterProgress).filter(ChapterProgress.user_id == u.id).all()}
    per_mod, per_ch = [], []
    for m in mods:
        mc = [c for c in chs if c.module_id == m.id]
        done = sum(1 for c in mc if c.id in prog and prog[c.id].done)
        rates = [mast[c.id][0] for c in mc if mast[c.id][0] is not None]
        secs = sum(prog[c.id].seconds for c in mc if c.id in prog)
        secs += db.query(func.coalesce(func.sum(Activity.seconds), 0)).filter(Activity.user_id == u.id, Activity.module_id == m.id, Activity.kind.in_(["quiz", "exam", "final"])).scalar()
        per_mod.append({"id": m.id, "title": m.title, "short": m.title.split(" (")[0], "color": m.color, "progress": round(100 * done / len(mc)) if mc else 0,
                        "mastery": round(100 * sum(rates) / len(rates)) if rates else None, "minutes": round(secs / 60), "chapters": len(mc), "done": done})
        for c in mc:
            r, n = mast[c.id]
            per_ch.append({"id": c.id, "title": c.title, "module_id": m.id, "module": m.title, "color": m.color, "success": None if r is None else round(100 * r), "answered": n,
                           "done": bool(c.id in prog and prog[c.id].done)})
    atts = db.query(Attempt).filter(Attempt.user_id == u.id).order_by(Attempt.created_at).all()
    timeline = [{"id": a.id, "date": a.created_at.strftime("%d/%m"), "at": a.created_at.isoformat(), "pct": round(100 * a.score / a.total) if a.total else 0, "mode": a.mode, "module_id": a.module_id} for a in atts]
    # évolution : moyenne glissante sur 3
    for i, t in enumerate(timeline):
        w = timeline[max(0, i - 2): i + 1]; t["avg"] = round(sum(x["pct"] for x in w) / len(w))
    days = {}
    for a in db.query(Activity).filter(Activity.user_id == u.id, Activity.created_at >= datetime.utcnow() - timedelta(days=14)).all():
        k = a.created_at.strftime("%d/%m"); days[k] = days.get(k, 0) + a.seconds
    answered = [c for c in per_ch if c["success"] is not None and c["answered"] >= 3]
    strengths = sorted([c for c in answered if c["success"] >= 75], key=lambda c: -c["success"])[:5]
    weaknesses = sorted([c for c in answered if c["success"] < 60], key=lambda c: c["success"])[:5]
    from .core import recommendations
    return {"modules": per_mod, "chapters": per_ch, "timeline": timeline, "daily_minutes": [{"day": k, "minutes": round(v / 60)} for k, v in days.items()],
            "strengths": strengths, "weaknesses": weaknesses, "recommendations": recommendations(db, u),
            "mastery_global": round(sum(c["success"] for c in answered) / len(answered)) if answered else None}

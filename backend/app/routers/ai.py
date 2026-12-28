import re, shutil, uuid
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from ..db import get_db, SessionLocal
from ..models import *
from ..security import current_user
from .. import config
from ..services import extract as ex, llm, external
from ..services.rag import INDEX, tok

router = APIRouter(prefix="/api")

ALLOWED = {"pdf", "docx", "pptx", "png", "jpg", "jpeg", "webp", "bmp", "tif", "tiff", "txt", "md"}

def doc_out(d: Document):
    return {"id": d.id, "title": d.title, "filename": d.filename, "kind": d.kind, "module_id": d.module_id, "pages": d.pages, "chunks": d.chunks,
            "status": d.status, "ocr_pages": d.ocr_pages, "warnings": d.warnings[:30], "n_warnings": len(d.warnings), "error": d.error, "created_at": d.created_at.isoformat()}

# ---------------- Documents ----------------
def process(doc_id: int, path: str, filename: str):
    db = SessionLocal()
    try:
        d = db.get(Document, doc_id)
        pages, warnings, ocr = ex.extract(Path(path), filename)
        chunks = ex.chunk_pages(pages)
        if not chunks:
            d.status = "error"; d.error = "Aucun texte exploitable n'a pu être extrait (document scanné/illisible ?). Rien n'a été inventé."
            d.warnings = warnings; db.commit(); return
        embs = None
        try:
            embs = llm.embed([t for _, t in chunks])
        except Exception as e:
            warnings.append(f"Embeddings indisponibles ({type(e).__name__}) : recherche lexicale utilisée.")
        for i, (pno, t) in enumerate(chunks):
            db.add(DocChunk(doc_id=d.id, page=pno, label=f"{d.title}, p.{pno}", text=t, embedding=embs[i] if embs else None))
        d.pages = len(pages); d.chunks = len(chunks); d.ocr_pages = ocr; d.warnings = warnings; d.status = "ready"
        db.commit(); INDEX.invalidate()
    except Exception as e:
        db.rollback()
        d = db.get(Document, doc_id); d.status = "error"; d.error = f"{type(e).__name__}: {e}"; db.commit()
    finally:
        db.close()

@router.post("/documents")
async def upload(bg: BackgroundTasks, file: UploadFile = File(...), title: str = Form(""), module_id: str = Form(""),
                 u: User = Depends(current_user), db: Session = Depends(get_db)):
    ext = (file.filename or "").lower().rsplit(".", 1)[-1]
    if ext not in ALLOWED:
        raise HTTPException(400, f"Format .{ext} non pris en charge. Formats : PDF, DOCX, PPTX, images, TXT, MD.")
    dest = config.UPLOAD_DIR / f"{uuid.uuid4().hex}.{ext}"
    size = 0
    with dest.open("wb") as f:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > config.MAX_UPLOAD_MB * 1024 * 1024:
                f.close(); dest.unlink(missing_ok=True); raise HTTPException(413, f"Fichier trop volumineux (max {config.MAX_UPLOAD_MB} Mo)")
            f.write(chunk)
    d = Document(owner_id=u.id, title=title.strip() or Path(file.filename).stem, filename=file.filename, kind="upload",
                 module_id=module_id or None, status="processing")
    db.add(d); db.commit()
    bg.add_task(process, d.id, str(dest), file.filename)
    return doc_out(d)

@router.get("/documents")
def list_docs(u: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(Document).filter((Document.owner_id == u.id) | (Document.owner_id == None)).order_by(Document.kind.desc(), Document.id).all()  # noqa: E711
    return [doc_out(d) for d in rows]

@router.get("/documents/{did}")
def get_doc(did: int, u: User = Depends(current_user), db: Session = Depends(get_db)):
    d = db.get(Document, did)
    if not d or d.owner_id not in (None, u.id): raise HTTPException(404, "Document introuvable")
    chunks = db.query(DocChunk).filter(DocChunk.doc_id == did).order_by(DocChunk.page, DocChunk.id).limit(400).all()
    return {**doc_out(d), "passages": [{"page": c.page, "text": c.text} for c in chunks]}

@router.delete("/documents/{did}")
def del_doc(did: int, u: User = Depends(current_user), db: Session = Depends(get_db)):
    d = db.get(Document, did)
    if not d or d.owner_id != u.id: raise HTTPException(404, "Document introuvable (les supports officiels ne se suppriment pas ici)")
    db.query(DocChunk).filter(DocChunk.doc_id == did).delete(); db.delete(d); db.commit(); INDEX.invalidate()
    return {"ok": True}

@router.get("/search")
def search(q: str, module: str | None = None, doc_id: int | None = None, k: int = 6, u: User = Depends(current_user), db: Session = Depends(get_db)):
    return {"results": [{"doc": r["doc"], "page": r["page"], "label": r["label"], "text": r["text"], "score": round(r["score"], 3), "doc_id": r["doc_id"]}
                        for r in INDEX.search(db, q, u.id, k=k, module=module, doc_id=doc_id)]}

# ---------------- IA ----------------
@router.get("/ai/status")
def ai_status(u: User = Depends(current_user)):
    s = llm.status()
    s["external"] = {"pubmed": True}
    s["setup"] = ["LLM_PROVIDER=openai|anthropic", "LLM_API_URL=…  (inutile pour anthropic)", "LLM_API_KEY=…", "LLM_MODEL=…", "EMBED_API_URL / EMBED_MODEL (optionnel, recherche sémantique)"]
    return s

class TutorIn(BaseModel):
    message: str = Field(min_length=2, max_length=2000)
    module_id: str | None = None
    chapter_id: str | None = None
    doc_id: int | None = None
    lang: str = "fr"
    level: str = "normal"  # simple | normal | detail | debutant
    external: bool = False
    history: list[dict] = []

SYS = """Tu es EduSmart Tutor, assistant pédagogique pour étudiants en santé. Règles STRICTES :
1. Appuie-toi d'abord sur les EXTRAITS DE COURS fournis (balises [C1], [C2]…). Cite-les dans ta réponse avec leur numéro.
2. N'invente jamais une information, une valeur chiffrée ou une référence. Si le cours ne contient pas la réponse, dis-le clairement.
3. Tout ce qui ne vient PAS des extraits doit être placé dans une section distincte intitulée « Complément (hors cours) », avec la mention qu'il ne figure pas dans le cours du professeur. Ne présente jamais cela comme faisant partie du cours.
4. Signale les incertitudes ou contradictions.
5. Réponses simples et pédagogiques, exemples concrets. Niveau demandé : {level}. Langue de réponse : {lang}.
{ext}"""

def chapter_context(db: Session, cid: str):
    c = db.get(Chapter, cid)
    if not c: return []
    txt = "\n".join(f"{s['title']}: " + " ".join(s["points"]) for s in c.sections)
    return [{"doc": c.module.title, "page": 0, "label": f"{c.title} ({c.src})", "text": txt, "score": 1.0, "doc_id": 0}]

@router.post("/ai/tutor")
def tutor(b: TutorIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    passages = INDEX.search(db, b.message, u.id, k=5, module=b.module_id, doc_id=b.doc_id)
    if b.chapter_id: passages = chapter_context(db, b.chapter_id) + passages[:3]
    ext = external.pubmed(b.message, 3) if (b.external and u.external_on is not False) else None
    src = [{"n": i + 1, "label": p["label"], "doc": p["doc"], "page": p["page"], "text": p["text"][:700]} for i, p in enumerate(passages)]
    base = {"sources": src, "external": ext, "external_on": b.external}
    if not llm.status()["configured"]:
        return {**base, "mode": "retrieval", "answer": None,
                "notice": "L'assistant IA n'est pas configuré sur ce serveur (LLM_API_KEY / LLM_MODEL manquants). Voici les passages les plus pertinents de vos cours, avec leurs références ; aucune réponse n'est générée."}
    ctx = "\n\n".join(f"[C{p['n']}] ({p['label']})\n{p['text']}" for p in src) or "(aucun extrait pertinent trouvé dans les cours)"
    ext_txt = ""
    if ext and ext.get("items"):
        ext_txt = "ARTICLES PUBMED TROUVÉS (tu peux les mentionner comme compléments externes, sans rien ajouter à leur sujet) :\n" + "\n".join(f"- {i['title']} ({i['journal']}, {i['year']}) {i['url']}" for i in ext["items"])
    sysm = SYS.format(level={"simple": "très simple", "debutant": "débutant, vulgarisé", "detail": "détaillé", "normal": "standard"}.get(b.level, "standard"),
                      lang="arabe (termes scientifiques français entre parenthèses)" if b.lang == "ar" else "français",
                      ext=("Les compléments externes sont ACTIVÉS pour cette question." if b.external else "Les compléments externes sont DÉSACTIVÉS : n'ajoute rien hors cours."))
    msgs = [m for m in b.history[-6:] if m.get("role") in ("user", "assistant") and isinstance(m.get("content"), str)]
    msgs.append({"role": "user", "content": f"EXTRAITS DE COURS :\n{ctx}\n\n{ext_txt}\n\nQUESTION : {b.message}"})
    try:
        ans = llm.chat(sysm, msgs, max_tokens=1800)
    except Exception as e:
        raise HTTPException(502, f"Le service IA a répondu par une erreur ({type(e).__name__}). Vérifiez la configuration.")
    db.add(Activity(user_id=u.id, kind="tutor", label=f"Tuteur IA : {b.message[:80]}", module_id=b.module_id)); db.commit()
    return {**base, "mode": "ai", "answer": ans}

# ---------------- Génération à partir d'un cours ou d'un document ----------------
KINDS = {"summary", "fiche", "definitions", "concepts", "exam_questions", "qcm", "flashcards", "open", "exercises", "mock_exam"}

class GenIn(BaseModel):
    source_type: str  # chapter | document
    source_id: str
    kind: str
    n: int = Field(10, ge=1, le=30)

def source_text(db: Session, u: User, t: str, sid: str):
    if t == "chapter":
        c = db.get(Chapter, sid)
        if not c: raise HTTPException(404, "Chapitre introuvable")
        return c.title, c, "\n\n".join(f"## {s['title']} ({s['src']})\n" + "\n".join("- " + p for p in s["points"]) + "".join(f"\nDÉFINITION {d['term']} : {d['def']}" for d in s.get("defs", [])) for s in c.sections)
    d = db.get(Document, int(sid))
    if not d or d.owner_id not in (None, u.id): raise HTTPException(404, "Document introuvable")
    if d.status != "ready": raise HTTPException(409, "Ce document n'est pas encore prêt ou n'a pas pu être lu.")
    rows = db.query(DocChunk).filter(DocChunk.doc_id == d.id).order_by(DocChunk.page, DocChunk.id).all()
    return d.title, d, "\n\n".join(f"[p.{r.page}] {r.text}" for r in rows)

def sentences(t: str):
    return [s.strip() for s in re.split(r"(?<=[\.\!\?;])\s+|\n+", t) if 25 <= len(s.strip()) <= 320]

def extractive(kind: str, text: str, n: int):
    """Mode sans IA : extraction directe de phrases du cours (aucune génération de contenu)."""
    sents = sentences(re.sub(r"\[p\.\d+\]|## |\(.*?\)", "", text))
    defs = [s for s in sents if re.search(r"\b(est|sont|désigne|définit|correspond|consiste)\b", s) or ":" in s]
    freq = {}
    for s in sents:
        for w in set(tok(s)): freq[w] = freq.get(w, 0) + 1
    ranked = sorted(sents, key=lambda s: -sum(freq.get(w, 0) for w in set(tok(s))) / (len(tok(s)) + 5))
    if kind in ("summary", "fiche", "concepts"):
        return {"title": "Fiche extractive (sans IA)", "points": [s for s in sents if s in set(ranked[: max(n, 8)])], "definitions": defs[: n]}
    if kind == "definitions": return {"definitions": defs[: max(n, 10)]}
    return None

def build_prompt(kind: str, n: int):
    base = "À partir UNIQUEMENT du texte du cours fourni (n'invente rien, n'ajoute aucune notion hors cours), "
    j = {
        "summary": 'produis un résumé structuré. JSON: {"title":str,"sections":[{"heading":str,"points":[str]}]}',
        "fiche": 'produis une fiche de révision (notions essentielles). JSON: {"title":str,"key_points":[str],"definitions":[{"term":str,"def":str}],"to_memorize":[str]}',
        "definitions": 'extrais les définitions importantes. JSON: {"definitions":[{"term":str,"def":str,"page":str}]}',
        "concepts": 'liste les concepts à mémoriser. JSON: {"concepts":[{"concept":str,"why":str}]}',
        "exam_questions": f'propose {n} questions susceptibles d\'être posées à l\'examen. JSON: {{"questions":[str]}}',
        "qcm": f'génère {n} QCM variés. JSON: {{"questions":[{{"type":"single|multi|tf","difficulty":"easy|medium|hard","prompt":str,"options":[str],"answer":int ou [int] ou bool,"explanation":str,"src":str}}]}} (pour tf, options=["Vrai","Faux"] et answer booléen ; pour single answer = index ; pour multi liste d\'index)',
        "flashcards": f'génère {n} flashcards. JSON: {{"cards":[{{"front":str,"back":str,"src":str}}]}}',
        "open": f'génère {n} questions ouvertes avec réponse modèle. JSON: {{"questions":[{{"prompt":str,"model_answer":str,"src":str}}]}}',
        "exercises": f'génère {n} exercices d\'application. JSON: {{"exercises":[{{"statement":str,"solution":str}}]}}',
        "mock_exam": f'génère un examen blanc de {n} questions (QCM, vrai/faux, questions ouvertes), avec corrigé. JSON: {{"title":str,"duration_min":int,"questions":[{{"type":"single|multi|tf|open","prompt":str,"options":[str],"answer":object,"explanation":str,"src":str}}]}}',
    }[kind]
    return base + j + ". Indique dans « src » la page/section du cours concernée quand elle est visible. Langue : français."

@router.post("/ai/generate")
def generate(b: GenIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    if b.kind not in KINDS: raise HTTPException(400, "Type de génération inconnu")
    title, obj, text = source_text(db, u, b.source_type, b.source_id)
    text = text[:14000]
    if not llm.status()["configured"]:
        r = extractive(b.kind, text, b.n)
        if r is None:
            raise HTTPException(503, {"code": "ai_not_configured", "message": "La génération de " + b.kind + " nécessite le service IA, non configuré sur ce serveur.", "missing": llm.status()["missing"]})
        mode, content = "extractive", r
    else:
        try:
            content = llm.chat_json("Tu es un enseignant rigoureux. " + build_prompt(b.kind, b.n), f"COURS « {title} » :\n{text}", max_tokens=4500)
        except Exception as e:
            raise HTTPException(502, f"Échec de la génération IA ({type(e).__name__}). Réessayez.")
        mode = "ai"
    g = Generated(user_id=u.id, kind=b.kind, source=f"{b.source_type}:{b.source_id}:{title}", mode=mode, content=content); db.add(g)
    db.add(Activity(user_id=u.id, kind="generate", label=f"Génération ({b.kind}) : {title}"[:290])); db.commit()
    return {"id": g.id, "mode": mode, "kind": b.kind, "title": title, "content": content}

@router.post("/ai/generated/{gid}/submit")
def submit_generated(gid: int, chapter_id: str, u: User = Depends(current_user), db: Session = Depends(get_db)):
    """Envoie les questions/cartes générées par l'IA en attente de validation par un administrateur."""
    g = db.get(Generated, gid)
    if not g or g.user_id != u.id: raise HTTPException(404, "Introuvable")
    if not db.get(Chapter, chapter_id): raise HTTPException(404, "Chapitre introuvable")
    n = 0
    for q in (g.content.get("questions") or []):
        if g.kind == "qcm" and q.get("type") in ("single", "multi", "tf") and q.get("options"):
            db.add(Question(chapter_id=chapter_id, type=q["type"], difficulty=q.get("difficulty", "medium"), prompt=q["prompt"], options=q["options"], answer=q["answer"],
                            explanation=q.get("explanation", ""), src=q.get("src", ""), origin="ai", status="pending")); n += 1
    for c in (g.content.get("cards") or []):
        db.add(Flashcard(chapter_id=chapter_id, front=c["front"], back=c["back"], src=c.get("src", ""), origin="ai", status="pending")); n += 1
    db.commit()
    return {"submitted": n}

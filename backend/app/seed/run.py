import json
from pathlib import Path
from sqlalchemy.orm import Session
from ..models import *
from ..security import hash_pw
from .. import config
from ..services import extract as ex
from . import content_bio, content_embryo, content_mtu, content_anat, info_sage_femme

CORPUS = Path(__file__).parent / "corpus"
MODULES = [content_bio, content_embryo, content_mtu, content_anat]
CORPUS_DOCS = {  # clé du corpus -> (titre, module)
    "BIO1": ("Biologie cellulaire — Partie 1", "bio"), "BIO2": ("Biologie cellulaire — Partie 2", "bio"),
    "EMBRYO": ("Embryologie M116 — Développement fœtal (SAFM1)", "embryo"),
    "MTU1": ("MTU — Séance 1", "mtu"), "MTU2": ("MTU — Séance 2", "mtu"), "MTU3": ("MTU — Séance 3", "mtu"),
    "MTU4": ("MTU — Séance 4", "mtu"), "MTU6": ("MTU — Séance 6", "mtu"), "NOTES": ("MTU — Prise de notes", "mtu"),
}

def seed_content(db: Session):
    if db.query(Module).count():
        return
    for mi, mod in enumerate(MODULES):
        m = mod.MODULE
        db.add(Module(id=m["id"], title=m["title"], short=m["short"], color=m["color"], icon=m["icon"], teacher=m["teacher"],
                      description=m["description"], objectives=m["objectives"], docs=m["docs"], missing=m["missing"], position=mi))
        for ci, ch in enumerate(mod.CHAPTERS):
            db.add(Chapter(id=ch["id"], module_id=m["id"], position=ci, title=ch["title"], src=ch["src"], summary=ch["summary"],
                           sections=ch["sections"], images=ch["images"], note=ch["note"], status=ch["status"]))
            db.flush()
            for q in ch["questions"]:
                db.add(Question(chapter_id=ch["id"], type=q["type"], difficulty=q["difficulty"], prompt=q["prompt"], options=q["options"],
                                answer=q["answer"], explanation=q["explanation"], src=q["src"], origin=q["origin"],
                                validated=(q["origin"] == "course"), status="published"))
            for c in ch["cards"]:
                db.add(Flashcard(chapter_id=ch["id"], front=c["front"], back=c["back"], src=c["src"], origin="course"))
            # cartes issues des définitions du cours
            for s in ch["sections"]:
                for d in s.get("defs", []):
                    db.add(Flashcard(chapter_id=ch["id"], front=f"Définir : {d['term']}", back=d["def"], src=d.get("src") or s["src"], origin="course"))
    db.commit()

def seed_corpus(db: Session):
    """Indexe le texte des supports officiels (par page) pour le tuteur et la recherche."""
    if db.query(Document).filter(Document.kind == "course").count():
        return
    for key, (title, module) in CORPUS_DOCS.items():
        pages = json.loads((CORPUS / f"{key}.json").read_text(encoding="utf8"))
        doc = Document(owner_id=None, title=title, filename=key, kind="course", module_id=module, pages=len(pages), status="ready",
                       warnings=[f"Page {i}: peu ou pas de texte (image/schéma)." for i, p in enumerate(pages, 1) if len(p.strip()) < 60])
        db.add(doc); db.flush()
        n = 0
        for pno, t in ex.chunk_pages(pages):
            db.add(DocChunk(doc_id=doc.id, page=pno, label=f"{title}, p.{pno}", text=t)); n += 1
        doc.chunks = n
    # textes des chapitres d'anatomie (diapos : peu de texte, on indexe les fiches rédigées)
    for ch in db.query(Chapter).filter(Chapter.module_id == "anat").all():
        d = Document(owner_id=None, title=f"Anatomie — {ch.title}", filename="anat", kind="course", module_id="anat", pages=1, status="ready")
        db.add(d); db.flush()
        txt = "\n".join(f"{s['title']}: " + " ".join(s["points"]) for s in ch.sections)
        db.add(DocChunk(doc_id=d.id, page=0, label=f"{ch.src}", text=txt)); d.chunks = 1
    db.commit()

def seed_users(db: Session):
    if not db.query(User).filter(User.email == config.SEED_ADMIN_EMAIL).first():
        db.add(User(email=config.SEED_ADMIN_EMAIL, name="Administrateur", password_hash=hash_pw(config.SEED_ADMIN_PASSWORD), role="admin"))
    if config.SEED_DEMO and not db.query(User).filter(User.email == config.SEED_STUDENT_EMAIL).first():
        db.add(User(email=config.SEED_STUDENT_EMAIL, name="Étudiant·e", password_hash=hash_pw(config.SEED_STUDENT_PASSWORD), role="student"))
    db.commit()

def seed_info(db: Session):
    """Crée la rubrique « sage-femme au Maroc » si elle n'existe pas (ne remplace jamais les modifications d'un administrateur)."""
    m = info_sage_femme
    if not db.get(InfoPage, m.SLUG):
        db.add(InfoPage(slug=m.SLUG, title=m.TITLE, intro=m.INTRO, sections=m.SECTIONS, sources=m.SOURCES, reviewed_on=m.REVIEWED_ON, updated_by="Contenu d'origine"))
        db.commit()

def seed_all(db: Session):
    seed_content(db); seed_corpus(db); seed_users(db); seed_info(db)

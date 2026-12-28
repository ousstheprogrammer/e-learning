from datetime import datetime, timezone
from sqlalchemy import String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON, Date, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .db import Base

def now():
    return datetime.now(timezone.utc).replace(tzinfo=None)

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20), default="student")  # student | admin
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    lang: Mapped[str] = mapped_column(String(5), default="fr")
    theme: Mapped[str] = mapped_column(String(10), default="light")
    daily_goal_min: Mapped[int] = mapped_column(Integer, default=60)
    external_on: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    last_login: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

class Module(Base):
    __tablename__ = "modules"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    short: Mapped[str] = mapped_column(String(300), default="")
    color: Mapped[str] = mapped_column(String(20), default="#4f6bff")
    icon: Mapped[str] = mapped_column(String(40), default="BookOpen")
    teacher: Mapped[str] = mapped_column(String(120), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    objectives: Mapped[list] = mapped_column(JSON, default=list)
    docs: Mapped[list] = mapped_column(JSON, default=list)
    missing: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(20), default="published")
    position: Mapped[int] = mapped_column(Integer, default=0)
    chapters = relationship("Chapter", back_populates="module", cascade="all,delete-orphan", order_by="Chapter.position")

class Chapter(Base):
    __tablename__ = "chapters"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    module_id: Mapped[str] = mapped_column(ForeignKey("modules.id"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    title: Mapped[str] = mapped_column(String(250))
    src: Mapped[str] = mapped_column(String(250), default="")
    summary: Mapped[str] = mapped_column(Text, default="")
    sections: Mapped[list] = mapped_column(JSON, default=list)
    images: Mapped[list] = mapped_column(JSON, default=list)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="published")  # published | draft | missing
    module = relationship("Module", back_populates="chapters")

class Question(Base):
    __tablename__ = "questions"
    id: Mapped[int] = mapped_column(primary_key=True)
    chapter_id: Mapped[str] = mapped_column(ForeignKey("chapters.id"), index=True)
    type: Mapped[str] = mapped_column(String(12))
    difficulty: Mapped[str] = mapped_column(String(10), default="medium")
    prompt: Mapped[str] = mapped_column(Text)
    options: Mapped[list | None] = mapped_column(JSON, nullable=True)
    answer: Mapped[object] = mapped_column(JSON)
    explanation: Mapped[str] = mapped_column(Text, default="")
    src: Mapped[str] = mapped_column(String(250), default="")
    origin: Mapped[str] = mapped_column(String(12), default="derived")  # course | derived | ai | external
    status: Mapped[str] = mapped_column(String(12), default="published")  # published | pending | rejected
    validated: Mapped[bool] = mapped_column(Boolean, default=False)
    image: Mapped[str | None] = mapped_column(String(250), nullable=True)

class Flashcard(Base):
    __tablename__ = "flashcards"
    id: Mapped[int] = mapped_column(primary_key=True)
    chapter_id: Mapped[str] = mapped_column(ForeignKey("chapters.id"), index=True)
    front: Mapped[str] = mapped_column(Text)
    back: Mapped[str] = mapped_column(Text)
    src: Mapped[str] = mapped_column(String(250), default="")
    origin: Mapped[str] = mapped_column(String(12), default="course")
    status: Mapped[str] = mapped_column(String(12), default="published")

class CardState(Base):
    __tablename__ = "card_states"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    card_id: Mapped[int] = mapped_column(ForeignKey("flashcards.id"), primary_key=True)
    ease: Mapped[float] = mapped_column(Float, default=2.5)
    interval: Mapped[int] = mapped_column(Integer, default=0)
    reps: Mapped[int] = mapped_column(Integer, default=0)
    lapses: Mapped[int] = mapped_column(Integer, default=0)
    due: Mapped[datetime] = mapped_column(DateTime, default=now)
    last: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

class ChapterProgress(Base):
    __tablename__ = "chapter_progress"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    chapter_id: Mapped[str] = mapped_column(ForeignKey("chapters.id"), primary_key=True)
    seconds: Mapped[int] = mapped_column(Integer, default=0)
    done: Mapped[bool] = mapped_column(Boolean, default=False)
    last_at: Mapped[datetime] = mapped_column(DateTime, default=now)

class Attempt(Base):
    __tablename__ = "attempts"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    mode: Mapped[str] = mapped_column(String(10), default="quiz")  # quiz | exam | final
    module_id: Mapped[str | None] = mapped_column(String(40), nullable=True)
    chapter_ids: Mapped[list] = mapped_column(JSON, default=list)
    difficulty: Mapped[str] = mapped_column(String(10), default="mixed")
    score: Mapped[int] = mapped_column(Integer, default=0)
    total: Mapped[int] = mapped_column(Integer, default=0)
    duration_s: Mapped[int] = mapped_column(Integer, default=0)
    limit_s: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now, index=True)
    details: Mapped[list] = mapped_column(JSON, default=list)

class QuestionResult(Base):
    __tablename__ = "question_results"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    attempt_id: Mapped[int] = mapped_column(ForeignKey("attempts.id"), index=True)
    question_id: Mapped[int] = mapped_column(Integer)
    chapter_id: Mapped[str] = mapped_column(String(60), index=True)
    correct: Mapped[bool] = mapped_column(Boolean)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

class Activity(Base):
    __tablename__ = "activities"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    kind: Mapped[str] = mapped_column(String(20))
    label: Mapped[str] = mapped_column(String(300))
    module_id: Mapped[str | None] = mapped_column(String(40), nullable=True)
    chapter_id: Mapped[str | None] = mapped_column(String(60), nullable=True)
    seconds: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now, index=True)

class Exam(Base):
    __tablename__ = "exams"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    module_id: Mapped[str] = mapped_column(String(40))
    title: Mapped[str] = mapped_column(String(200))
    date: Mapped[datetime] = mapped_column(Date)
    priority: Mapped[bool] = mapped_column(Boolean, default=False)

class PlanItem(Base):
    __tablename__ = "plan_items"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    date: Mapped[datetime] = mapped_column(Date, index=True)
    title: Mapped[str] = mapped_column(String(250))
    kind: Mapped[str] = mapped_column(String(12), default="study")  # study | quiz | cards | exam | custom
    module_id: Mapped[str | None] = mapped_column(String(40), nullable=True)
    chapter_id: Mapped[str | None] = mapped_column(String(60), nullable=True)
    minutes: Mapped[int] = mapped_column(Integer, default=30)
    done: Mapped[bool] = mapped_column(Boolean, default=False)
    manual: Mapped[bool] = mapped_column(Boolean, default=False)

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)  # None = support officiel
    title: Mapped[str] = mapped_column(String(250))
    filename: Mapped[str] = mapped_column(String(250), default="")
    kind: Mapped[str] = mapped_column(String(10), default="upload")  # course | upload
    module_id: Mapped[str | None] = mapped_column(String(40), nullable=True)
    pages: Mapped[int] = mapped_column(Integer, default=0)
    chunks: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(12), default="ready")  # processing | ready | error | pending
    ocr_pages: Mapped[int] = mapped_column(Integer, default=0)
    warnings: Mapped[list] = mapped_column(JSON, default=list)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

class DocChunk(Base):
    __tablename__ = "doc_chunks"
    id: Mapped[int] = mapped_column(primary_key=True)
    doc_id: Mapped[int] = mapped_column(ForeignKey("documents.id", ondelete="CASCADE"), index=True)
    page: Mapped[int] = mapped_column(Integer, default=0)
    label: Mapped[str] = mapped_column(String(200), default="")
    text: Mapped[str] = mapped_column(Text)
    embedding: Mapped[list | None] = mapped_column(JSON, nullable=True)

class Generated(Base):
    __tablename__ = "generated"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    kind: Mapped[str] = mapped_column(String(20))
    source: Mapped[str] = mapped_column(String(200))
    mode: Mapped[str] = mapped_column(String(12), default="ai")  # ai | extractive
    content: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)


class Resource(Base):
    """Ressource complémentaire (vidéo YouTube, lien, PDF…). Toujours étiquetée « source externe » : ne fait pas partie du cours du professeur."""
    __tablename__ = "resources"
    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    shared: Mapped[bool] = mapped_column(Boolean, default=False)  # True = visible par tous (créée par un administrateur)
    kind: Mapped[str] = mapped_column(String(10), default="link")  # video | link | pdf
    title: Mapped[str] = mapped_column(String(250))
    url: Mapped[str] = mapped_column(String(1000))
    yt_id: Mapped[str | None] = mapped_column(String(16), nullable=True)
    source: Mapped[str] = mapped_column(String(120), default="")  # chaîne / site
    description: Mapped[str] = mapped_column(Text, default="")
    module_id: Mapped[str | None] = mapped_column(String(40), nullable=True, index=True)
    chapter_id: Mapped[str | None] = mapped_column(String(60), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)


class InfoPage(Base):
    """Page d'information modifiable par les administrateurs (ex. orientation métier). Contenu externe, jamais présenté comme le cours du professeur."""
    __tablename__ = "info_pages"
    slug: Mapped[str] = mapped_column(String(60), primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    intro: Mapped[str] = mapped_column(Text, default="")
    sections: Mapped[list] = mapped_column(JSON, default=list)   # [{heading, icon, body}]
    sources: Mapped[list] = mapped_column(JSON, default=list)    # [{title, url, kind, note}]
    reviewed_on: Mapped[str] = mapped_column(String(20), default="")
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    updated_by: Mapped[str | None] = mapped_column(String(120), nullable=True)

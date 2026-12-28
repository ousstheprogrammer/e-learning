"""Configuration par variables d'environnement (aucune clé n'est jamais envoyée au frontend)."""
import os, secrets
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent

def _load_env_file(path: Path):
    """Charge backend/.env (KEY=valeur) sans écraser les variables déjà définies. Le fichier .env reste sur le serveur et hors de Git."""
    if not path.is_file(): return
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line: continue
        k, v = line.split("=", 1); k = k.strip(); v = v.split(" #")[0].strip().strip('"').strip("'")
        if k and v: os.environ.setdefault(k, v)
_load_env_file(BASE / ".env")
DATA_DIR = Path(os.getenv("DATA_DIR", BASE / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)
UPLOAD_DIR = DATA_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DATA_DIR / 'edusmart.db'}")
_secret_file = DATA_DIR / ".jwt_secret"
if os.getenv("JWT_SECRET"):
    JWT_SECRET = os.environ["JWT_SECRET"]
else:  # secret généré une fois puis conservé localement (à remplacer en production)
    if not _secret_file.exists():
        _secret_file.write_text(secrets.token_urlsafe(48))
    JWT_SECRET = _secret_file.read_text().strip()
JWT_HOURS = int(os.getenv("JWT_HOURS", "168"))

# --- IA (optionnelle) ---
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "openai")  # openai (compatible) | anthropic
LLM_API_URL = os.getenv("LLM_API_URL", "")           # ex. https://api.openai.com/v1  ou  https://api.anthropic.com
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_MODEL = os.getenv("LLM_MODEL", "")
EMBED_API_URL = os.getenv("EMBED_API_URL", "")
EMBED_API_KEY = os.getenv("EMBED_API_KEY", "") or LLM_API_KEY
EMBED_MODEL = os.getenv("EMBED_MODEL", "")

SEED_ADMIN_EMAIL = os.getenv("SEED_ADMIN_EMAIL", "admin@edusmart.app")
SEED_ADMIN_PASSWORD = os.getenv("SEED_ADMIN_PASSWORD", "Admin2026!")
SEED_STUDENT_EMAIL = os.getenv("SEED_STUDENT_EMAIL", "etudiant@edusmart.app")
SEED_STUDENT_PASSWORD = os.getenv("SEED_STUDENT_PASSWORD", "Etudiant2026!")
SEED_DEMO = os.getenv("SEED_DEMO", "1") == "1"
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "40"))

def llm_configured() -> bool:
    return bool(LLM_API_KEY and LLM_MODEL and (LLM_PROVIDER == "anthropic" or LLM_API_URL))

def embeddings_configured() -> bool:
    return bool(EMBED_API_URL and EMBED_API_KEY and EMBED_MODEL)

from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from . import config
from .db import Base, engine, SessionLocal
from .routers import core, learn, ai, admin, resources, info
from .seed.run import seed_all

@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(engine)
    from sqlalchemy import inspect, text
    if "last_login" not in {c["name"] for c in inspect(engine).get_columns("users")}:  # migration d'une base existante
        with engine.begin() as cx:
            cx.execute(text("ALTER TABLE users ADD COLUMN last_login TIMESTAMP"))
    with SessionLocal() as db:
        seed_all(db)
    yield

app = FastAPI(title="EduSmart API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=config.CORS_ORIGINS, allow_methods=["*"], allow_headers=["*"])
for r in (core.router, learn.router, ai.router, admin.router, resources.router, info.router):
    app.include_router(r)

@app.get("/api/health")
def health():
    return {"ok": True}

# En production : sert le frontend compilé (frontend/dist)
DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if DIST.exists():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")
    @app.get("/{path:path}")
    def spa(path: str):
        f = DIST / path
        return FileResponse(f if path and f.is_file() else DIST / "index.html")

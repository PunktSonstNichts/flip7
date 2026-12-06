from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .db import Base, engine
from .routers import games

Base.metadata.create_all(bind=engine)


def _ensure_columns() -> None:
    migrations = [
        ("games", "mode", "TEXT NOT NULL DEFAULT 'regular'"),
        ("round_entries", "maluses", "TEXT NOT NULL DEFAULT '[]'"),
        ("round_entries", "has_divide", "BOOLEAN NOT NULL DEFAULT 0"),
    ]
    with engine.begin() as conn:
        for table, column, column_def in migrations:
            columns = {
                row[1]
                for row in conn.execute(text(f"PRAGMA table_info({table})")).fetchall()
            }
            if column not in columns:
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {column_def}"))


_ensure_columns()

app = FastAPI(title="Flip 7 Punkte")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(games.router)

DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
ASSETS = DIST / "assets"

if ASSETS.exists():
    app.mount("/assets", StaticFiles(directory=ASSETS), name="assets")


@app.get("/api/health")
def health():
    return {"ok": True}


if DIST.exists():

    @app.get("/{full_path:path}")
    def spa(full_path: str):
        candidate = DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(DIST / "index.html")

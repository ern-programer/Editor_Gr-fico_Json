from __future__ import annotations

from datetime import datetime
from typing import Any, Dict

from fastapi import Body, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .storage import load_diagrams, save_diagrams

app = FastAPI(title="Editor_Gráfico_Json API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = "static"
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def root():
    return FileResponse(f"{STATIC_DIR}/index.html")


@app.get("/api/diagrams")
def list_diagrams():
    diagrams = load_diagrams()
    listing = [
        {"name": name, **(meta if isinstance(meta, dict) else {})}
        for name, meta in diagrams.items()
    ]
    listing.sort(key=lambda item: item.get("updated_at", ""), reverse=True)
    return {"diagrams": listing}


@app.get("/api/diagrams/{name}")
def get_diagram(name: str):
    diagrams = load_diagrams()
    if name not in diagrams:
        raise HTTPException(status_code=404, detail="Diagrama no encontrado")
    return {"name": name, "data": diagrams[name]}


@app.post("/api/diagrams/{name}")
def save_diagram(name: str, payload: Dict[str, Any] = Body(...)):
    if not name.strip():
        raise HTTPException(status_code=400, detail="Nombre inválido")
    diagrams = load_diagrams()
    diagrams[name] = {
        "diagram": payload,
        "updated_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }
    save_diagrams(diagrams)
    return {"ok": True, "name": name}


@app.delete("/api/diagrams/{name}")
def delete_diagram(name: str):
    diagrams = load_diagrams()
    if name not in diagrams:
        raise HTTPException(status_code=404, detail="Diagrama no encontrado")
    diagrams.pop(name, None)
    save_diagrams(diagrams)
    return {"ok": True, "name": name}

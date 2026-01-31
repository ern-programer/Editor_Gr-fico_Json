from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict

DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "diagrams.json"


def _ensure_storage() -> None:
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not DATA_PATH.exists():
        DATA_PATH.write_text("{}", encoding="utf-8")


def load_diagrams() -> Dict[str, Any]:
    _ensure_storage()
    try:
        raw = DATA_PATH.read_text(encoding="utf-8").strip() or "{}"
        data = json.loads(raw)
        if isinstance(data, dict):
            return data
    except json.JSONDecodeError:
        return {}
    return {}


def save_diagrams(diagrams: Dict[str, Any]) -> None:
    _ensure_storage()
    DATA_PATH.write_text(
        json.dumps(diagrams, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

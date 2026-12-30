"""The sources a person has approved. The worker fetches nothing else."""

import json
import os
import sqlite3
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit

from .db import writing

REGISTRY = Path(__file__).resolve().parents[1] / "registry.json"
ABOUT = ("title", "publisher", "names", "identifiers", "formerUrls", "series", "region", "period", "cites")


@dataclass(frozen=True)
class Source:
    id: str
    bundle: str
    adapter: str
    url: str
    hosts: tuple[str, ...]
    minutes: int
    review_hours: int
    stand_in: str
    about: dict
    always: tuple[str, ...]
    """Parts of file names that are looked at on every check. The other files take turns."""


def load_registry(db: sqlite3.Connection, path: Path | None = None) -> None:
    """Adds and changes sources. What was found out about them stays. One that is no longer named here is not asked again."""
    path = path or (Path(os.environ["UNFOLDIT_REGISTRY"]) if os.environ.get("UNFOLDIT_REGISTRY") else REGISTRY)
    entries = json.loads(path.read_text(encoding="utf-8"))
    if path == REGISTRY and os.environ.get("UNFOLDIT_TEST_SOURCE") == "1":
        entries += json.loads(path.with_name("registry.test.json").read_text(encoding="utf-8"))
    known = {e["id"] for e in entries}
    for e in entries:
        u = urlsplit(e["url"])
        if u.scheme not in ("https", "http") or u.hostname not in e["hosts"] or (u.scheme == "http" and e["bundle"] not in ("demo-1", "test-1")) or (e["bundle"] == "test-1") != (path != REGISTRY) or not set(e["about"]["cites"]) <= known or set(e["about"]) != set(ABOUT):
            raise ValueError(f"{e['id']}: not a valid source")
    with writing(db):
        db.execute("UPDATE source SET paused = 1")
        for e in entries:
            db.execute(
                """INSERT INTO source (id, bundle, adapter, url, hosts, minutes, review_hours, stand_in, about, always) VALUES (?,?,?,?,?,?,?,?,?,?)
                ON CONFLICT (id) DO UPDATE SET bundle=excluded.bundle, adapter=excluded.adapter, url=excluded.url, hosts=excluded.hosts, minutes=excluded.minutes,
                review_hours=excluded.review_hours, stand_in=excluded.stand_in, about=excluded.about, always=excluded.always, paused=0""",
                (e["id"], e["bundle"], e["adapter"], e["url"], json.dumps(e["hosts"]), e["minutes"], e["review_hours"], e["stand_in"], json.dumps(e["about"], ensure_ascii=False), json.dumps(e["always"])),
            )


def source_of(db: sqlite3.Connection, id: str) -> Source:
    r = db.execute("SELECT * FROM source WHERE id = ?", (id,)).fetchone()
    return Source(r["id"], r["bundle"], r["adapter"], r["url"], tuple(json.loads(r["hosts"])), r["minutes"], r["review_hours"], r["stand_in"], json.loads(r["about"]), tuple(json.loads(r["always"])))

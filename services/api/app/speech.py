"""Speech routes. The public one gives only recordings that were approved in advance. The private one is built and switched off.

Neither can cause a paid call: nothing here imports the Sarvam client.
"""

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from contextlib import closing
from pathlib import Path
from typing import Protocol

from fastapi import APIRouter, Header, HTTPException, Request, Response

from . import publisher

SPEECH = Path(__file__).resolve().parents[3] / "packages" / "fixtures" / "speech"
PUBLIC_LIMIT, WINDOW = 120, 3600
NEW_INSTALLATIONS = 200
CONSENT_SECONDS = 300
router = APIRouter(prefix="/v1")
Installation = Header(default="", alias="X-Installation", max_length=200)


class Store:
    """Installations, their limits and the consent records. It holds digests, never a token and never a text."""

    def __init__(self, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        with self._open() as (db, _):
            db.executescript("""
                CREATE TABLE IF NOT EXISTS installation (id TEXT PRIMARY KEY, token TEXT UNIQUE NOT NULL, made REAL NOT NULL);
                CREATE TABLE IF NOT EXISTS used (who TEXT NOT NULL, at REAL NOT NULL);
                CREATE INDEX IF NOT EXISTS used_who ON used (who, at);
                CREATE TABLE IF NOT EXISTS secret (value BLOB NOT NULL);
                CREATE TABLE IF NOT EXISTS consent (id TEXT PRIMARY KEY, installation TEXT NOT NULL, digest TEXT NOT NULL, expires REAL NOT NULL, state TEXT NOT NULL);
            """)
            if not db.execute("SELECT 1 FROM secret").fetchone():
                db.execute("INSERT INTO secret VALUES (?)", (secrets.token_bytes(32),))

    def _open(self):
        store = self

        class One:
            def __enter__(self):
                self.db = sqlite3.connect(store.path, timeout=10, isolation_level=None)
                self.db.execute("BEGIN IMMEDIATE") if store.path.stat().st_size else None
                return self.db, time.time()

            def __exit__(self, kind, *_):
                with closing(self.db):
                    if self.db.in_transaction:
                        self.db.execute("ROLLBACK" if kind else "COMMIT")

        return One()

    def _allow(self, db: sqlite3.Connection, who: str, limit: int, now: float) -> None:
        db.execute("DELETE FROM used WHERE at < ?", (now - WINDOW,))
        if db.execute("SELECT count(*) FROM used WHERE who = ?", (who,)).fetchone()[0] >= limit:
            raise HTTPException(429, "too many requests")
        db.execute("INSERT INTO used VALUES (?, ?)", (who, now))

    def new_installation(self) -> str:
        token = secrets.token_urlsafe(32)
        with self._open() as (db, now):
            self._allow(db, "new", NEW_INSTALLATIONS, now)
            db.execute("INSERT INTO installation VALUES (?, ?, ?)", (secrets.token_hex(16), hashlib.sha256(token.encode()).hexdigest(), now))
        return token

    def who(self, token: str, limit: int | None = None) -> str:
        with self._open() as (db, now):
            row = db.execute("SELECT id FROM installation WHERE token = ?", (hashlib.sha256(token.encode()).hexdigest(),)).fetchone()
            if not row:
                raise HTTPException(401, "unknown installation")
            if limit is not None:
                self._allow(db, row[0], limit, now)
            return row[0]

    # Consent: one installation, destination, language, exact text, revision and expiry. Used once.

    def _digest(self, db: sqlite3.Connection, installation: str, language: str, text: str, revision: str) -> str:
        return hmac.new(db.execute("SELECT value FROM secret").fetchone()[0], json.dumps([installation, "sarvam", language, text, revision]).encode(), hashlib.sha256).hexdigest()

    def consent(self, installation: str, language: str, text: str, revision: str) -> str:
        name = secrets.token_urlsafe(24)
        with self._open() as (db, now):
            db.execute("INSERT INTO consent VALUES (?, ?, ?, ?, 'given')", (name, installation, self._digest(db, installation, language, text, revision), now + CONSENT_SECONDS))
        return name

    def cancel(self, installation: str, name: str) -> None:
        with self._open() as (db, _):
            db.execute("UPDATE consent SET state = 'cancelled' WHERE id = ? AND installation = ? AND state = 'given'", (name, installation))

    def use(self, installation: str, name: str, language: str, text: str, revision: str) -> bool:
        """True exactly once, and only for the very same thing. It is marked as used before anything is sent."""
        with self._open() as (db, now):
            digest = self._digest(db, installation, language, text, revision)
            return db.execute("UPDATE consent SET state = 'used' WHERE id = ? AND installation = ? AND digest = ? AND expires > ? AND state = 'given'", (name, installation, digest, now)).rowcount == 1


_stores: dict[Path, Store] = {}


def store() -> Store:
    path = Path(os.environ.get("UNFOLDIT_API_DATA") or Path(__file__).resolve().parents[1] / "data") / "speech.db"
    if path not in _stores or not path.exists():
        _stores[path] = Store(path)
    return _stores[path]


def _file(name: str) -> dict:
    return json.loads((SPEECH / name).read_text(encoding="utf-8"))


@router.post("/installations", status_code=201)
def installation() -> dict[str, str]:
    """An installation is a random name. It says nothing about a person or a phone."""
    return {"token": store().new_installation()}


def _current(entry: dict) -> bool:
    withdrawn = _file("withdrawn.json")
    gone = {e["source"] for e in publisher._out("public-1") if e["type"] == "withdrawal" and not e["simulated"]} | set(withdrawn["sources"])
    if entry["release"] in withdrawn["releases"] or (entry["kind"] == "page" and entry["source"] in gone):
        return False
    return entry["kind"] == "page" or any(e["release"] == entry["release"] and e["digest"] == entry["version"] for b in ("public-1", "demo-1") for e in publisher._out(b))


@router.get("/releases/{release}/speech/{line}")
def public_speech(release: str, line: str, request: Request, language: str = "", token: str = Installation) -> Response:
    """One approved recording. There is no way to send words here: only a release, a line and a language."""
    store().who(token, PUBLIC_LIMIT)
    if set(request.query_params) != {"language"} or language not in ("en", "hi"):
        raise HTTPException(422, "only a language can be chosen")
    entry = next((e for e in _file("public-script.json")["entries"] if e["id"] == f"{release}.{line}.{language}" and e["release"] == release), None)
    if not entry:
        raise HTTPException(404)
    if not _current(entry):
        raise HTTPException(410, "withdrawn")
    recording = next((r for r in _file("recordings.json")["recordings"] if r["id"] == entry["id"] and r["scriptDigest"] == entry["scriptDigest"]), None)
    if not recording:
        raise HTTPException(404, "no approved recording")
    path = SPEECH / "audio" / Path(recording["file"]).name
    sound = path.read_bytes() if path.is_file() else b""
    if hashlib.sha256(sound).hexdigest() != recording["soundDigest"]:
        raise HTTPException(404, "no approved recording")
    return Response(sound, media_type="audio/mpeg", headers={"ETag": f'"{recording["soundDigest"]}"', "Cache-Control": "no-cache"})


# Private speech: proposed and disabled, see chapter 13 of the specification.


class StandIn(Protocol):
    stand_in: bool

    def speak(self, language: str, text: str) -> bytes: ...


async def _asked(request: Request) -> StandIn:
    """Refuses before a single byte of the text is read. No setting and no environment variable opens this, only a test with a stand-in."""
    speaker = getattr(request.app.state, "private_stand_in", None)
    if speaker is None or getattr(speaker, "stand_in", None) is not True:
        raise HTTPException(403, "disabled")
    return speaker


async def _fields(request: Request, names: set[str]) -> dict[str, str]:
    """Read by hand, so that a refusal never repeats what was sent."""
    try:
        body = json.loads(await request.body())
    except ValueError:
        body = None
    if not isinstance(body, dict) or set(body) != names or not all(isinstance(v, str) and 0 < len(v) <= 2500 for v in body.values()) or body.get("language", "en") not in ("en", "hi"):
        raise HTTPException(422, "not a valid request")
    return body


@router.post("/private-speech/consents", status_code=201)
async def consent(request: Request, token: str = Installation) -> dict[str, str | int]:
    await _asked(request)
    b = await _fields(request, {"language", "text", "revision"})
    return {"consent": store().consent(store().who(token), b["language"], b["text"], b["revision"]), "destination": "sarvam", "seconds": CONSENT_SECONDS}


@router.delete("/private-speech/consents/{name}", status_code=204)
async def cancel(name: str, request: Request, token: str = Installation) -> None:
    await _asked(request)
    store().cancel(store().who(token), name)


@router.post("/private-speech")
async def private_speech(request: Request, token: str = Installation) -> Response:
    speaker = await _asked(request)
    b = await _fields(request, {"consent", "language", "text", "revision"})
    if not store().use(store().who(token, PUBLIC_LIMIT), b["consent"], b["language"], b["text"], b["revision"]):
        raise HTTPException(403, "no valid consent")
    try:
        sound = speaker.speak(b["language"], b["text"])
    except Exception:  # noqa: BLE001  nobody knows what happened to it, so it is not tried again and nothing of it is repeated here
        raise HTTPException(504, "unclear, not tried again") from None
    return Response(sound, media_type="audio/mpeg", headers={"Cache-Control": "no-store"})

"""Encrypted backups. This server keeps opaque bytes for a phone and can read none of them: no key ever comes here.

It knows sizes, counts and times. A case is only a token, a phone only a sealed label, and what signs in is kept only as a hash.
An uploaded object counts for nothing until a commit names it, so an upload that is cut off leaves the last good backup as it was.
"""

import hashlib
import secrets
import sqlite3
from collections.abc import Iterator
from contextlib import closing, contextmanager
from datetime import timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field

from . import publisher
from .db import data, stamp, when, writing

EACH, TOTAL = 30 * 1024 * 1024, 500 * 1024 * 1024
KEPT, DAYS, PHONES = 3, 30, 10
router = APIRouter(prefix="/v1/backup")

TABLES = """
CREATE TABLE IF NOT EXISTS account (id INTEGER PRIMARY KEY, auth TEXT NOT NULL UNIQUE, envelope TEXT NOT NULL, head INTEGER NOT NULL DEFAULT 0, made TEXT NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS device (
  id TEXT PRIMARY KEY, account INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE, token TEXT NOT NULL UNIQUE, label TEXT NOT NULL, added TEXT NOT NULL, seen TEXT NOT NULL, ended TEXT) STRICT;
CREATE TABLE IF NOT EXISTS object (
  account INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE, sha256 TEXT NOT NULL, body BLOB NOT NULL, added TEXT NOT NULL, PRIMARY KEY (account, sha256)) STRICT;
CREATE TABLE IF NOT EXISTS generation (
  account INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE, number INTEGER NOT NULL, manifest TEXT NOT NULL, device TEXT NOT NULL, made TEXT NOT NULL, PRIMARY KEY (account, number)) STRICT;
CREATE TABLE IF NOT EXISTS part (
  account INTEGER NOT NULL, number INTEGER NOT NULL, sha256 TEXT NOT NULL, token TEXT, PRIMARY KEY (account, number, sha256),
  FOREIGN KEY (account, number) REFERENCES generation(account, number) ON DELETE CASCADE) STRICT;
CREATE TABLE IF NOT EXISTS deletion (
  account INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE, token TEXT NOT NULL, at TEXT NOT NULL, purged TEXT, PRIMARY KEY (account, token)) STRICT;
CREATE TABLE IF NOT EXISTS belongs (
  account INTEGER NOT NULL REFERENCES account(id) ON DELETE CASCADE, sha256 TEXT NOT NULL, token TEXT NOT NULL, PRIMARY KEY (account, sha256, token)) STRICT;
"""


@contextmanager
def open_backup() -> Iterator[sqlite3.Connection]:
    """A file of its own. The public side's database still has no table for users."""
    path = data() / "backup.db"
    path.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(path, timeout=10, isolation_level=None, check_same_thread=False)) as db:
        db.row_factory = sqlite3.Row
        db.executescript("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON;" + TABLES)
        yield db


def _db() -> Iterator[sqlite3.Connection]:
    with open_backup() as db:
        yield db


Db = Annotated[sqlite3.Connection, Depends(_db)]
Hex = Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]
Label = Annotated[str, Field(max_length=600, pattern=r"^[A-Za-z0-9+/=]*$")]


def _hash(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def _now() -> str:
    return stamp(publisher.now())


class Body(BaseModel):
    model_config = ConfigDict(extra="forbid")


class SignIn(Body):
    auth: Hex
    label: Label


class New(SignIn):
    envelope: str = Field(min_length=2, max_length=2000)


def _device(db: sqlite3.Connection, account: int, label: str) -> dict:
    token, id, at = secrets.token_urlsafe(32), secrets.token_hex(16), _now()
    if db.execute("SELECT count(*) FROM device WHERE account = ? AND ended IS NULL", (account,)).fetchone()[0] >= PHONES:
        raise HTTPException(409, "too-many-phones")
    db.execute("INSERT INTO device VALUES (?,?,?,?,?,?,NULL)", (id, account, _hash(token), label, at, at))
    return {"token": token, "device": id}


@router.post("/accounts")
def make(body: New, db: Db) -> dict:
    with writing(db):
        if db.execute("SELECT 1 FROM account WHERE auth = ?", (_hash(body.auth),)).fetchone():
            raise HTTPException(409, "exists")
        account = db.execute("INSERT INTO account (auth, envelope, made) VALUES (?,?,?)", (_hash(body.auth), body.envelope, _now())).lastrowid
        return _device(db, account, body.label)


@router.post("/signin")
def sign_in(body: SignIn, db: Db) -> dict:
    with writing(db):
        a = db.execute("SELECT id, envelope FROM account WHERE auth = ?", (_hash(body.auth),)).fetchone()
        if not a:
            raise HTTPException(401, "wrong-code")
        return _device(db, a["id"], body.label) | {"envelope": a["envelope"]}


def _phone(db: Db, authorization: Annotated[str, Header(max_length=300)] = "") -> sqlite3.Row:
    """The phone that asks. Checked before anything about the account is said."""
    d = db.execute("SELECT * FROM device WHERE token = ?", (_hash(authorization.removeprefix("Bearer ")),)).fetchone()
    if not d:
        raise HTTPException(401, "unknown")
    if d["ended"]:
        raise HTTPException(403, "revoked")
    db.execute("UPDATE device SET seen = ? WHERE id = ?", (_now(), d["id"]))
    return d


def _still(db: sqlite3.Connection, phone: sqlite3.Row) -> None:
    """Asked again inside the change itself: the phone may have been taken off a moment ago."""
    if not db.execute("SELECT 1 FROM device WHERE id = ? AND ended IS NULL", (phone["id"],)).fetchone():
        raise HTTPException(403, "revoked")


Phone = Annotated[sqlite3.Row, Depends(_phone)]
Code = Annotated[str, Header(alias="X-Backup-Auth", max_length=64)]


def _owner(db: sqlite3.Connection, code: str) -> int:
    a = db.execute("SELECT id FROM account WHERE auth = ?", (_hash(code),)).fetchone()
    if not a:
        raise HTTPException(401, "wrong-code")
    return a["id"]


@router.get("/state")
def state(db: Db, phone: Phone) -> dict:
    purge(db)
    a = phone["account"]
    account = db.execute("SELECT envelope FROM account WHERE id = ?", (a,)).fetchone()
    if not account:
        raise HTTPException(401, "unknown")
    head = db.execute("SELECT g.number, g.manifest, g.device, g.made FROM generation g JOIN account a ON a.id = g.account AND a.head = g.number WHERE g.account = ?", (a,)).fetchone()
    return {
        "head": dict(head) if head else None,
        "devices": [{"id": d["id"], "label": d["label"], "added": d["added"], "seen": d["seen"], "ended": d["ended"], "me": d["id"] == phone["id"]} for d in db.execute("SELECT * FROM device WHERE account = ? ORDER BY rowid", (a,))],
        "deletions": [{"token": d["token"], "at": d["at"], "due": stamp(when(d["at"]) + timedelta(days=DAYS)), "purged": d["purged"]} for d in db.execute("SELECT * FROM deletion WHERE account = ? ORDER BY at, token", (a,))],
        "envelope": account["envelope"], "bytes": _used(db, a), "limit": TOTAL, "now": _now(),
    }


def _used(db: sqlite3.Connection, account: int) -> int:
    return db.execute("SELECT coalesce(sum(length(body)), 0) FROM object WHERE account = ?", (account,)).fetchone()[0]


class Named(Body):
    label: Label


@router.post("/label", status_code=204)
def label(body: Named, db: Db, phone: Phone) -> None:
    """The name of this phone, sealed. After a sign-in the phone can seal it only once it has the envelope."""
    db.execute("UPDATE device SET label = ? WHERE id = ?", (body.label, phone["id"]))


class Names(Body):
    objects: list[Hex] = Field(max_length=5000)


@router.post("/missing")
def missing(body: Names, db: Db, phone: Phone) -> dict:
    return {"missing": [s for s in dict.fromkeys(body.objects) if not _has(db, phone["account"], s)]}


def _has(db: sqlite3.Connection, account: int, sha256: str) -> bool:
    return db.execute("SELECT 1 FROM object WHERE account = ? AND sha256 = ?", (account, sha256)).fetchone() is not None


async def _bytes(request: Request) -> bytes:
    out = bytearray()
    async for part in request.stream():
        out += part
        if len(out) > EACH:
            raise HTTPException(413, "too-large")
    return bytes(out)


@router.put("/objects/{sha256}", status_code=204)
def put(sha256: Hex, db: Db, phone: Phone, body: Annotated[bytes, Depends(_bytes)]) -> None:
    if hashlib.sha256(body).hexdigest() != sha256:
        raise HTTPException(422, "damaged")
    with writing(db):
        _still(db, phone)
        if _has(db, phone["account"], sha256):
            # Named again just now, so the sweep must not take it from under this upload.
            db.execute("UPDATE object SET added = ? WHERE account = ? AND sha256 = ?", (_now(), phone["account"], sha256))
            return
        if _used(db, phone["account"]) + len(body) > TOTAL:
            raise HTTPException(507, "full")
        db.execute("INSERT INTO object VALUES (?,?,?,?)", (phone["account"], sha256, body, _now()))


@router.get("/objects/{sha256}")
def get(sha256: Hex, db: Db, phone: Phone) -> Response:
    o = db.execute("SELECT body FROM object WHERE account = ? AND sha256 = ?", (phone["account"], sha256)).fetchone()
    if not o:
        raise HTTPException(404, "missing")
    return Response(o["body"], media_type="application/octet-stream", headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"})


class Part(Body):
    sha256: Hex
    token: Hex | None = None


class Commit(Body):
    base: int = Field(ge=0)
    manifest: Hex
    objects: list[Part] = Field(max_length=5000)


@router.post("/commit")
def commit(body: Commit, db: Db, phone: Phone) -> dict:
    a, at, number = phone["account"], _now(), body.base + 1
    with writing(db):
        _still(db, phone)
        if db.execute("SELECT head FROM account WHERE id = ?", (a,)).fetchone()[0] != body.base:
            raise HTTPException(409, "another-backup")
        if any(p.token and db.execute("SELECT 1 FROM deletion WHERE account = ? AND token = ?", (a, p.token)).fetchone() for p in body.objects):
            raise HTTPException(410, "deleted")
        parts = {p.sha256: p.token for p in body.objects} | {body.manifest: None}
        if any(not _has(db, a, s) for s in parts):
            raise HTTPException(422, "missing")
        db.execute("INSERT INTO generation VALUES (?,?,?,?,?)", (a, number, body.manifest, phone["id"], at))
        db.executemany("INSERT INTO part VALUES (?,?,?,?)", [(a, number, s, t) for s, t in parts.items()])
        db.executemany("INSERT OR IGNORE INTO belongs VALUES (?,?,?)", [(a, p.sha256, p.token) for p in body.objects if p.token])
        db.execute("UPDATE account SET head = ? WHERE id = ?", (number, a))
        db.execute("DELETE FROM generation WHERE account = ? AND number <= ?", (a, number - KEPT))
        # What no kept backup names goes, but not what another phone may be uploading right now.
        db.execute("DELETE FROM object WHERE account = ? AND added < ? AND sha256 NOT IN (SELECT sha256 FROM part WHERE account = ?)", (a, stamp(publisher.now() - timedelta(days=1)), a))
        db.execute("DELETE FROM belongs WHERE account = ? AND sha256 NOT IN (SELECT sha256 FROM object WHERE account = ?)", (a, a))
    return {"number": number, "made": at}


class Tokens(Body):
    tokens: list[Hex] = Field(max_length=5000)


@router.post("/deletions", status_code=204)
def deletions(body: Tokens, db: Db, phone: Phone) -> None:
    with writing(db):
        _still(db, phone)
        db.executemany("INSERT OR IGNORE INTO deletion VALUES (?,?,?,NULL)", [(phone["account"], t, _now()) for t in body.tokens])


@router.delete("/devices/me", status_code=204)
def leave(db: Db, phone: Phone) -> None:
    db.execute("UPDATE device SET ended = ? WHERE id = ?", (_now(), phone["id"]))


@router.delete("/devices/{id}", status_code=204)
def take_off(id: str, db: Db, phone: Phone, code: Code = "") -> None:
    """Needs the code as well, so that whoever holds the old phone cannot shut out its owner."""
    if _owner(db, code) != phone["account"]:
        raise HTTPException(401, "wrong-code")
    if not db.execute("UPDATE device SET ended = coalesce(ended, ?) WHERE id = ? AND account = ?", (_now(), id, phone["account"])).rowcount:
        raise HTTPException(404, "missing")


@router.delete("/account", status_code=204)
def delete(db: Db, code: Code = "") -> None:
    with writing(db):
        db.execute("DELETE FROM account WHERE id = ?", (_owner(db, code),))


def purge(db: sqlite3.Connection | None = None) -> None:
    """Thirty days after a deletion the bytes go. "Removed" is written only after a count found nothing left. An account without a phone goes after the same time."""
    if db is None:
        with open_backup() as own:
            return purge(own)
    limit = stamp(publisher.now() - timedelta(days=DAYS))
    with writing(db):
        # Also one that was begun and never got a backup.
        db.execute("DELETE FROM account WHERE head = 0 AND made <= ?", (limit,))
        db.execute("DELETE FROM account WHERE NOT EXISTS (SELECT 1 FROM device d WHERE d.account = account.id AND (d.ended IS NULL OR d.ended > ?))", (limit,))
        for d in db.execute("SELECT account, token FROM deletion WHERE purged IS NULL AND at <= ?", (limit,)).fetchall():
            key = (d["account"], d["token"])
            db.execute("DELETE FROM object WHERE account = ?1 AND sha256 IN (SELECT sha256 FROM belongs WHERE account = ?1 AND token = ?2) AND sha256 NOT IN (SELECT sha256 FROM belongs WHERE account = ?1 AND token <> ?2)", key)
            left = db.execute("SELECT count(*) FROM object o JOIN belongs b ON b.account = o.account AND b.sha256 = o.sha256 WHERE b.account = ? AND b.token = ? AND NOT EXISTS (SELECT 1 FROM belongs x WHERE x.account = b.account AND x.sha256 = b.sha256 AND x.token <> b.token)", key).fetchone()[0]
            if left == 0:
                db.execute("UPDATE deletion SET purged = ? WHERE account = ? AND token = ?", (_now(), *key))

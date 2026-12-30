"""One signed text for the whole list of updates: how many there are, a digest over all of them in order, the directory, and when it runs out."""

import hashlib
import json
import sqlite3
from datetime import datetime, timedelta

from .db import stamp, when
from .signing import Key

VALID, AGAIN = timedelta(days=7), timedelta(days=1)
FIELDS = ("id", "seq", "bundle", "type", "source", "release", "revision", "scope", "retrieved", "simulated", "bytes", "digest")
START = "0" * 64


def event_line(e: dict) -> str:
    return "\t".join(str(e[f]).lower() if isinstance(e[f], bool) else str(e[f]) for f in FIELDS)


def chain(events: list[dict], start: str = START) -> str:
    for e in events:
        start = hashlib.sha256(f"{start}\n{event_line(e)}".encode()).hexdigest()
    return start


def _dump(x: object) -> str:
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))


def directory(db: sqlite3.Connection, bundle: str, now: datetime) -> list[dict]:
    out = []
    for r in db.execute("SELECT * FROM source WHERE bundle = ? ORDER BY id", (bundle,)):
        overdue = db.execute("SELECT 1 FROM proposal WHERE source = ? AND state IN ('new','written','approved') AND due_at <= ? LIMIT 1", (r["id"], stamp(now))).fetchone()
        state = "paused" if r["paused"] else "failing" if r["failures"] else "overdue" if overdue else "ok"
        out.append({"id": r["id"], "url": r["url"], **json.loads(r["about"]), "state": state, "lastSuccess": r["last_success"], "lastFailure": r["last_failure"], "nextTry": r["next_try"]})
    return out


def sign_bundle(db: sqlite3.Connection, bundle: str, events: list[dict], key: Key, now: datetime, revoked: tuple[str, ...] = (), first: int = 1) -> bool:
    """Signs again when something is different, or when the last one is a day old. `first` is the oldest update still offered. As long as that is the very first one, the list looks as it always did, so an older app can read it."""
    if not 1 <= first <= len(events) + 1:
        raise ValueError("the oldest update is not one of these")
    offered = {"first": first, "base": chain(events[: first - 1])} if first > 1 else {}
    sources = directory(db, bundle, now)
    last = db.execute("SELECT m.*, d.text AS directory FROM manifest m JOIN directory d ON d.sha256 = json_extract(m.text, '$.directory') WHERE m.bundle = ?", (bundle,)).fetchone()
    head = chain(events)
    if last:
        old = json.loads(last["text"])
        if len(events) < old["seq"]:
            raise ValueError("there are fewer updates than were signed before")
        if old["chain"] == head and last["key"] == key.name and old["revokedKeys"] == sorted(revoked) and old.get("first", 1) == first and json.loads(last["directory"])["sources"] == sources and timedelta(0) <= now - when(old["made"]) < AGAIN:
            return False
    text = _dump({"schema": 1, "made": stamp(now), "sources": sources})
    sha = hashlib.sha256(text.encode()).hexdigest()
    signed = _dump({"schema": 2 if offered else 1, "bundle": bundle, "seq": len(events), **offered, "chain": head, "directory": sha, "made": stamp(now), "expires": stamp(now + VALID), "revokedKeys": sorted(revoked)})
    # The one before stays for a while, for a phone that has just read the older manifest.
    db.execute("DELETE FROM directory WHERE bundle = ? AND made < ?", (bundle, stamp(now - AGAIN)))
    db.execute("INSERT INTO directory VALUES (?,?,?,?) ON CONFLICT DO NOTHING", (sha, bundle, text, stamp(now)))
    db.execute("INSERT INTO manifest VALUES (?,?,?,?,?) ON CONFLICT (bundle) DO UPDATE SET text = excluded.text, signature = excluded.signature, key = excluded.key, expires = excluded.expires", (bundle, signed, key.sign(signed), key.name, stamp(now + VALID)))
    return True

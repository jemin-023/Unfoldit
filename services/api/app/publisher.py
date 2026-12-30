"""The public updates, the same for everybody. Nothing here changes anything, and nobody is asked who they are.

A clock can hold updates back: UNFOLDIT_PUBLISHER_CLOCK, a time such as 2024-11-20T00:00:00Z. Without it the PC's own time is used.
"""

import json
import os
import re
import sqlite3
from collections.abc import Iterator
from contextlib import closing
from datetime import UTC, datetime, timedelta
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from fastapi.responses import JSONResponse

from .db import open_db, stamp, when, writing
from .manifest import sign_bundle
from .signing import Key

FEED = Path(__file__).resolve().parents[3] / "packages" / "fixtures" / "feed"
BUNDLES = tuple(os.environ.get("UNFOLDIT_BUNDLES", "public-1,demo-1").split(","))
"""A test names one list of its own, in a data folder of its own. Then the real list is not even known here."""
if BUNDLES not in (("public-1", "demo-1"), ("test-1",)) or (BUNDLES == ("test-1",) and not os.environ.get("UNFOLDIT_API_DATA")):
    raise ValueError("UNFOLDIT_BUNDLES may only be test-1, with a folder of its own in UNFOLDIT_API_DATA")
router = APIRouter(prefix="/v1")


def now() -> datetime:
    fixed = os.environ.get("UNFOLDIT_PUBLISHER_CLOCK")
    return datetime.fromisoformat(fixed) if fixed else datetime.now(UTC)


def refuse_future() -> None:
    """At the start of every program that signs. A phone refuses everything older than what it has seen, so a list from the future would silence the real one."""
    if "public-1" in BUNDLES and now() > datetime.now(UTC) + timedelta(days=30):
        raise ValueError("the real list is never signed with a clock in the future")


def _load(name: str) -> dict:
    return json.loads((FEED / name).read_text(encoding="utf-8"))


def seed(db: sqlite3.Connection) -> None:
    """The updates from before there was a database, with their old numbers and digests. A different one under an old number stops everything."""
    feed, times = _load("feed.json"), _load("bundles.json")
    with writing(db):
        for bundle in BUNDLES:
            for e, t in zip(feed["bundles"].get(bundle, []), times.get(bundle, []), strict=True):
                row = (json.dumps(e, ensure_ascii=False), feed["releases"][e["release"]])
                there = db.execute("SELECT event, release FROM event WHERE bundle = ? AND seq = ?", (bundle, e["seq"])).fetchone()
                if there and tuple(there) != row:
                    raise ValueError(f"{bundle} {e['seq']} is already another update")
                if not there:
                    db.execute("INSERT INTO event VALUES (?,?,?,?,?,?,?)", (bundle, e["seq"], e["id"], row[0], e["release"], row[1], stamp(when(t["out"]))))


def service() -> Iterator[sqlite3.Connection]:
    with closing(open_db()) as db:
        if not db.execute("SELECT 1 FROM event LIMIT 1").fetchone():
            seed(db)
        yield db


def out(db: sqlite3.Connection, bundle: str) -> list[dict]:
    """The updates that are out, in order. The list stops at the first one that is not."""
    if bundle not in BUNDLES:
        raise HTTPException(404)
    events = []
    for r in db.execute("SELECT event, out_at FROM event WHERE bundle = ? ORDER BY seq", (bundle,)):
        if when(r["out_at"]) > now():
            break
        events.append(json.loads(r["event"]))
    return events


def oldest(bundle: str) -> int:
    """The oldest update still offered. The real service keeps everything; UNFOLDIT_OLDEST=<bundle>:<n> is for tests."""
    name, _, n = os.environ.get("UNFOLDIT_OLDEST", "").partition(":")
    return int(n) if name == bundle else 1


def _out(bundle: str) -> list[dict]:
    for db in service():
        return out(db, bundle)
    return []


def sign_all(db: sqlite3.Connection, key: Key, revoked: tuple[str, ...] = ()) -> int:
    """Inside the transaction of the caller."""
    return sum(sign_bundle(db, b, out(db, b), key, now(), revoked, oldest(b)) for b in BUNDLES)


Db = Depends(service)


@router.get("/bundles/{bundle}/events")
def events(bundle: str, after: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=20), db: sqlite3.Connection = Db):
    rest = [e for e in out(db, bundle) if e["seq"] > after]
    if after < oldest(bundle) - 1:
        return JSONResponse({"first": oldest(bundle)}, status_code=410)
    page = rest[:limit]
    return {"bundle": bundle, "after": after, "events": page, "next": page[-1]["seq"] if page else after, "more": len(rest) > len(page)}


@router.get("/releases/{release}")
def release(release: str, db: sqlite3.Connection = Db) -> Response:
    if release not in {e["release"] for b in BUNDLES for e in out(db, b)}:
        raise HTTPException(404)
    return Response(db.execute("SELECT release FROM event WHERE release_id = ? LIMIT 1", (release,)).fetchone()[0], media_type="application/json")


@router.get("/bundles/{bundle}/manifest")
def manifest(bundle: str, db: sqlite3.Connection = Db) -> dict:
    r = db.execute("SELECT * FROM manifest WHERE bundle = ? AND expires > ?", (bundle, stamp(now()))).fetchone()
    if bundle not in BUNDLES:
        raise HTTPException(404)
    if not r:
        raise HTTPException(503, "no list is signed at the moment")
    return {"text": r["text"], "signature": r["signature"], "key": r["key"]}


@router.get("/directories/{sha256}")
def directory(sha256: str, db: sqlite3.Connection = Db) -> Response:
    r = db.execute("SELECT text FROM directory WHERE sha256 = ?", (sha256,)).fetchone() if re.fullmatch(r"[0-9a-f]{64}", sha256) else None
    if not r:
        raise HTTPException(404)
    return Response(r[0], media_type="application/json")

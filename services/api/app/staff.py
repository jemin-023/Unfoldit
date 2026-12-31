"""Review by people. One writes, another approves, and only then can it go out. This runs on this PC only and never shows anything private.

python -m app.staff add <name> <author,reviewer,publisher>
python -m app.staff end <name>
"""

import difflib
import hashlib
import json
import re
import secrets
import sqlite3
import subprocess
import sys
from collections.abc import Callable
from datetime import date, timedelta
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field

from . import publisher
from .agent import notices
from .db import open_db, stamp, writing
from .publisher import Db
from .hints import queue_hint
from .registry import source_of

ROOT = Path(__file__).resolve().parents[3]
ROLES = {"author", "reviewer", "publisher"}
HOURS = 8
OPEN = "('new','written','approved')"
router = APIRouter()


def _digest(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def add_staff(db: sqlite3.Connection, name: str, roles: set[str]) -> str:
    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9 .-]{0,39}", name) or not roles or not roles <= ROLES:
        raise ValueError("a name, and roles out of author, reviewer, publisher")
    token = secrets.token_urlsafe(24)
    db.execute("INSERT INTO staff VALUES (?,?,?,NULL)", (name, json.dumps(sorted(roles)), _digest(token)))
    return token


class Person(BaseModel):
    name: str
    roles: list[str]


def person(db: sqlite3.Connection = Db, review: str = Cookie(default="", max_length=200)) -> Person:
    r = db.execute("SELECT s.name, s.roles FROM session n JOIN staff s ON s.name = n.staff WHERE n.token = ? AND n.ends > ? AND s.ended IS NULL", (_digest(review), stamp(publisher.now()))).fetchone()
    if not r:
        raise HTTPException(401)
    return Person(name=r["name"], roles=json.loads(r["roles"]))


def own_page(request: Request) -> None:
    """A page from another site must not be able to press a button here."""
    if request.headers.get("origin") not in ("http://127.0.0.1:8766", "http://localhost:8766"):
        raise HTTPException(403, "another page")


Who = Depends(person)


class Token(BaseModel):
    token: str = Field(max_length=200)


@router.post("/staff/session", dependencies=[Depends(own_page)])
def sign_in(body: Token, response: Response, db: sqlite3.Connection = Db) -> Person:
    r = db.execute("SELECT name, roles FROM staff WHERE token = ? AND ended IS NULL", (_digest(body.token),)).fetchone()
    if not r:
        raise HTTPException(401)
    session = secrets.token_urlsafe(32)
    db.execute("DELETE FROM session WHERE ends <= ?", (stamp(publisher.now()),))
    db.execute("INSERT INTO session VALUES (?,?,?)", (_digest(session), r["name"], stamp(publisher.now() + timedelta(hours=HOURS))))
    response.set_cookie("review", session, max_age=HOURS * 3600, httponly=True, samesite="strict")
    return Person(name=r["name"], roles=json.loads(r["roles"]))


@router.delete("/staff/session", dependencies=[Depends(own_page)], status_code=204)
def sign_out(db: sqlite3.Connection = Db, review: str = Cookie(default="", max_length=200)) -> None:
    db.execute("DELETE FROM session WHERE token = ?", (_digest(review),))


def _shown(db: sqlite3.Connection, p: sqlite3.Row) -> dict:
    s = source_of(db, p["source"])
    title = db.execute("SELECT title FROM item WHERE source = ? AND url = ?", (p["source"], p["url"])).fetchone()
    return {
        "id": p["id"], "source": p["source"], "sourceTitle": s.about["title"], "publisher": s.about["publisher"], "title": title[0] if title else "", "url": p["url"], "kind": p["kind"], "state": p["state"], "step": p["step"],
        "made": p["made_at"], "due": p["due_at"], "overdue": p["due_at"] <= stamp(publisher.now()), "standIn": s.stand_in, "author": p["author"], "reviewer": p["reviewer"], "reason": p["reason"], "madeUp": s.bundle != "public-1",
    }


@router.get("/staff/proposals")
def proposals(who: Person = Who, db: sqlite3.Connection = Db) -> dict:
    rows = db.execute(f"SELECT * FROM proposal WHERE state IN {OPEN} ORDER BY due_at, id").fetchall()
    sources = [dict(r) for r in db.execute("SELECT id, last_success, last_failure, problem, next_try, paused FROM source ORDER BY id")]
    return {"me": who.model_dump(), "proposals": [_shown(db, r) for r in rows], "sources": sources}


def _side(db: sqlite3.Connection, id: int | None) -> tuple[dict | None, list[str]]:
    v = db.execute("SELECT v.*, length(b.body) AS size, b.type FROM version v JOIN blob b USING (sha256) WHERE v.id = ?", (id,)).fetchone()
    if not v:
        return None, []
    return {"sha256": v["sha256"], "firstSeen": v["first_seen"], "published": v["published"], "size": v["size"], "type": v["type"], "headers": json.loads(v["headers"])}, (v["text"] or "").splitlines()


@router.get("/staff/proposals/{id}")
def proposal(id: int, who: Person = Who, db: sqlite3.Connection = Db) -> dict:
    p = db.execute("SELECT * FROM proposal WHERE id = ?", (id,)).fetchone()
    if not p:
        raise HTTPException(404)
    old, before = _side(db, p["old"])
    new, after = _side(db, p["new"])
    lines = [{"sign": x[0], "text": x[1:]} for x in difflib.unified_diff(before, after, lineterm="", n=1) if x[:3] not in ("---", "+++") and x[:2] != "@@"] if before or after else []
    return {**_shown(db, p), "old": old, "new": new, "difference": lines[:400], "release": json.loads(p["release"]) if p["release"] else None, "suggested": _suggest(db, p), "readByAi": notices.suggestions(db, p["new"]),
            "claims": _claims(p["source"]), "history": [dict(r) for r in db.execute("SELECT at, staff, action, reason FROM staff_action WHERE proposal = ? ORDER BY id", (id,))]}


@router.get("/staff/blobs/{sha256}")
def blob(sha256: str, who: Person = Who, db: sqlite3.Connection = Db) -> Response:
    b = db.execute("SELECT body, type FROM blob WHERE sha256 = ?", (sha256,)).fetchone()
    if not b:
        raise HTTPException(404)
    kind = b["type"].split(";")[0]
    # A captured page is shown as its plain text, so nothing on it can run here. A spreadsheet is only saved, not opened.
    safe = kind if kind in ("application/pdf",) else "text/plain; charset=utf-8" if kind == "text/html" else "application/octet-stream"
    more = {"Content-Disposition": f'attachment; filename="{sha256[:12]}"'} if safe == "application/octet-stream" else {}
    return Response(b["body"], media_type=safe, headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", **more})


def _claims(source: str) -> list[str]:
    for name in ("ons-claims.json", "demo-sources.json", "source-pool.json"):
        for s in json.loads((ROOT / "packages/fixtures/records" / name).read_text(encoding="utf-8"))["sources"]:
            if s["id"] == source:
                return [f"{source}/{c['metric']}/{c['group']}" for c in s["claims"]]
    return []


def _last_notice(db: sqlite3.Connection, bundle: str) -> dict:
    for r in db.execute("SELECT release FROM event WHERE bundle = ? ORDER BY seq DESC", (bundle,)):
        change = json.loads(r[0])["change"]
        if change["kind"] == "notice":
            return change["notice"]
    n = json.loads((ROOT / "packages/fixtures/records/du-notices.json").read_text(encoding="utf-8"))["notices"][-1]
    return {k: v for k, v in n.items() if k != "file"}


def _suggest(db: sqlite3.Connection, p: sqlite3.Row) -> dict:
    """What the form starts with. Nothing here was read by a model, and the value is always left for the person to type."""
    s = source_of(db, p["source"])
    out = {"title": s.about["title"], "issuer": s.about["publisher"]}
    if s.adapter == "du":
        n = _last_notice(db, s.bundle)
        out["notice"] = {"extends": n["id"], "title": n["title"], "event": n["event"], "phase": n["phase"], "scope": n["scope"]}
    return out


class Notes(BaseModel):
    model_config = ConfigDict(extra="forbid")
    en: str = Field(min_length=1, max_length=600)
    hi: str = Field(min_length=1, max_length=600)


class Form(BaseModel):
    """What the author types. Everything else in the release is filled in here, so that nobody can type another source or call something real."""

    model_config = ConfigDict(extra="forbid")
    type: Literal["correction", "date-change", "withdrawal", "new-edition"]
    title: str = Field(min_length=1, max_length=300)
    published: date
    note: Notes
    claim: str | None = None
    value: str | None = None
    where: str | None = Field(default=None, max_length=300)
    until: date | None = None
    quote: str | None = Field(default=None, max_length=600)
    period: str | None = Field(default=None, pattern=r"^\d{4}(-(0[1-9]|1[0-2]))?$")
    period_name: str | None = Field(default=None, min_length=1, max_length=60)
    comparable: Literal["yes", "no", "not-checked"] | None = None
    difference: str | None = Field(default=None, max_length=600)


def compose(db: sqlite3.Connection, p: sqlite3.Row, f: Form) -> str:
    s, notice = source_of(db, p["source"]), _suggest(db, p).get("notice")
    seen = db.execute("SELECT first_seen FROM version WHERE id = ?", (p["new"],)).fetchone()
    day, n = f.published.isoformat(), 1
    while db.execute("SELECT 1 FROM event WHERE release_id = ?", (f"{s.id}.{day}" + (f".{n}" if n > 1 else ""),)).fetchone():
        n += 1
    version = day + (f".{n}" if n > 1 else "")
    if f.type == "correction" and f.claim and f.value and f.where:
        change: dict = {"kind": "correction", "claimId": f.claim, "value": f.value, "anchor": f.where}
    elif f.type == "new-edition" and f.claim and f.value and f.where and f.period and f.period_name and f.comparable and (f.comparable != "no" or f.difference):
        year, _, month = f.period.partition("-")
        change = {"kind": "new-edition", "claimId": f.claim, "value": f.value, "anchor": f.where, "period": {"label": f.period_name, "year": int(year), "month": int(month) if month else None},
                  "comparable": {"yes": True, "no": False, "not-checked": None}[f.comparable], "difference": f.difference or ""}
    elif f.type == "date-change" and f.until and f.quote and notice:
        change = {"kind": "notice", "notice": {"id": f"{s.id}-{version}", "title": f.title, "issuer": s.about["publisher"], "event": notice["event"], "phase": notice["phase"], "issued": day, "extends": notice["extends"], "scope": notice["scope"],
                  "fields": {"lastAdmissionDate": {"value": {"type": "date", "value": f.until.isoformat()}, "quote": f.quote}}}}
    elif f.type == "withdrawal" and _claims(s.id):
        change = {"kind": "withdrawal", "claimIds": _claims(s.id)}
    else:
        raise HTTPException(422, "a field is missing for this kind of update")
    release = {"schema": 1, "id": f"{s.id}.{version}", "source": s.id, "version": version, "type": f.type, "simulated": s.bundle != "public-1", "title": f.title, "issuer": s.about["publisher"], "published": day,
               "retrieved": (seen["first_seen"] if seen else p["made_at"])[:10], "change": change, "note": {"en": f.note.en, "hi": f.note.hi}}
    return json.dumps(release, ensure_ascii=False, separators=(",", ":"))


def as_event(db: sqlite3.Connection, bundle: str, text: str) -> dict:
    r = json.loads(text)
    scope = r["change"]["claimId"].rsplit("/", 1)[-1] if r["type"] in ("correction", "new-edition") else "extended-date" if r["type"] == "date-change" else "all"
    seq = db.execute("SELECT coalesce(max(seq), 0) + 1 FROM event WHERE bundle = ?", (bundle,)).fetchone()[0]
    return {"id": r["id"], "seq": seq, "bundle": bundle, "type": r["type"], "source": r["source"], "release": r["id"], "revision": r["version"], "scope": scope, "retrieved": r["retrieved"], "simulated": r["simulated"], "bytes": len(text.encode()), "digest": _digest(text)}


def phone_accepts(event: dict, text: str) -> str:
    r = subprocess.run(["node", "--no-warnings", str(ROOT / "scripts/check-release.ts")], input=json.dumps({"event": event, "release": text}), capture_output=True, text=True, timeout=20, encoding="utf-8")
    return r.stdout.strip() if r.returncode == 0 else "check-failed"


class Review(BaseModel):
    model_config = ConfigDict(extra="forbid")
    proposal: int
    expected: int
    action: Literal["write", "approve", "return", "publish", "close"]
    reason: str = Field(min_length=3, max_length=600)
    form: Form | None = None


NEEDS = {"write": ("author", ("new", "written", "approved")), "approve": ("reviewer", ("written",)), "return": ("reviewer", ("written", "approved")), "publish": ("publisher", ("approved",)), "close": ("reviewer", ("new", "written"))}


def review(db: sqlite3.Connection, who: Person, b: Review, sign: Callable[[sqlite3.Connection], object], accepts: Callable[[dict, str], str] = phone_accepts) -> dict:
    role, states = NEEDS[b.action]
    if role not in who.roles:
        raise HTTPException(403, f"only a {role} can do this")
    at = stamp(publisher.now())
    with writing(db):
        p = db.execute("SELECT * FROM proposal WHERE id = ?", (b.proposal,)).fetchone()
        if not p:
            raise HTTPException(404)
        if p["step"] != b.expected or p["state"] not in states:
            raise HTTPException(409, "somebody changed this in between")
        bundle, digest = source_of(db, p["source"]).bundle, p["release_digest"]
        if b.action == "write":
            if b.form is None or p["kind"] == "no-longer-listed" and b.form.type != "withdrawal":
                raise HTTPException(422, "nothing to save")
            text = compose(db, p, b.form)
            if (found := accepts(as_event(db, bundle, text), text)) != "ok":
                raise HTTPException(422, f"a phone would refuse this: {found}")
            digest = _digest(text)
            db.execute("UPDATE proposal SET state = 'written', release = ?, release_digest = ?, author = ?, reviewer = NULL WHERE id = ?", (text, digest, who.name, p["id"]))
        elif b.action == "approve":
            # Whoever wrote any part of it is out, not only the last one.
            if db.execute("SELECT 1 FROM staff_action WHERE proposal = ? AND action = 'write' AND staff = ?", (p["id"], who.name)).fetchone():
                raise HTTPException(403, "you wrote this, so somebody else has to approve it")
            db.execute("UPDATE proposal SET state = 'approved', reviewer = ? WHERE id = ?", (who.name, p["id"]))
        elif b.action == "return":
            db.execute("UPDATE proposal SET state = 'new', reviewer = NULL WHERE id = ?", (p["id"],))
        elif b.action == "publish":
            event = as_event(db, bundle, p["release"])
            if (found := accepts(event, p["release"])) != "ok" or event["digest"] != p["release_digest"]:
                raise HTTPException(422, f"a phone would refuse this: {found}")
            db.execute("INSERT INTO event VALUES (?,?,?,?,?,?,?)", (bundle, event["seq"], event["id"], json.dumps(event, ensure_ascii=False), event["release"], p["release"], at))
            queue_hint(db, bundle, event["seq"])
        if b.action in ("publish", "close"):
            db.execute("UPDATE proposal SET state = ?, ended_at = ? WHERE id = ?", ("published" if b.action == "publish" else "closed", at, p["id"]))
            db.execute("UPDATE version SET accepted = 1 WHERE id = ?", (p["new"],))
        db.execute("UPDATE proposal SET step = step + 1, reason = ? WHERE id = ?", (b.reason, p["id"]))
        db.execute("INSERT INTO staff_action (at, staff, action, proposal, digest, reason) VALUES (?,?,?,?,?,?)", (at, who.name, b.action, p["id"], digest, b.reason))
        if b.action in ("publish", "close"):
            sign(db)  # the event, its log line and the new signed list belong together
    return _shown(db, db.execute("SELECT * FROM proposal WHERE id = ?", (b.proposal,)).fetchone())


@router.post("/v1/reviews", dependencies=[Depends(own_page)])
def reviews(body: Review, request: Request, who: Person = Who, db: sqlite3.Connection = Db) -> dict:
    return review(db, who, body, lambda d: publisher.sign_all(d, request.app.state.key, request.app.state.revoked))


@router.get("/staff/reports")
def reports(who: Person = Who, db: sqlite3.Connection = Db) -> dict:
    """What visitors of a public label wrote. It is a hint for a person and changes nothing by itself."""
    names = {r["id"]: json.loads(r["about"])["title"] for r in db.execute("SELECT id, about FROM source")}
    return {"reports": [{"id": r["id"], "source": r["source"], "sourceTitle": names.get(r["source"], r["source"]), "version": r["version"], "kind": r["kind"], "text": r["text"], "made": r["made_at"]} for r in db.execute("SELECT * FROM report WHERE state = 'open' ORDER BY id")]}


class Closing(BaseModel):
    model_config = ConfigDict(extra="forbid")
    reason: str = Field(min_length=3, max_length=600)


@router.post("/staff/reports/{id}/close", dependencies=[Depends(own_page)])
def close_report(id: int, body: Closing, who: Person = Who, db: sqlite3.Connection = Db) -> dict:
    if "reviewer" not in who.roles:
        raise HTTPException(403, "only a reviewer can do this")
    if not db.execute("UPDATE report SET state = 'closed', closed_by = ?, reason = ?, closed_at = ? WHERE id = ? AND state = 'open'", (who.name, body.reason, stamp(publisher.now()), id)).rowcount:
        raise HTTPException(409, "somebody closed this in between")
    return {"id": id, "state": "closed"}


def main() -> None:
    match sys.argv[1:]:
        case ["add", name, roles]:
            print(f"{name} signs in with this code. It is shown only now:\n{add_staff(open_db(), name, set(roles.split(',')))}")
        case ["end", name]:
            print("ended" if open_db().execute("UPDATE staff SET ended = ? WHERE name = ?", (stamp(publisher.now()), name)).rowcount else "nobody has this name")
        case _:
            sys.exit(__doc__)


if __name__ == "__main__":
    main()

"""Checks one source: fetches, keeps every version, and turns a difference into a proposal for a person. Nothing here can reach a phone."""

import hashlib
import json
import sqlite3
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
from urllib.parse import urlsplit

from .adapters import READERS
from .adapters.html import Broken, Snapshot
from .db import stamp, when, writing
from .fetch import Fetched
from .jobs import next_try
from .registry import Source

FILES, FULL = 10, timedelta(days=7)
OPEN = "('new','written','approved')"


@dataclass(frozen=True)
class CheckResult:
    ok: bool
    code: str
    changes: int = 0
    kept: bool = True
    """False when another worker had taken the job over. Then nothing of this check was saved."""


def _ask(db: sqlite3.Connection, source: Source, url: str, fetch: Callable[..., Fetched], now: datetime) -> Fetched:
    r = db.execute("SELECT etag, modified, full_at FROM item WHERE source = ? AND url = ?", (source.id, url)).fetchone()
    # A site that always says "the same" is believed for a week. Then the whole file is fetched again.
    trust = r is not None and r["full_at"] is not None and now - when(r["full_at"]) < FULL
    return fetch(url, source.hosts, r["etag"] if trust else None, r["modified"] if trust else None)


def _turn(db: sqlite3.Connection, source: Source, shot: Snapshot) -> list[str]:
    """Which files are looked at this time: the ones that always are, then new ones, then those waiting longest."""
    known = {r["url"]: r["checked"] for r in db.execute("SELECT url, checked FROM item WHERE source = ?", (source.id,))}
    here = [i.url for i in shot.items if urlsplit(i.url).hostname in source.hosts]
    first = [u for u in here if any(a in u for a in source.always)]
    rest = sorted((u for u in here if u not in first), key=lambda u: (u in known, known.get(u) or ""))
    return first + rest[: max(0, FILES - len(first))]


def _version(db: sqlite3.Connection, source: Source, url: str, got: Fetched, text: str | None, published: str | None, now: datetime) -> tuple[sqlite3.Row | None, int | None]:
    """Keeps what was fetched. Gives the version before it, and the new one if it differs."""
    sha = hashlib.sha256(got.body).hexdigest()
    digest = hashlib.sha256(text.encode()).hexdigest() if text else sha
    db.execute("UPDATE item SET checked = ?, full_at = ?, etag = ?, modified = ?, problem = NULL WHERE source = ? AND url = ?", (stamp(now), stamp(now), got.headers.get("etag"), got.headers.get("last-modified"), source.id, url))
    last = db.execute("SELECT * FROM version WHERE source = ? AND url = ? ORDER BY id DESC LIMIT 1", (source.id, url)).fetchone()
    if last and last["text_digest"] == digest:
        return last, None
    db.execute("INSERT INTO blob VALUES (?,?,?) ON CONFLICT DO NOTHING", (sha, got.body, got.headers.get("content-type", "")))
    new = db.execute("INSERT INTO version (source, url, sha256, text_digest, text, first_seen, published, headers, before) VALUES (?,?,?,?,?,?,?,?,?)", (source.id, url, sha, digest, text, stamp(now), published, json.dumps(got.headers), last["id"] if last else None)).lastrowid
    return last, new


def _propose(db: sqlite3.Connection, source: Source, url: str, kind: str, new: int | None, now: datetime) -> None:
    """The newest state against the last one a person has dealt with. An earlier proposal that nobody finished is replaced."""
    db.execute(f"UPDATE proposal SET state = 'superseded', ended_at = ? WHERE source = ? AND url = ? AND state IN {OPEN}", (stamp(now), source.id, url))
    old = db.execute("SELECT id, text_digest FROM version WHERE source = ? AND url = ? AND accepted = 1 ORDER BY id DESC LIMIT 1", (source.id, url)).fetchone()
    if new and old and db.execute("SELECT text_digest FROM version WHERE id = ?", (new,)).fetchone()[0] == old["text_digest"]:
        return  # changed back before anyone looked
    db.execute("INSERT INTO proposal (source, url, kind, old, new, made_at, due_at) VALUES (?,?,?,?,?,?,?)", (source.id, url, "new-file" if kind == "file-changed" and not old else kind, old["id"] if old else None, new, stamp(now), stamp(now + timedelta(hours=source.review_hours))))


def check_source(db: sqlite3.Connection, source: Source, fetch: Callable[..., Fetched], now: datetime, still_mine: Callable[[str], bool] = lambda _: True) -> CheckResult:
    """All fetching comes first. Then everything is saved in one transaction, together with the end of the job."""
    page = _ask(db, source, source.url, fetch, now)
    shot, code, files = None, page.code, {}
    if page.status == "changed":
        try:
            shot = READERS[source.adapter](page.body, source.url)
            listed = db.execute("SELECT count(*) FROM item WHERE source = ? AND url <> ? AND listed = 1", (source.id, source.url)).fetchone()[0]
            if len(shot.items) * 2 < listed:
                raise Broken("list-shrank")
        except Broken as e:
            shot, code = None, str(e)
    if shot:
        files = {url: _ask(db, source, url, fetch, now) for url in _turn(db, source, shot)}
    elif page.status == "same":
        files = {r["url"]: _ask(db, source, r["url"], fetch, now) for r in db.execute("SELECT url FROM item WHERE source = ? AND listed = 1 AND url <> ? ORDER BY checked", (source.id, source.url)).fetchall() if any(a in r["url"] for a in source.always)}
    ok = shot is not None or page.status == "same"
    late = next((f for u, f in files.items() if f.status == "failed" and any(a in u for a in source.always)), None)
    if ok and late:
        ok, code = False, late.code
    changes = 0
    try:
        with writing(db):
            if not still_mine(code):
                raise _Lost
            changes = _save(db, source, page, shot, files, now)
            failures = 0 if ok else db.execute("SELECT failures FROM source WHERE id = ?", (source.id,)).fetchone()[0] + 1
            again = stamp(now + next_try(failures, page.retry_after or (late.retry_after if late else None), source.minutes))
            db.execute(f"UPDATE source SET failures = ?, next_try = ?, problem = ?, {'last_success' if ok else 'last_failure'} = ? WHERE id = ?", (failures, again, None if ok else code, stamp(now), source.id))
            db.execute("INSERT INTO check_log (source, at, code, fetched, changes) VALUES (?,?,?,?,?)", (source.id, stamp(now), code, 1 + len(files), changes))
    except _Lost:
        return CheckResult(False, "lease-lost", 0, False)
    return CheckResult(ok, code, changes)


class _Lost(Exception):
    pass


def _save(db: sqlite3.Connection, source: Source, page: Fetched, shot: Snapshot | None, files: dict[str, Fetched], now: datetime) -> int:
    changes = 0
    at = stamp(now)
    if page.status == "same":
        db.execute("UPDATE item SET checked = ? WHERE source = ? AND url = ?", (at, source.id, source.url))
    if shot:
        first = not db.execute("SELECT 1 FROM item WHERE source = ? AND url = ?", (source.id, source.url)).fetchone()
        add = "INSERT INTO item (source, url, title, kind, baseline, first_seen) VALUES (?,?,?,?,?,?) ON CONFLICT (source, url) DO UPDATE SET title = excluded.title, listed = 1"
        db.execute(add, (source.id, source.url, source.about["title"], "page", 1, at))
        gone = {r["url"] for r in db.execute("SELECT url FROM item WHERE source = ? AND url <> ? AND listed = 1", (source.id, source.url))} - {i.url for i in shot.items}
        # What was there on the first visit is the starting point, not news.
        db.executemany(add, [(source.id, i.url, i.title, i.kind, int(first), at) for i in shot.items])
        for url in sorted(gone):
            db.execute("UPDATE item SET listed = 0 WHERE source = ? AND url = ?", (source.id, url))
            _propose(db, source, url, "no-longer-listed", None, now)
            changes += 1
        if shot.text:
            changes += _look(db, source, source.url, page, shot.text, shot.published, "page-changed", now)
        else:
            _version(db, source, source.url, page, "\n".join(sorted(i.url for i in shot.items)), None, now)
    for url, got in files.items():
        if got.status == "changed":
            is_page = db.execute("SELECT kind FROM item WHERE source = ? AND url = ?", (source.id, url)).fetchone()[0] == "page"
            text = None
            if is_page:
                try:
                    text = READERS[source.adapter](got.body, url).text
                except Broken as e:
                    db.execute("UPDATE item SET checked = ?, problem = ? WHERE source = ? AND url = ?", (at, str(e), source.id, url))
                    continue
            changes += _look(db, source, url, got, text, None, "file-changed", now)
        else:
            db.execute("UPDATE item SET checked = ?, problem = ? WHERE source = ? AND url = ?", (at, None if got.status == "same" else got.code, source.id, url))
    return changes


def _look(db: sqlite3.Connection, source: Source, url: str, got: Fetched, text: str | None, published: str | None, kind: str, now: datetime) -> int:
    before, new = _version(db, source, url, got, text, published, now)
    if new is None:
        return 0
    if before is None and db.execute("SELECT baseline FROM item WHERE source = ? AND url = ?", (source.id, url)).fetchone()[0]:
        db.execute("UPDATE version SET accepted = 1 WHERE id = ?", (new,))
        return 0
    _propose(db, source, url, kind, new, now)
    return 1

"""The service's own database: public sources, their versions, and the work of the staff. There is no table for users."""

import os
import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from pathlib import Path

def data() -> Path:
    return Path(os.environ.get("UNFOLDIT_API_DATA") or Path(__file__).resolve().parents[1] / "data")


TABLES = """
CREATE TABLE IF NOT EXISTS hint (
  id INTEGER PRIMARY KEY, bundle TEXT NOT NULL, seq INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting','sent','given-up')),
  tries INTEGER NOT NULL DEFAULT 0, code INTEGER, next_try TEXT) STRICT;
CREATE TABLE IF NOT EXISTS source (
  id TEXT PRIMARY KEY, bundle TEXT NOT NULL, adapter TEXT NOT NULL, url TEXT NOT NULL, hosts TEXT NOT NULL, minutes INTEGER NOT NULL, review_hours INTEGER NOT NULL,
  stand_in TEXT NOT NULL, about TEXT NOT NULL, always TEXT NOT NULL,
  paused INTEGER NOT NULL DEFAULT 0, failures INTEGER NOT NULL DEFAULT 0, last_success TEXT, last_failure TEXT, problem TEXT, next_try TEXT) STRICT;
CREATE TABLE IF NOT EXISTS job (
  id INTEGER PRIMARY KEY, source TEXT NOT NULL REFERENCES source(id), slot TEXT NOT NULL, operation TEXT NOT NULL, worker_version TEXT NOT NULL, site TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting','leased','done')), owner TEXT, lease_end TEXT, tries INTEGER NOT NULL DEFAULT 0, result TEXT,
  UNIQUE (source, slot, operation, worker_version)) STRICT;
CREATE TABLE IF NOT EXISTS blob (sha256 TEXT PRIMARY KEY, body BLOB NOT NULL, type TEXT NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS item (
  source TEXT NOT NULL REFERENCES source(id), url TEXT NOT NULL, title TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('page','file')),
  baseline INTEGER NOT NULL, listed INTEGER NOT NULL DEFAULT 1, first_seen TEXT NOT NULL, checked TEXT, full_at TEXT, etag TEXT, modified TEXT, problem TEXT,
  PRIMARY KEY (source, url)) STRICT;
CREATE TABLE IF NOT EXISTS version (
  id INTEGER PRIMARY KEY, source TEXT NOT NULL, url TEXT NOT NULL, sha256 TEXT NOT NULL REFERENCES blob(sha256), text_digest TEXT NOT NULL, text TEXT,
  first_seen TEXT NOT NULL, published TEXT, headers TEXT NOT NULL, before INTEGER REFERENCES version(id), accepted INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (source, url) REFERENCES item(source, url)) STRICT;
CREATE TABLE IF NOT EXISTS check_log (id INTEGER PRIMARY KEY, source TEXT NOT NULL, at TEXT NOT NULL, code TEXT NOT NULL, fetched INTEGER NOT NULL, changes INTEGER NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS proposal (
  id INTEGER PRIMARY KEY, source TEXT NOT NULL, url TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('page-changed','file-changed','new-file','no-longer-listed')),
  old INTEGER REFERENCES version(id), new INTEGER REFERENCES version(id),
  state TEXT NOT NULL DEFAULT 'new' CHECK (state IN ('new','written','approved','published','closed','superseded')), step INTEGER NOT NULL DEFAULT 1,
  release TEXT, release_digest TEXT, author TEXT, reviewer TEXT, reason TEXT, made_at TEXT NOT NULL, due_at TEXT NOT NULL, ended_at TEXT) STRICT;
CREATE TABLE IF NOT EXISTS event (
  bundle TEXT NOT NULL, seq INTEGER NOT NULL, id TEXT NOT NULL, event TEXT NOT NULL, release_id TEXT NOT NULL, release TEXT NOT NULL, out_at TEXT NOT NULL,
  PRIMARY KEY (bundle, seq), UNIQUE (bundle, id)) STRICT;
CREATE TRIGGER IF NOT EXISTS event_is_fixed BEFORE UPDATE ON event BEGIN SELECT RAISE(ABORT, 'an event never changes'); END;
CREATE TRIGGER IF NOT EXISTS event_stays BEFORE DELETE ON event BEGIN SELECT RAISE(ABORT, 'an event is never removed'); END;
CREATE TABLE IF NOT EXISTS directory (sha256 TEXT PRIMARY KEY, bundle TEXT NOT NULL, text TEXT NOT NULL, made TEXT NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS manifest (bundle TEXT PRIMARY KEY, text TEXT NOT NULL, signature TEXT NOT NULL, key TEXT NOT NULL, expires TEXT NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS staff (name TEXT PRIMARY KEY, roles TEXT NOT NULL, token TEXT NOT NULL UNIQUE, ended TEXT) STRICT;
CREATE TABLE IF NOT EXISTS session (token TEXT PRIMARY KEY, staff TEXT NOT NULL REFERENCES staff(name), ends TEXT NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS staff_action (id INTEGER PRIMARY KEY, at TEXT NOT NULL, staff TEXT NOT NULL, action TEXT NOT NULL, proposal INTEGER NOT NULL, digest TEXT, reason TEXT NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS report (
  id INTEGER PRIMARY KEY, source TEXT NOT NULL, version TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('wrong','newer','broken','other')), text TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open','closed')), made_at TEXT NOT NULL, closed_by TEXT, reason TEXT, closed_at TEXT) STRICT;
"""


def open_db(path: Path | None = None) -> sqlite3.Connection:
    path = path or data() / "service.db"
    path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(path, timeout=10, isolation_level=None, check_same_thread=False)
    db.row_factory = sqlite3.Row
    db.executescript("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;" + TABLES)
    return db


@contextmanager
def writing(db: sqlite3.Connection) -> Iterator[sqlite3.Connection]:
    """All of it or nothing, and one writer at a time."""
    db.execute("BEGIN IMMEDIATE")
    try:
        yield db
        db.execute("COMMIT")
    except BaseException:
        db.execute("ROLLBACK")
        raise


def stamp(at: datetime) -> str:
    return at.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def when(text: str) -> datetime:
    return datetime.fromisoformat(text)

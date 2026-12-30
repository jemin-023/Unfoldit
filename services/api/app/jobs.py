"""One table of work. A worker holds a job for a short time only, and one that comes back late can no longer finish it."""

import sqlite3
from dataclasses import dataclass
from datetime import datetime, timedelta
from urllib.parse import urlsplit

from .db import stamp, writing

VERSION = "1"
WAITS = (timedelta(minutes=5), timedelta(minutes=30), timedelta(hours=2), timedelta(hours=6))


@dataclass(frozen=True)
class Job:
    id: int
    source: str
    owner: str
    tries: int


def plan_due(db: sqlite3.Connection, now: datetime) -> int:
    """One job for each source whose time has come, however long this PC was off."""
    with writing(db):
        rows = db.execute("SELECT id, url, next_try FROM source s WHERE paused = 0 AND (next_try IS NULL OR next_try <= ?) AND NOT EXISTS (SELECT 1 FROM job j WHERE j.source = s.id AND j.state <> 'done')", (stamp(now),)).fetchall()
        for r in rows:
            db.execute("INSERT INTO job (source, slot, operation, worker_version, site) VALUES (?,?,'check',?,?) ON CONFLICT DO NOTHING", (r["id"], r["next_try"] or "first", VERSION, urlsplit(r["url"]).hostname))
    return len(rows)


def lease(db: sqlite3.Connection, worker: str, now: datetime, seconds: int = 900) -> Job | None:
    with writing(db):
        r = db.execute(
            """SELECT id, source, tries FROM job j WHERE (state = 'waiting' OR (state = 'leased' AND lease_end <= :now))
            AND NOT EXISTS (SELECT 1 FROM job o WHERE o.site = j.site AND o.id <> j.id AND o.state = 'leased' AND o.lease_end > :now) ORDER BY slot = 'first', slot, id LIMIT 1""",
            {"now": stamp(now)},
        ).fetchone()
        if not r:
            return None
        db.execute("UPDATE job SET state = 'leased', owner = ?, lease_end = ?, tries = tries + 1 WHERE id = ?", (worker, stamp(now + timedelta(seconds=seconds)), r["id"]))
    return Job(r["id"], r["source"], worker, r["tries"] + 1)


def finish(db: sqlite3.Connection, job: Job, result: str, now: datetime) -> bool:
    """Inside the transaction of the caller, so that a lost lease takes the whole result with it."""
    return db.execute("UPDATE job SET state = 'done', result = ? WHERE id = ? AND state = 'leased' AND owner = ? AND tries = ? AND lease_end > ?", (result, job.id, job.owner, job.tries, stamp(now))).rowcount == 1


def next_try(failures: int, retry_after: int | None, minutes: int) -> timedelta:
    normal = timedelta(minutes=minutes)
    wait = WAITS[failures - 1] if 0 < failures <= len(WAITS) else normal
    return max(min(wait, normal), timedelta(seconds=retry_after or 0))

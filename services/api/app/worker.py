"""Checks the sources whose time has come, and keeps the signed list fresh.

python -m app.worker once | check <source> | status
"""

import os
import sqlite3
import sys
import time
from collections.abc import Callable
from datetime import datetime

from . import hints, publisher
from .agent import notices
from .db import open_db, stamp, when, writing
from .fetch import fetch
from .jobs import finish, lease, plan_due
from .registry import load_registry, source_of
from .signing import Key, load_key
from .staff_main import revoked
from .watcher import check_source


def prepare(db: sqlite3.Connection) -> None:
    publisher.refuse_future()
    load_registry(db)
    publisher.seed(db)


def once(db: sqlite3.Connection, key: Key, revoked: tuple[str, ...] = (), ask: Callable = fetch, clock: Callable[[], datetime] = publisher.now, send: hints.Send | None = None, read: notices.Reader | None = None) -> list[str]:
    """Everything that is due, one after the other. Says for each source only what happened, never what was on the page."""
    said, me = [], f"pid-{os.getpid()}"
    plan_due(db, clock())
    while job := lease(db, me, clock()):
        r = check_source(db, source_of(db, job.source), ask, clock(), lambda code, job=job: finish(db, job, code, clock()))
        said.append(f"{job.source}: {r.code}, {r.changes} to review" if r.kept else f"{job.source}: taken over by another worker")
    with writing(db):
        publisher.sign_all(db, key, revoked)
    if read:
        try:
            said += read(db, clock())
        except Exception as e:  # noqa: BLE001  a help for the staff must not hold back the hints for the phones
            said.append(f"AI reading: {type(e).__name__}")
    if send and (n := hints.send_hints(db, send, clock())):
        said.append(f"push hints sent: {n}")
    return said


def status(db: sqlite3.Connection, now: datetime) -> list[str]:
    out = []
    for s in db.execute("SELECT * FROM source ORDER BY id"):
        open_ = db.execute("SELECT count(*), coalesce(sum(due_at <= ?), 0) FROM proposal WHERE source = ? AND state IN ('new','written','approved')", (stamp(now), s["id"])).fetchone()
        done = [when(r["ended_at"]) - when(r["made_at"]) for r in db.execute("SELECT made_at, ended_at FROM proposal WHERE source = ? AND state = 'published'", (s["id"],))]
        out.append(f"{s['id']}: {'paused' if s['paused'] else s['problem'] or 'ok'}, last good {s['last_success'] or 'never'}, next {s['next_try'] or 'now'}, waiting {open_[0]}, overdue {open_[1]}, found to released {str(max(done)) if done else 'none yet'}")
        for r in db.execute("SELECT made_at, ended_at, json_extract(release, '$.published') AS day FROM proposal WHERE source = ? AND state = 'published' ORDER BY ended_at DESC LIMIT 3", (s["id"],)):
            out.append(f"  published {r['day']}, found {r['made_at']}, released {r['ended_at']}")
    return out


def run(stop: Callable[[], bool], every: int = 20) -> None:
    """Beside the two web apps. One bad round never ends it."""
    key, db, send, read = load_key(), open_db(), hints.sender(), notices.from_settings()
    while not stop():
        try:
            for line in once(db, key, revoked(), send=send, read=read):
                print(line, flush=True)
        except Exception as e:  # noqa: BLE001  the job's lease runs out, so it is tried again
            print(f"worker: {type(e).__name__}", flush=True)
        for _ in range(every):
            if stop():
                break
            time.sleep(1)


def main() -> None:
    db = open_db()
    prepare(db)
    match sys.argv[1:]:
        case ["status"]:
            print("\n".join([*status(db, publisher.now()), hints.status(db)]))
        case ["once"]:
            print("\n".join(once(db, load_key(), revoked(), send=hints.sender(), read=notices.from_settings())) or "nothing is due")
        case ["check", name]:
            if not db.execute("UPDATE source SET next_try = NULL WHERE id = ? AND paused = 0", (name,)).rowcount:
                sys.exit("no such source")
            print("\n".join(once(db, load_key(), revoked(), read=notices.from_settings())))
        case _:
            sys.exit(__doc__)


if __name__ == "__main__":
    main()

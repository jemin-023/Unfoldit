"""Atomic budget accounting. This database holds identifiers, dates, integer counters and, for a day, public web results."""

import json
import sqlite3
import time
from contextlib import closing
from datetime import datetime, timedelta, timezone
from pathlib import Path

INDIA = timezone(timedelta(hours=5, minutes=30))
DAY = 86_400
# How often something may happen: for everybody on one day, for everybody in one month, for one phone on one day, and in one run.
WEB_LIMITS = {"search": {"day": 100, "month": 1_000, "phone": 10, "run": 4}, "page": {"day": 300, "month": 6_000, "phone": 30, "run": 6}}
INSTALLS = 50


def spend_keys(day, phone, network, run):
    """The run comes last: a total or a day that is used up is the more useful answer."""
    return ("total", f"day:{day}", f"day:{day}:net:{network}", f"day:{day}:{phone}", f"run:{run}")


def web_keys(day, phone, run, action):
    return (f"web:{action}:{day}", f"web:{action}:{day[:7]}", f"web:{action}:{day}:{phone}", f"web:{action}:run:{run}")


def today():
    return datetime.now(INDIA).date().isoformat()


class OpenPurse:
    """No ceiling and nothing written down, for a short time with known people. The credit on the Sarvam keys is then the only limit."""

    def reserve(self, phone, run, amount, network=""):
        return ()

    def settle(self, reservation, reserved, billed):
        pass

    def install(self, network):
        return True

    def web(self, phone, run, action):
        return True

    def recall(self, key):
        return None

    def remember(self, key, value):
        pass


class Purse:
    """Ceilings are paise. What is written down is thousandths of a paisa, because one call often costs less than one paisa."""

    def __init__(self, path: Path, *, total=30_000, daily=10_000, network=5_000, phone=1_500, run=200, web=None):
        self.path = path
        self.ceilings = tuple(1000 * paise for paise in (total, daily, network, phone, run))
        self.web_limits = web or WEB_LIMITS

    def _connection(self):
        db = sqlite3.connect(self.path, isolation_level=None, timeout=10)
        if not db.execute("SELECT 1 FROM sqlite_master WHERE name = 'counter'").fetchone():
            with db:
                db.execute("BEGIN IMMEDIATE")
                db.execute("CREATE TABLE IF NOT EXISTS counter (id TEXT PRIMARY KEY, used INTEGER NOT NULL)")
                db.execute("CREATE TABLE IF NOT EXISTS public_page (id TEXT PRIMARY KEY, body TEXT NOT NULL, ends INTEGER NOT NULL)")
                # What an earlier version of this file had booked still counts.
                if db.execute("SELECT 1 FROM sqlite_master WHERE name = 'agent_spend'").fetchone():
                    db.execute("INSERT OR IGNORE INTO counter SELECT id, used * 1000 FROM agent_spend WHERE id = 'total' OR id LIKE 'day:%'")
        return db

    def _take(self, keys, limits, amount):
        with closing(self._connection()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            for key, limit in zip(keys, limits, strict=True):
                row = db.execute("SELECT used FROM counter WHERE id = ?", (key,)).fetchone()
                if (row[0] if row else 0) + amount > limit:
                    db.rollback()
                    return False
            db.executemany("INSERT INTO counter VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET used = used + excluded.used", [(key, amount) for key in keys])
        return True

    def reserve(self, phone, run, amount, network=""):
        keys = spend_keys(today(), phone, network, run)
        return keys if self._take(keys, self.ceilings, amount) else None

    def settle(self, reservation, reserved, billed):
        with closing(self._connection()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            db.executemany("UPDATE counter SET used = max(0, used + ?) WHERE id = ?", [(billed - reserved, key) for key in reservation])

    def install(self, network):
        return self._take((f"install:{today()}:{network}",), (INSTALLS,), 1)

    def web(self, phone, run, action):
        limits = self.web_limits[action]
        return self._take(web_keys(today(), phone, run, action), tuple(limits[k] for k in ("day", "month", "phone", "run")), 1)

    def recall(self, key):
        """A public web result that somebody asked for within the last day, or None."""
        with closing(self._connection()) as db:
            row = db.execute("SELECT body FROM public_page WHERE id = ? AND ends > ?", (key, int(time.time()))).fetchone()
        return json.loads(row[0]) if row else None

    def remember(self, key, value):
        now = int(time.time())
        with closing(self._connection()) as db, db:
            db.execute("DELETE FROM public_page WHERE ends <= ?", (now,))
            db.execute("INSERT OR REPLACE INTO public_page VALUES (?, ?, ?)", (key, json.dumps(value, ensure_ascii=False), now + DAY))

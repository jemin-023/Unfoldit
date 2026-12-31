"""Atomic budget accounting. This database holds identifiers, dates and integer counters."""

import sqlite3
from contextlib import closing
from datetime import datetime, timedelta, timezone
from pathlib import Path

INDIA = timezone(timedelta(hours=5, minutes=30))


class Purse:
    def __init__(self, path: Path, *, total: int = 30_000, daily: int = 10_000, phone: int = 1_500, run: int = 200):
        self.path = path
        self.ceilings = total, daily, phone, run

    def _connection(self):
        db = sqlite3.connect(self.path, isolation_level=None, timeout=5)
        db.execute("CREATE TABLE IF NOT EXISTS agent_spend (id TEXT PRIMARY KEY, used INTEGER NOT NULL)")
        return db

    @staticmethod
    def day() -> str:
        return datetime.now(INDIA).date().isoformat()

    def reserve(self, phone: str, run: str, amount: int) -> tuple[str, ...] | None:
        day = self.day()
        ids = ("total", f"day:{day}", f"day:{day}:{phone}", f"run:{run}")
        with closing(self._connection()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            for key, ceiling in zip(ids, self.ceilings, strict=True):
                row = db.execute("SELECT used FROM agent_spend WHERE id = ?", (key,)).fetchone()
                if (row[0] if row else 0) + amount > ceiling:
                    db.rollback()
                    return None
            db.executemany(
                "INSERT INTO agent_spend VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET used = used + excluded.used",
                [(key, amount) for key in ids],
            )
        return ids

    def settle(self, reservation: tuple[str, ...], reserved: int, billed: int) -> None:
        with closing(self._connection()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            db.executemany("UPDATE agent_spend SET used = max(0, used + ?) WHERE id = ?",
                           [(billed - reserved, key) for key in reservation])

    def install(self, network: str) -> bool:
        return self._allow(((f"install:{self.day()}:{network}", 50),))

    def web(self, run: str, action: str) -> bool:
        limit = 3 if action == "search" else 5
        return self._allow(((f"web:{action}:{self.day()}", 100), (f"web:{action}:{run}", limit)))

    def _allow(self, limits: tuple[tuple[str, int], ...]) -> bool:
        with closing(self._connection()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            for key, ceiling in limits:
                row = db.execute("SELECT used FROM agent_spend WHERE id = ?", (key,)).fetchone()
                if row and row[0] >= ceiling:
                    return False
            db.executemany("INSERT INTO agent_spend VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET used = used + 1",
                           [(key,) for key, _ in limits])
        return True

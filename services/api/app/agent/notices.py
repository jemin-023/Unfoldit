"""One reading of a public notice for everybody. It helps the person who writes the update, and no phone ever causes one.

Only text that the server fetched itself is read, and only what changed in it. What the model says counts here if its characters stand on
the line it names. It is shown beside the difference. The person still types the value, and a second person still approves it.
"""

import json
import re
import sqlite3
import unicodedata
from collections.abc import Callable
from datetime import datetime, timedelta

from ..db import stamp, when
from .model import CONTRACT, DEFAULT_MODEL, ModelError, parse_reply, turn_request
from .prices import cost, price_of
from .purse import today
from .redis_purse import BudgetUnavailable

# A changed line with its neighbours. A whole page would cost many times more, and the rest of it is known already.
AROUND, LINES, LONGEST, BYTES = 2, 60, 600, 24_000
_DASHES = re.compile(r"[\u2010-\u2015\u2212\ufe58\ufe63\uff0d]")
TABLE = """CREATE TABLE IF NOT EXISTS reading (
  digest TEXT NOT NULL, contract TEXT NOT NULL, model TEXT NOT NULL, found TEXT NOT NULL, tokens_in INTEGER NOT NULL, tokens_out INTEGER NOT NULL, milli INTEGER NOT NULL, made_at TEXT NOT NULL,
  PRIMARY KEY (digest, contract, model)) STRICT"""
WAIT = "CREATE TABLE IF NOT EXISTS reading_wait (digest TEXT PRIMARY KEY, again TEXT NOT NULL, hours INTEGER NOT NULL) STRICT"


def _plain(text: str) -> str:
    return " ".join(_DASHES.sub("-", "".join(str(unicodedata.digit(c)) if c.isdigit() and unicodedata.digit(c, None) is not None else c for c in text)).split())


def stands(raw: str, line: str) -> bool:
    """The same rule as `quote` on the phone, for one line. Both are tested with packages/fixtures/agents/check-cases.json."""
    wanted, text = _plain(raw), _plain(line)
    at = text.find(wanted) if wanted else -1

    def word(c: str) -> bool:
        return c != "" and unicodedata.category(c)[0] in "LMN"

    while at != -1:
        end, before = at + len(wanted), text[max(0, at - 2):at]
        splits_word = word(before[-1:]) and word(wanted[0]) or word(text[end:end + 1]) and word(wanted[-1])
        splits_number = wanted[-1].isdigit() and re.match(r"[,.]\d", text[end:end + 2]) or wanted[0].isdigit() and re.fullmatch(r"\d[,.]", before)
        if not splits_word and not splits_number:
            return True
        at = text.find(wanted, at + 1)
    return False


def changed(before: list[str], after: list[str]) -> list[int]:
    """Numbers of the new lines and their neighbours. A file nobody has seen before is all new, and its beginning is read."""
    old = set(before)
    new = [i for i, line in enumerate(after) if line.strip() and line not in old]
    near = sorted({n for i in new for n in range(i - AROUND, i + AROUND + 1) if 0 <= n < len(after) and after[n].strip()})
    return near[:LINES]


def read_one(before: list[str], after: list[str], model, purse, prices: dict, name: str, digest: str) -> dict | None:
    """None if it should be tried again later. A bad answer counts as "nothing found", so that it is not paid for again and again."""
    rows = [{"page": 1, "block": "b1", "cells": [{"alias": f"p1.{i + 1}", "text": after[i][:LONGEST], "mark": ""}]} for i in changed(before, after)]
    # Not more than one call may cost under the ceiling for one run, also in Hindi, where a character is three bytes.
    while sum(len(row["cells"][0]["text"].encode()) for row in rows) > BYTES:
        rows.pop()
    if not rows:
        return {"found": [], "in": 0, "out": 0, "milli": 0}
    view = {"role": "reader", "rows": rows, "part": 1, "parts": 1, "repair": None}
    wire = turn_request(view, [], name)
    price = price_of(prices, name, today())
    reserved = cost(price, len(json.dumps(wire, ensure_ascii=False).encode()) + 1024, wire["max_tokens"])
    reservation = purse.reserve("notices", digest[:32], reserved, "notices")
    if reservation is None:
        return None
    try:
        reply = parse_reply(model.request("/chat/completions", wire), role="reader", view=view)
    except ModelError as failure:
        if failure.unpaid:
            purse.settle(reservation, reserved, 0)
        return None
    milli = reserved
    if reply.input_tokens is not None and reply.output_tokens is not None:
        milli = cost(price, reply.input_tokens, reply.output_tokens, reply.cached_tokens)
        try:
            purse.settle(reservation, reserved, milli)
        except (sqlite3.Error, BudgetUnavailable):
            pass  # the higher sum stays booked, and the reading was paid for
    lines = {row["cells"][0]["alias"]: row["cells"][0]["text"] for row in rows}
    record = reply.body.get("record") or {"fields": [], "tables": []}
    given = [(f["label"], f["raw"], f["at"]) for f in record["fields"]]
    given += [(table["columns"][n]["name"], cell["raw"], cell["at"]) for table in record["tables"] for row in table["rows"] for n, cell in enumerate(row["cells"]) if n < len(table["columns"])]
    found = [{"label": label[:120], "raw": raw[:200], "line": int(at[0].split(".")[1])} for label, raw, at in given if len(at) == 1 and at[0] in lines and stands(raw, lines[at[0]])]
    return {"found": found[:40], "in": reply.input_tokens or 0, "out": reply.output_tokens or 0, "milli": milli}


Reader = Callable[[sqlite3.Connection, datetime], list[str]]


def reader(model, purse, prices: dict, name: str = DEFAULT_MODEL) -> Reader:
    def read(db: sqlite3.Connection, now: datetime) -> list[str]:
        db.execute(TABLE)
        db.execute(WAIT)
        said = []
        # Made-up sources of the demo are never sent anywhere.
        waiting = db.execute("""SELECT p.source, n.text, n.text_digest AS digest, o.text AS before FROM proposal p JOIN source s ON s.id = p.source JOIN version n ON n.id = p.new LEFT JOIN version o ON o.id = p.old
          WHERE p.state = 'new' AND s.bundle = 'public-1' AND n.text IS NOT NULL AND NOT EXISTS (SELECT 1 FROM reading r WHERE r.digest = n.text_digest AND r.contract = ? AND r.model = ?) ORDER BY p.due_at""",
                             (CONTRACT["version"], name)).fetchall()
        for p in waiting:
            # The worker comes round every few seconds. A reading that failed may have been paid, so it waits an hour, then two, up to a day.
            # That is written down before the call, so neither an error nor a new start of the worker can lead to paying in a circle.
            wait = db.execute("SELECT again, hours FROM reading_wait WHERE digest = ?", (p["digest"],)).fetchone()
            if wait and now < when(wait["again"]):
                continue
            hours = wait["hours"] if wait else 1
            db.execute("INSERT OR REPLACE INTO reading_wait VALUES (?,?,?)", (p["digest"], stamp(now + timedelta(hours=hours)), min(24, 2 * hours)))
            try:
                got = read_one((p["before"] or "").splitlines(), p["text"].splitlines(), model, purse, prices, name, p["digest"])
            except Exception:  # noqa: BLE001  whatever the model sent, the round goes on
                got = None
            if got is None:
                said.append(f"{p['source']}: not read by AI, tried again later")
                continue
            db.execute("INSERT OR IGNORE INTO reading VALUES (?,?,?,?,?,?,?,?)", (p["digest"], CONTRACT["version"], name, json.dumps(got["found"], ensure_ascii=False), got["in"], got["out"], got["milli"], stamp(now)))
            said.append(f"{p['source']}: read once by AI, {got['in']} tokens in, {got['out']} out, {got['milli'] / 1000:.2f} paise")
        return said

    return read


def from_settings() -> Reader | None:
    """The same settings as the gateway. None if AI is not set up, and then the review page works as before."""
    from ..agent_main import agent_settings

    s = agent_settings()
    return None if s.missing else reader(s.model, s.purse, s.prices, s.reader_model)


def suggestions(db: sqlite3.Connection, version: int | None) -> list[dict]:
    if version is None or not db.execute("SELECT 1 FROM sqlite_master WHERE name = 'reading'").fetchone():
        return []
    r = db.execute("SELECT r.found FROM reading r JOIN version v ON v.text_digest = r.digest WHERE v.id = ? ORDER BY r.made_at DESC LIMIT 1", (version,)).fetchone()
    return json.loads(r["found"]) if r else []

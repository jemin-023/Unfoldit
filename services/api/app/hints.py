"""A push hint says only: look now. It names no source, no number and no paper, and it goes to one common topic, so nobody has to be known here.

The sender's key is ~/Android/unfoldit-keys/firebase-sender.json, or the file in UNFOLDIT_PUSH_KEY. Without it nothing is sent, and everything else works as before.
"""

import base64
import json
import os
import sqlite3
import time
import urllib.error
import urllib.parse
import urllib.request
from collections.abc import Callable
from datetime import datetime, timedelta
from pathlib import Path

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

from .db import stamp, writing

TOPICS = {"public-1": "updates", "test-1": "updates-test"}
"""The made-up demo has none. UnfoldIt Test listens to both topics."""
PAUSES = (1, 5, 30, 120)
TOKEN_URL = "https://oauth2.googleapis.com/token"
Send = Callable[[str], int]
"""Sends to one topic and gives the HTTP status, or 0 when there was no answer."""


def queue_hint(db: sqlite3.Connection, bundle: str, seq: int) -> None:
    """Inside the transaction that publishes. One hint is enough for everything that is new, so a waiting one is only moved on."""
    if bundle in TOPICS and not db.execute("UPDATE hint SET seq = ? WHERE bundle = ? AND state = 'waiting'", (seq, bundle)).rowcount:
        db.execute("INSERT INTO hint (bundle, seq) VALUES (?,?)", (bundle, seq))


def send_hints(db: sqlite3.Connection, send: Send, now: datetime) -> int:
    """Everything that is due. A site that is busy is asked again, five times in all. A refusal stops at once, because a second try would not help."""
    sent = 0
    for h in db.execute("SELECT id, bundle, seq, tries FROM hint WHERE state = 'waiting' AND (next_try IS NULL OR next_try <= ?) ORDER BY id", (stamp(now),)).fetchall():
        code, tries = send(TOPICS[h["bundle"]]), h["tries"] + 1
        again = code in (0, 401, 429) or code >= 500
        state = "sent" if 200 <= code < 300 else "waiting" if again and tries <= len(PAUSES) else "given-up"
        with writing(db):
            # Something may have been published while this was on its way. Then that hint stays.
            db.execute("UPDATE hint SET state = ?, tries = ?, code = ?, next_try = ? WHERE id = ? AND (seq = ? OR ? = 'waiting')", (state, tries, code, stamp(now + timedelta(minutes=PAUSES[tries - 1])) if state == "waiting" else None, h["id"], h["seq"], state))
        sent += state == "sent"
    return sent


def status(db: sqlite3.Connection) -> str:
    waiting = db.execute("SELECT count(*) FROM hint WHERE state = 'waiting'").fetchone()[0]
    last = db.execute("SELECT state, code FROM hint WHERE state <> 'waiting' ORDER BY id DESC LIMIT 1").fetchone()
    return f"push hints: {'on' if key_file().exists() else 'off, there is no sender key'}, waiting {waiting}, last {last['state'] + ' (' + str(last['code']) + ')' if last else 'none yet'}"


def message(topic: str) -> dict:
    return {"message": {"topic": topic, "data": {"v": "1"}, "android": {"priority": "NORMAL", "collapse_key": "updates", "ttl": "86400s"}}}


def key_file() -> Path:
    return Path(os.environ.get("UNFOLDIT_PUSH_KEY") or Path.home() / "Android" / "unfoldit-keys" / "firebase-sender.json")


def _ask(url: str, body: bytes, headers: dict[str, str]) -> tuple[int, bytes]:
    try:
        with urllib.request.urlopen(urllib.request.Request(url, body, headers), timeout=20) as r:
            return r.status, r.read(100_000)
    except urllib.error.HTTPError as e:
        return e.code, b""
    except OSError:
        return 0, b""


def _b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


class Google:
    """Holds the key and a short access. Neither is ever part of an error or a printed text."""

    def __init__(self, path: Path, ask: Callable[[str, bytes, dict[str, str]], tuple[int, bytes]] = _ask, clock: Callable[[], float] = time.time) -> None:
        if path.stat().st_mode & 0o077:
            raise PermissionError("the sender key can be read by others; chmod 600")
        try:
            k = json.loads(path.read_text(encoding="utf-8"))
            self._key = serialization.load_pem_private_key(k["private_key"].encode(), None)
            self._mail, self._project = k["client_email"], k["project_id"]
        except (ValueError, KeyError, TypeError, AttributeError):
            raise ValueError("the sender key file is not a service account key") from None
        self._ask, self._clock, self._access, self._until = ask, clock, "", 0.0

    def __repr__(self) -> str:
        return "Google()"

    def _get_access(self) -> int:
        now = int(self._clock())
        if self._access and now < self._until:
            return 200
        claims = {"iss": self._mail, "scope": "https://www.googleapis.com/auth/firebase.messaging", "aud": TOKEN_URL, "iat": now, "exp": now + 3600}
        text = f"{_b64(json.dumps({'alg': 'RS256', 'typ': 'JWT'}).encode())}.{_b64(json.dumps(claims).encode())}"
        signed = f"{text}.{_b64(self._key.sign(text.encode(), padding.PKCS1v15(), hashes.SHA256()))}"
        code, body = self._ask(TOKEN_URL, urllib.parse.urlencode({"grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer", "assertion": signed}).encode(), {"Content-Type": "application/x-www-form-urlencoded"})
        if code == 200:
            try:
                self._access, self._until = json.loads(body)["access_token"], now + 3000
            except (ValueError, KeyError, TypeError):
                return 0
        return code

    def __call__(self, topic: str) -> int:
        if (code := self._get_access()) != 200:
            return code
        code, _ = self._ask(f"https://fcm.googleapis.com/v1/projects/{urllib.parse.quote(self._project, safe='')}/messages:send", json.dumps(message(topic)).encode(), {"Content-Type": "application/json", "Authorization": f"Bearer {self._access}"})
        if code == 401:
            self._access = ""
        return code


def sender() -> Send | None:
    return Google(key_file()) if key_file().exists() else None

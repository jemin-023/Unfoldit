"""One careful client for Sarvam's text to speech, and the saved list that keeps the spending under its ceiling.

Only scripts/make-recordings.py uses it. No route of this server can cause a paid call. The key is never in an error or a printed line.
"""

import base64
import binascii
import json
import os
import re
import time
import urllib.error
import urllib.request
from collections.abc import Callable
from contextlib import suppress
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

ADDRESS = "https://api.sarvam.ai/text-to-speech"
MODELS = {"bulbul:v4-flash": 2, "bulbul:v3": 3}  # rupees for 1,000 characters, before GST (30 December 2026)
LANGUAGES = {"en": "en-IN", "hi": "hi-IN"}
MAX_CHARACTERS = 2500
CEILING = 50
UNIT = 100_000  # money is counted in whole parts of a rupee, so nothing is rounded away
RETRY = {429, 500, 502, 503}


@dataclass(frozen=True)
class Clip:
    text: str
    language: str
    speaker: str
    model: str = "bulbul:v4-flash"
    pace: float = 1.0
    temperature: float = 0.3
    rate: int = 24000

    def body(self) -> dict:
        """Everything by name. Sarvam's own defaults are another model and another format."""
        if not 1 <= len(self.text) <= MAX_CHARACTERS or self.model not in MODELS or not 0.5 <= self.pace <= 2 or not re.fullmatch(r"[a-z0-9_]+", self.speaker):
            raise Refused("not a valid clip")
        return {
            "text": self.text, "language_code": LANGUAGES[self.language], "speaker": self.speaker, "model": self.model, "pace": self.pace,
            "temperature": self.temperature, "speech_sample_rate": self.rate, "output_audio_codec": "mp3", "enable_preprocessing": False,
        }  # fmt: skip

    def cost(self) -> int:
        """With 18% GST, to be on the safe side."""
        return len(self.text) * MODELS[self.model] * 118


class Refused(Exception):
    """Certainly not made and not charged. Trying the same again does not help."""


class Busy(Exception):
    """A short failure that Sarvam documents. `charged`: count it anyway, because nobody can be sure."""

    def __init__(self, status: int, wait: float | None):
        super().__init__(f"Sarvam is busy or had a fault ({status})")
        self.wait, self.charged = wait, status != 429


class Unclear(Exception):
    """Nobody knows whether Sarvam made it. It is never repeated by itself."""


Transport = Callable[[dict, str], tuple[int, dict[str, str], bytes]]


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):  # the key must not follow to another address
        return None


def over_the_network(body: dict, key: str) -> tuple[int, dict[str, str], bytes]:
    request = urllib.request.Request(ADDRESS, json.dumps(body).encode(), {"Content-Type": "application/json", "api-subscription-key": key}, method="POST")
    try:
        with urllib.request.build_opener(_NoRedirect).open(request, timeout=60) as r:
            return r.status, dict(r.headers), r.read(20_000_001)
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read(100_000)
    except urllib.error.URLError as e:
        # These happen before anything was sent.
        if isinstance(e.reason, (ConnectionRefusedError,)) or type(e.reason).__name__ == "gaierror":
            raise Refused("no connection to Sarvam") from None
        raise Unclear("the connection broke") from None
    except (OSError, ValueError):
        raise Unclear("the connection broke") from None


class Sarvam:
    def __init__(self, key: str, transport: Transport = over_the_network):
        self._key, self._transport = key, transport

    def speak(self, clip: Clip) -> bytes:
        """One attempt."""
        status, headers, answer = self._transport(clip.body(), self._key)
        if status == 200:
            return self._sound(answer)
        code = ""
        with suppress(ValueError, AttributeError, TypeError):
            code = re.sub(r"[^A-Za-z_]", "", str(json.loads(answer)["error"]["code"]))[:60]
        reasons = {402: "Sarvam says the credits are used up", 403: "Sarvam did not accept the key, or it lacks the permission", 401: "Sarvam did not accept the key"}
        if code == "seat_budget_exhausted_error":
            raise Refused("the budget of this Sarvam seat is used up")
        if status in RETRY:
            raise Busy(status, _wait(headers))
        if 300 <= status < 500:
            raise Refused(f"{reasons.get(status, f'Sarvam refused the request ({status})')} {code}".strip())
        raise Unclear(f"Sarvam answered {status}")

    @staticmethod
    def _sound(answer: bytes) -> bytes:
        try:
            (audio,) = json.loads(answer)["audios"]
            sound = base64.b64decode(audio, validate=True)
        except (ValueError, KeyError, TypeError, binascii.Error):
            raise Unclear("the answer was not one sound") from None
        if len(sound) < 500 or not (sound.startswith(b"ID3") or (sound[0] == 0xFF and sound[1] & 0xE0 == 0xE0)):
            raise Unclear("the answer was not an MP3")
        return sound


def _wait(headers: dict[str, str]) -> float | None:
    value = next((v for k, v in headers.items() if k.lower() == "retry-after"), "")
    return float(value) if re.fullmatch(r"\d{1,6}", value.strip()) else None


class OverBudget(Exception):
    pass


class Ledger:
    """Every attempt is written down before it is made. Whoever holds the list has it alone, from the first count to the last call."""

    def __init__(self, path: Path, ceiling: int = CEILING, recordings_exist: bool = False):
        self.path, self.ceiling, self._recordings_exist, self._lock = path, ceiling * UNIT, recordings_exist, None

    def __enter__(self) -> "Ledger":
        if self._recordings_exist and not self.path.exists():
            raise OverBudget("There are recordings but no spending list. Without it nothing more is bought.")
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = open(self.path.with_suffix(".lock"), "a+b")  # noqa: SIM115
        try:
            if os.name == "nt":
                import msvcrt

                self._lock.seek(0)
                msvcrt.locking(self._lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl

                fcntl.flock(self._lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            self._lock.close()
            raise OverBudget("Another run is using the spending list.") from None
        return self

    def __exit__(self, *_) -> None:
        self._lock.close()

    def rows(self) -> list[dict]:
        # A damaged line stops everything. A guess about money is worse than a stop.
        return [json.loads(x) for x in self.path.read_text(encoding="utf-8").splitlines()] if self.path.exists() else []

    def spent(self) -> int:
        rows = self.rows()
        free = {r["op"] for r in rows if r["state"] == "not-charged"}
        return sum(r["cost"] for r in rows if r["state"] == "reserved" and r["op"] not in free)

    def unclear(self) -> set[str]:
        """Entries with an attempt that may have been charged and gave nothing. An attempt that never ended is one of them."""
        rows = self.rows()
        last = {r["op"]: r for r in rows}
        return {r["entry"] for r in rows if r["state"] == "reserved" and last[r["op"]]["state"] in ("reserved", "unclear")} - {r["entry"] for r in rows if r["state"] == "made"}

    def _write(self, row: dict) -> None:
        with open(self.path, "a", encoding="utf-8", newline="\n") as f:
            f.write(json.dumps(row) + "\n")
            f.flush()
            os.fsync(f.fileno())

    def reserve(self, entry: str, clip: Clip) -> str:
        if self.spent() + clip.cost() > self.ceiling:
            raise OverBudget(f"This would go over ₹{self.ceiling // UNIT}. Nothing was sent.")
        op = uuid4().hex
        self._write({"op": op, "state": "reserved", "entry": entry, "at": datetime.now(UTC).isoformat(timespec="seconds"), "model": clip.model, "characters": len(clip.text), "cost": clip.cost()})
        return op

    def close(self, op: str, entry: str, state: str) -> None:
        self._write({"op": op, "state": state, "entry": entry, "at": datetime.now(UTC).isoformat(timespec="seconds")})


def buy(sarvam: Sarvam, ledger: Ledger, entry: str, clip: Clip, attempts: int = 3, sleep: Callable[[float], None] = time.sleep) -> bytes:
    clip.body()
    for turn in range(1, attempts + 1):
        op = ledger.reserve(entry, clip)
        try:
            sound = sarvam.speak(clip)
        except Refused:
            ledger.close(op, entry, "not-charged")
            raise
        except Busy as e:
            ledger.close(op, entry, "failed" if e.charged else "not-charged")
            wait = e.wait if e.wait is not None else 2.0**turn
            if turn == attempts or wait > 120:
                raise
            sleep(wait)
            continue
        except BaseException:
            ledger.close(op, entry, "unclear")
            raise
        ledger.close(op, entry, "made")
        return sound
    raise AssertionError

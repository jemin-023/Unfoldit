"""Eyes, ears and voice: one page picture to lines, one spoken question to words, one answer to sound. Nothing is kept here.

Sarvam's own service keeps an uploaded page picture for up to 45 days (doc-ai/resources/data-retention, read on 31 December 2026).
The phone says so before it asks for the yes.
"""

import base64
import binascii
import gzip
import html
import json
import math
import re
import secrets
import time
from http.client import HTTPException
from urllib.error import HTTPError, URLError
from urllib.request import Request, build_opener

from .model import ModelError, NoRedirect

ORIGIN = "https://api.sarvam.ai"
GST = 1.18
LANGUAGES = {"en": "en-IN", "hi": "hi-IN"}
VOICES = {"en": "aparna_en_edtech", "hi": "kavya_hi_conversational"}
MAX_PICTURE, MAX_SOUND, MAX_SPOKEN = 3_000_000, 960_044, 900
ENDED = {"completed", "partially_completed", "failed", "rejected"}
RATE = 16_000  # one channel, two bytes each

# Rupees before GST on 31 December 2026: ₹0.50 a page, ₹0.49 a minute, ₹2 for 1,000 characters. In thousandths of a paisa, rounded up.
PAGE = math.ceil(0.50 * 100_000 * GST)


def sound_cost(seconds):
    return math.ceil(seconds * 0.49 / 60 * 100_000 * GST)


def speech_cost(characters):
    return math.ceil(characters * 2 / 1000 * 100_000 * GST)


def decoded(value, limit):
    """Bytes of a base64 text, or None if it is something else or too long."""
    if type(value) is not str or not value or len(value) > limit * 4 // 3 + 4:
        return None
    try:
        return base64.b64decode(value, validate=True)
    except (binascii.Error, ValueError):
        return None


def seconds_of(sound):
    """Only the one form that the app records: WAV, 16,000 a second, one channel, 16 bits."""
    if len(sound) < 44 or len(sound) > MAX_SOUND or sound[:4] != b"RIFF" or sound[8:16] != b"WAVEfmt " or sound[36:40] != b"data":
        return None
    kind, channels, rate, bits = (int.from_bytes(sound[a:b], "little") for a, b in ((20, 22), (22, 24), (24, 28), (34, 36)))
    return (len(sound) - 44) / 2 / RATE if (kind, channels, rate, bits) == (1, 1, RATE, 16) else None


def _rows(text):
    """A table comes as HTML or with bars. One row is one line, and the cells keep their order."""
    if "<tr" in text:
        rows = re.findall(r"<tr.*?>(.*?)</tr>", text, re.S)
        text = "\n".join("   ".join(re.sub(r"<[^>]+>", " ", cell).strip() for cell in re.findall(r"<t[dh].*?>(.*?)</t[dh]>", row, re.S)) for row in rows)
    for line in html.unescape(re.sub(r"<br\s*/?>", "\n", text)).split("\n"):
        line = re.sub(r"<[^>]+>", " ", line)
        if re.fullmatch(r"[\s|:\-]*", line):
            continue
        yield " ".join(re.sub(r"^#+\s+|\*\*", "", line.strip().strip("|").replace("|", "   ")).split())


def lines_of(results):
    """Lines with their place, 0 to 1. A block of several lines is shared out evenly over its box."""
    lines = []
    for page in results.get("pages") or results["documents"][0]["pages"]:
        for block in sorted(page["blocks"], key=lambda b: b.get("reading_order") or 0):
            x1, y1, x2, y2 = (min(max(float(v), 0.0), 1.0) for v in block["bbox_norm"])
            rows = [row for row in _rows(str(block.get("text") or "")) if row]
            high = max(y2 - y1, 0.001) / max(len(rows), 1)
            lines += [{"text": row[:2000], "box": [round(x1, 4), round(y1 + i * high, 4), round(max(x2 - x1, 0.001), 4), round(high, 4)]} for i, row in enumerate(rows)]
    return lines[:400]


class SarvamSenses:
    def __init__(self, key, *, spare=None, opener=None, wait=time.sleep, clock=time.monotonic):
        self._key, self._spare = key, spare
        self._opener = opener or build_opener(NoRedirect())
        self._wait, self._clock = wait, clock

    def _ask(self, method, path, body=None, kind="application/json"):
        request = Request(ORIGIN + path, body, {"api-subscription-key": self._key, "Content-Type": kind}, method=method)
        try:
            with self._opener.open(request, timeout=45) as response:
                raw = response.read(8_000_000)
            document = json.loads(gzip.decompress(raw) if raw[:2] == b"\x1f\x8b" else raw)
        except HTTPError as error:
            if error.code == 402 and self._spare and method == "POST":
                print("Sarvam: the reading key has no credit left. The other key takes over.", flush=True)
                self._key, self._spare = self._spare, None
                return self._ask(method, path, body, kind)
            if error.code in (401, 402, 403):
                print(f"Sarvam refused {path.split('/')[1]} with {error.code}", flush=True)
                raise ModelError("off", unpaid=True) from None
            raise ModelError("busy" if error.code in (429, 503) else "unclear", unpaid=error.code in (400, 404, 413, 422, 429)) from None
        except (URLError, OSError, HTTPException, ValueError) as error:
            raise ModelError("unclear", unpaid=isinstance(getattr(error, "reason", None), ConnectionRefusedError)) from None
        if type(document) is not dict:
            raise ModelError("unclear")
        return document

    def _form(self, path, fields, name, kind, content):
        edge = secrets.token_hex(16)
        parts = [f'--{edge}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()]
        parts += [f'--{edge}\r\nContent-Disposition: form-data; name="file"; filename="{name}"\r\nContent-Type: {kind}\r\n\r\n'.encode(), content, f"\r\n--{edge}--\r\n".encode()]
        return self._ask("POST", path, b"".join(parts), "multipart/form-data; boundary=" + edge)

    def look(self, picture, language):
        job = self._form("/doc-ai/v1/job/parse", {"language": LANGUAGES[language], "output_format": "json", "content_type": "printed", "model": "sarvam-vision-v1"},
                         "page.jpg", "image/jpeg", picture).get("job_id")
        if type(job) is not str or not re.fullmatch(r"[0-9a-fA-F-]{8,64}", job):
            raise ModelError("unclear")
        end = self._clock() + 45
        while True:
            state = self._ask("GET", f"/doc-ai/v1/job/{job}/status").get("status")
            if state in ENDED:
                break
            if self._clock() > end:
                raise ModelError("unclear")
            self._wait(0.7)
        if state in ("failed", "rejected"):
            raise ModelError("unclear")
        try:
            return lines_of(self._ask("GET", f"/doc-ai/v1/job/{job}/results"))
        except (AttributeError, IndexError, KeyError, TypeError, ValueError):
            raise ModelError("unclear") from None

    def hear(self, sound, language):
        text = self._form("/speech-to-text", {"model": "saaras:v4", "mode": "transcribe", "language_code": LANGUAGES[language]}, "question.wav", "audio/wav", sound).get("transcript")
        if type(text) is not str:
            raise ModelError("unclear")
        return " ".join(text.split())[:300]

    def speak(self, text, language):
        audios = self._ask("POST", "/text-to-speech", json.dumps({
            "text": text, "language_code": LANGUAGES[language], "speaker": VOICES[language], "model": "bulbul:v4-flash", "temperature": 0.3,
            "speech_sample_rate": 24000, "output_audio_codec": "mp3", "enable_preprocessing": True}, ensure_ascii=False).encode()).get("audios")
        if type(audios) is not list or not audios or type(audios[0]) is not str:
            raise ModelError("unclear")
        return audios[0]

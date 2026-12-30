"""What anybody may see about one version of a public source: a page for a printed label, a copy to keep, and a way to say that something is wrong.

Nothing here knows a user. A report opens a review. It can never write, approve or publish anything.
The same status is worked out on the phone in packages/core/src/status-link.ts. Both are held to packages/fixtures/records/status-cases.json.
"""

import base64
import hashlib
import json
import os
import re
import sqlite3
from datetime import datetime, timedelta
from html import escape
from urllib.parse import parse_qsl, urlsplit

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import HTMLResponse

from . import publisher
from .db import stamp, when, writing
from .manifest import directory
from .publisher import Db

BUNDLE = "public-1"
"""Made-up sources are in other lists, and have no public record."""
LETTERS = "abcdefghijklmnopqrstuvwxyz234567"
COPY_VALID = timedelta(days=7)
OPEN_EACH, OPEN_ALL, LONGEST, BODY = 20, 200, 500, 8192
router = APIRouter()


def record_id(source: str, version: str) -> str:
    n = int(hashlib.sha256(f"unfoldit-status|1|{source}|{version}".encode()).hexdigest()[:25], 16)
    return "".join(LETTERS[(n >> (5 * i)) & 31] for i in range(19, -1, -1))


def _check(source: dict, expires: str, now: str) -> str:
    good, bad = source["lastSuccess"], source["lastFailure"]
    if when(expires) <= when(now):
        return "stale"
    if source["state"] == "paused":
        return "paused"
    if source["state"] == "failing" or not good or (bad and when(bad) > when(good)):
        return "unable"
    return "overdue" if source["state"] == "overdue" else "checked"


def public_status(source: dict, version: str, events: list[dict], expires: str, now: str, complete: bool) -> dict:
    """`events`: every update of this source that is out, oldest first, each with type, revision, published and scope."""
    at = max((n for n, e in enumerate(events) if e["revision"] == version), default=-1)
    later = events[at + 1 :]
    gone = [e for e in ([events[at]] if at >= 0 else []) + later if e["type"] == "withdrawal"]
    changed, newer = [e for e in later if e["type"] in ("correction", "date-change")], [e for e in later if e["type"] == "new-edition"]
    standing, why = ("unknown-version", []) if version and at < 0 else ("withdrawn", gone) if gone else ("changed", changed) if changed else ("newer-edition", newer) if newer else ("no-change-known", [])
    return {"standing": standing, "check": _check(source, expires, now), "version": version, "affected": list(dict.fromkeys(e["scope"] for e in why)), "changedOn": why[-1]["published"] if why else None,
            "lastSuccess": source["lastSuccess"], "validUntil": expires, "complete": complete}


def _events(db: sqlite3.Connection) -> list[dict]:
    days = {r["release_id"]: json.loads(r["release"])["published"] for r in db.execute("SELECT release_id, release FROM event WHERE bundle = ?", (BUNDLE,))}
    return [{**e, "published": days[e["release"]]} for e in publisher.out(db, BUNDLE) if not e["simulated"]] if BUNDLE in publisher.BUNDLES else []


def look(db: sqlite3.Connection, source: dict, version: str, now: datetime) -> dict:
    own = [e for e in _events(db) if e["source"] == source["id"]]
    return {"record": record_id(source["id"], version), "source": source["title"], "publisher": source["publisher"], "address": source["url"], "madeBy": "UnfoldIt",
            **public_status(source, version, own, stamp(now + COPY_VALID), stamp(now), publisher.oldest(BUNDLE) == 1)}


def find(db: sqlite3.Connection, record: str) -> tuple[dict, str] | None:
    """Every version that was ever out, and the source as it was first seen."""
    if not re.fullmatch(r"[a-z2-7]{20}", record):
        return None
    events = _events(db)
    for s in directory(db, BUNDLE, publisher.now()):
        for version in ["", *dict.fromkeys(e["revision"] for e in events if e["source"] == s["id"])]:
            if record_id(s["id"], version) == record:
                return s, version
    return None


@router.get("/v1/status/{record}")
def as_json(record: str, db: sqlite3.Connection = Db) -> dict:
    found = find(db, record)
    if not found:
        raise HTTPException(404)
    return look(db, *found, publisher.now())


# The page

MONTHS = {"en": "January February March April May June July August September October November December".split(), "hi": "जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर".split()}
WORDS = {
    "en": {
        "title": "Public status", "standing.no-change-known": "No later change is known", "standing.changed": "Changed after this version", "standing.newer-edition": "A newer edition is out. This one stays true for its own time.", "standing.withdrawn": "Withdrawn by its publisher",
        "check.checked": "The source was checked", "check.unable": "The source could not be checked", "check.overdue": "Something changed at the source. A person has not finished looking at it", "check.paused": "Checks of this source are paused", "check.stale": "The list is out of date",
        "version": "Version on the label", "first": "as UnfoldIt first saw it", "affected": "What changed", "all": "all of it", "on": "Published on", "last": "Last checked", "never": "never", "source": "Original page", "until": "Valid until",
        "incomplete": "A part of the history is missing here, so a change may not be shown.", "by": "This label is made by UnfoldIt. {publisher} has not confirmed it.", "limits": "It says nothing about any person or any answer. Read the original page before you act on it.",
        "copy": "Keep a copy for 7 days", "other": "हिन्दी", "expired": "This copy has run out. Do not rely on it. Open the address again.", "again": "Open again", "number": "Record number",
        "report": "Say that something is wrong", "report.text": "A person looks at every report. Nothing changes here by itself. Do not write names, numbers or anything private.", "what": "What is it?", "what.wrong": "Something here is wrong", "what.newer": "There is something newer", "what.broken": "The original page does not open", "what.other": "Something else",
        "words": "In a few words", "look": "Look at it before sending", "preview": "Nothing was sent yet. This is all that would be sent:", "removed": "Addresses and long numbers were removed. Check that no name is left.", "send": "Send this", "back": "Go back", "thanks": "Thank you. A person will look at it. Nothing has changed here because of it.",
        "full": "Many reports about this are waiting already. Please try again another day.", "unknown": "This number is not known here", "unknown.text": "The label may be damaged, or it was not made by UnfoldIt.", "cannot": "A label cannot do this. Nothing was done.", "refused": "This report could not be taken. Nothing was sent.",
    },
    "hi": {
        "title": "सार्वजनिक स्थिति", "standing.no-change-known": "बाद के किसी बदलाव का पता नहीं है", "standing.changed": "इस संस्करण के बाद बदलाव हुआ", "standing.newer-edition": "नया संस्करण आ गया है। यह वाला अपने समय के लिए सही रहता है।", "standing.withdrawn": "प्रकाशक ने इसे वापस ले लिया",
        "check.checked": "स्रोत की जाँच हुई", "check.unable": "स्रोत की जाँच नहीं हो पाई", "check.overdue": "स्रोत पर कुछ बदला है। किसी व्यक्ति ने इसकी जाँच अभी पूरी नहीं की है", "check.paused": "इस स्रोत की जाँच अभी रुकी है", "check.stale": "सूची पुरानी है",
        "version": "लेबल पर संस्करण", "first": "जैसा UnfoldIt ने पहली बार देखा", "affected": "क्या बदला", "all": "सब कुछ", "on": "प्रकाशित", "last": "पिछली जाँच", "never": "कभी नहीं", "source": "मूल पन्ना", "until": "मान्य",
        "incomplete": "यहाँ इतिहास का एक हिस्सा नहीं है, इसलिए हो सकता है कि कोई बदलाव न दिखे।", "by": "यह लेबल UnfoldIt ने बनाया है। {publisher} ने इसकी पुष्टि नहीं की है।", "limits": "यह किसी व्यक्ति या किसी जवाब के बारे में कुछ नहीं बताता। कुछ करने से पहले मूल पन्ना पढ़ें।",
        "copy": "7 दिन के लिए एक कॉपी रखें", "other": "English", "expired": "इस कॉपी का समय खत्म हो गया है। इस पर भरोसा न करें। पता फिर से खोलें।", "again": "फिर से खोलें", "number": "रिकॉर्ड नंबर",
        "report": "बताएँ कि कुछ गलत है", "report.text": "हर रिपोर्ट को एक व्यक्ति देखता है। यहाँ अपने आप कुछ नहीं बदलता। नाम, नंबर या कोई निजी बात न लिखें।", "what": "क्या बात है?", "what.wrong": "यहाँ कुछ गलत है", "what.newer": "इससे नया कुछ है", "what.broken": "मूल पन्ना नहीं खुलता", "what.other": "कुछ और",
        "words": "कुछ शब्दों में", "look": "भेजने से पहले देखें", "preview": "अभी कुछ नहीं भेजा गया। बस इतना भेजा जाएगा:", "removed": "पते और लंबे नंबर हटा दिए गए। देख लें कि कोई नाम न रह गया हो।", "send": "यह भेजें", "back": "वापस जाएँ", "thanks": "धन्यवाद। एक व्यक्ति इसे देखेगा। इसकी वजह से यहाँ कुछ नहीं बदला है।",
        "full": "इसके बारे में पहले से कई रिपोर्ट इंतज़ार में हैं। कृपया किसी और दिन कोशिश करें।", "unknown": "यह नंबर यहाँ पता नहीं है", "unknown.text": "हो सकता है कि लेबल खराब हो, या इसे UnfoldIt ने न बनाया हो।", "cannot": "लेबल यह नहीं कर सकता। कुछ नहीं किया गया।", "refused": "यह रिपोर्ट नहीं ली जा सकी। कुछ नहीं भेजा गया।",
    },
}
KINDS = ("wrong", "newer", "broken", "other")
STYLE = """:root{color-scheme:light}*{box-sizing:border-box}body{font:18px/1.6 system-ui,sans-serif;color:#122f45;background:#eff4f7;margin:0 auto;max-width:40rem;padding:1.25rem}main,form{background:#fff;border-radius:14px;padding:1.25rem;margin:0 0 1rem}
h1{font-size:1.5rem;line-height:1.35;margin:.2rem 0}h2{font-size:1.2rem;margin:0 0 .5rem}.state{font-size:1.25rem;font-weight:700;border-left:5px solid #036b58;padding:.4rem .8rem;background:#e4f2ed}.warn{border-color:#8f4a0e;background:#ffefd8;color:#6e3608}
dt{color:#4f6675;margin-top:.7rem}dd{margin:0;overflow-wrap:anywhere}a{color:#036b58}label{display:block;margin:.7rem 0}select,textarea{display:block;width:100%;font:inherit;padding:.6rem;border:1.5px solid #6b8494;border-radius:8px;background:#fff;color:inherit}textarea{min-height:7rem}
button{font:inherit;font-weight:700;min-height:48px;padding:.6rem 1.1rem;border:0;border-radius:10px;background:#036b58;color:#fff}blockquote{margin:.8rem 0;padding:.4rem .8rem;border-left:4px solid #036b58;white-space:pre-wrap;overflow-wrap:anywhere}:focus-visible{outline:3px solid #e59b1c;outline-offset:2px}.links a{display:inline-block;min-height:48px;padding:.6rem 1rem .6rem 0}"""
SCRIPT = "var b=document.body,s=document.getElementById('state');if(Date.now()>Number(b.dataset.until)){s.textContent=b.dataset.expired;s.className='state warn'}"


def _hash(text: str) -> str:
    return f"'sha256-{base64.b64encode(hashlib.sha256(text.encode()).digest()).decode()}'"


HEADERS = {"Content-Security-Policy": f"default-src 'none'; style-src {_hash(STYLE)}; form-action 'self'; base-uri 'none'; frame-ancestors 'none'", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin", "Cache-Control": "no-cache"}


def _day(lang: str, iso: str) -> str:
    y, m, d = iso[:10].split("-")
    return f"{int(d)} {MONTHS[lang][int(m) - 1]} {y}"


def _moment(lang: str, iso: str) -> str:
    return f"{_day(lang, iso)}, {iso[11:16]} UTC"


def _html(lang: str, body: str, *, code: int = 200, head: str = "", attributes: str = "", headers: dict | None = None) -> HTMLResponse:
    text = f'<!doctype html>\n<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">{head}<title>{WORDS[lang]["title"]} · UnfoldIt</title><style>{STYLE}</style></head><body{attributes}>{body}</body></html>'
    return HTMLResponse(text, code, headers=headers or HEADERS)


def _say(lang: str, key: str, code: int, more: str = "") -> HTMLResponse:
    return _html(lang, f'<main><h1>{WORDS[lang][key]}</h1>{f"<p>{WORDS[lang][more]}</p>" if more else ""}</main>', code=code)


def _facts(lang: str, s: dict) -> str:
    w, good = WORDS[lang], s["standing"] == "no-change-known" and s["check"] == "checked"
    rows = [(w["version"], escape(s["version"]) or w["first"])]
    if s["changedOn"]:
        rows += [(w["affected"], ", ".join(w["all"] if a == "all" else escape(a.replace("-", " ")) for a in s["affected"])), (w["on"], _day(lang, s["changedOn"]))]
    rows += [(w["last"], _moment(lang, s["lastSuccess"]) if s["lastSuccess"] else w["never"]), (w["source"], f'<a href="{escape(s["address"])}" rel="noreferrer noopener">{escape(s["address"])}</a>'), (w["number"], s["record"])]
    lines = "".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in rows)
    return (f'<p>{escape(s["publisher"])}</p><h1>{escape(s["source"])}</h1><p id="state" class="state{"" if good else " warn"}">{"✓" if good else "!"} {w["standing." + s["standing"]]}</p>'
            f'<p>{w["check." + s["check"]]}.</p>{"" if s["complete"] else "<p>" + w["incomplete"] + "</p>"}<dl>{lines}</dl><p>{w["by"].format(publisher=escape(s["publisher"]))} {w["limits"]}</p>')


_TRAIL = re.compile(r"utm_[a-z]+|fbclid|gclid|igsh|igshid|mibextid|si")


def _language(request: Request) -> str | None:
    """Only a language can be asked for. Every other word in the address is refused, so a label can never be made to do something. What other apps hang on to a shared link is ignored."""
    asked = [(k, v) for k, v in request.query_params.multi_items() if not _TRAIL.fullmatch(k)]
    return "en" if not asked else asked[0][1] if len(asked) == 1 and asked[0][0] == "lang" and asked[0][1] in WORDS else None


@router.get("/s/{record}")
def page(record: str, request: Request, db: sqlite3.Connection = Db) -> HTMLResponse:
    lang, found = _language(request), find(db, record)
    if lang is None:
        return _say("en", "cannot", 400)
    if not found:
        return _say(lang, "unknown", 404, "unknown.text")
    w, other = WORDS[lang], "hi" if lang == "en" else "en"
    choices = "".join(f'<option value="{k}">{w["what." + k]}</option>' for k in KINDS)
    form = (f'<form method="post" action="/s/{record}/report"><h2>{w["report"]}</h2><p>{w["report.text"]}</p><input type="hidden" name="lang" value="{lang}"><label>{w["what"]}<select name="what">{choices}</select></label>'
            f'<label>{w["words"]}<textarea name="text" maxlength="{LONGEST}" required></textarea></label><button>{w["look"]}</button></form>')
    links = f'<p class="links"><a href="/s/{record}/copy?lang={lang}">{w["copy"]}</a> <a href="/s/{record}?lang={other}" lang="{other}">{w["other"]}</a></p>'
    return _html(lang, f"<main>{_facts(lang, look(db, *found, publisher.now()))}{links}</main>{form}")


def public_host() -> str | None:
    host = os.environ.get("UNFOLDIT_STATUS_HOST", "")
    return host if re.fullmatch(r"https://(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}", host) else None


@router.get("/s/{record}/copy")
def copy(record: str, request: Request, db: sqlite3.Connection = Db) -> HTMLResponse:
    """A file that needs no network. It says until when it holds, in words, and marks itself when that is over."""
    lang, found = _language(request), find(db, record)
    if lang is None:
        return _say("en", "cannot", 400)
    if not found:
        return _say(lang, "unknown", 404, "unknown.text")
    w, s, host = WORDS[lang], look(db, *found, publisher.now()), public_host()
    again = f'<p><a href="{host}/s/{record}">{w["again"]}: {host}/s/{record}</a></p>' if host else ""
    body = f'<main>{_facts(lang, s)}<p><strong>{w["until"]}: {_moment(lang, s["validUntil"])}</strong></p>{again}</main><script>{SCRIPT}</script>'
    policy = f'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src {_hash(STYLE)}; script-src {_hash(SCRIPT)}">'
    return _html(lang, body, head=policy, attributes=f' data-until="{int(when(s["validUntil"]).timestamp() * 1000)}" data-expired="{escape(w["expired"])}"', headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", "Content-Disposition": f'attachment; filename="unfoldit-status-{record}.html"'})


# Reports

_ADDRESS = re.compile(r"(?:https?://|www\.)[^\s<>\"']+", re.I)
_MAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
_DIGITS = re.compile(r"\+?\d(?:[\s().-]{0,2}\d){6,}")
_CODE = re.compile(r"\b(?=[A-Za-z0-9/-]*\d)(?=[A-Za-z0-9/-]*[A-Za-z])[A-Za-z0-9]{2,}(?:[/-]?[A-Za-z0-9]+)*\b")
_DATE = re.compile(r"\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[./-]\d{1,2}[./-]\d{4}")


def strip(text: str) -> str:
    """Takes out what can point to a person: mail addresses, long numbers, codes of letters and digits, and everything behind the ? of an address. A name cannot be found this way, so the sender is asked to look."""
    def plain(t: str) -> str:
        t = _DIGITS.sub(lambda m: m[0] if _DATE.fullmatch(m[0]) else "[removed]", _MAIL.sub("[removed]", t))
        return _CODE.sub(lambda m: "[removed]" if len(m[0]) >= 8 else m[0], t)

    out, at = [], 0
    for m in _ADDRESS.finditer(text):
        out += [plain(text[at : m.start()]), re.sub(r"[?#].*", "", m[0])]
        at = m.end()
    return re.sub(r"[^\S\n]+", " ", "".join([*out, plain(text[at:])])).strip()


async def _fields(request: Request) -> dict[str, str]:
    if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/x-www-form-urlencoded":
        raise HTTPException(415)
    body = b""
    async for part in request.stream():
        body += part
        if len(body) > BODY:
            raise HTTPException(413)
    try:
        pairs = parse_qsl(body.decode(), keep_blank_values=True, strict_parsing=True, max_num_fields=6)
    except ValueError:
        raise HTTPException(422) from None
    b = {"step": "look", "lang": "en", **dict(pairs)}
    text = b.get("text", "").replace("\r\n", "\n").strip()
    if len({k for k, _ in pairs}) != len(pairs) or set(b) != {"step", "lang", "what", "text"} or b["step"] not in ("look", "send") or b["lang"] not in WORDS or b["what"] not in KINDS or not 0 < len(text) <= LONGEST:
        raise HTTPException(422)
    return {**b, "text": strip(text)}


@router.post("/s/{record}/report")
async def report(record: str, request: Request, db: sqlite3.Connection = Db) -> HTMLResponse:
    # A page from somewhere else must not send a report in a visitor's name.
    if urlsplit(request.headers.get("origin", "")).netloc != request.headers.get("host") or not request.headers.get("host"):
        return _say("en", "refused", 403)
    found = find(db, record)
    if not found:
        return _say("en", "unknown", 404, "unknown.text")
    try:
        b = await _fields(request)
    except HTTPException as e:
        return _say("en", "refused", e.status_code)
    w, (source, version) = WORDS[b["lang"]], found
    if b["step"] == "look":
        hidden = "".join(f'<input type="hidden" name="{k}" value="{escape(v)}">' for k, v in {**b, "step": "send"}.items())
        return _html(b["lang"], f'<main><h1>{w["report"]}</h1><p>{w["preview"]}</p><blockquote>{w["what." + b["what"]]}\n{escape(b["text"])}</blockquote><p>{w["removed"]}</p><form method="post" action="/s/{record}/report">{hidden}<button>{w["send"]}</button></form><p><a href="/s/{record}?lang={b["lang"]}">{w["back"]}</a></p></main>')
    with writing(db):
        same = db.execute("SELECT 1 FROM report WHERE state = 'open' AND source = ? AND version = ? AND kind = ? AND text = ?", (source["id"], version, b["what"], b["text"])).fetchone()
        waiting = db.execute("SELECT count(*), coalesce(sum(source = ?), 0) FROM report WHERE state = 'open'", (source["id"],)).fetchone()
        full = not same and (waiting[0] >= OPEN_ALL or waiting[1] >= OPEN_EACH)
        if not same and not full:
            db.execute("INSERT INTO report (source, version, kind, text, made_at) VALUES (?,?,?,?,?)", (source["id"], version, b["what"], b["text"], stamp(publisher.now())))
    return _say(b["lang"], "full", 429) if full else _say(b["lang"], "thanks", 200)

"""Search approved text and read public HTML without executing its contents."""

import json
import re
from collections import Counter
from datetime import datetime, timezone
from html.parser import HTMLParser
from http.client import HTTPException
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit, urlunsplit
from urllib.request import Request, build_opener

from ..adapters.html import BREAKS
from ..fetch import fetch
from .model import NoRedirect, clean

_DOMAIN = re.compile(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}")
_PRIVATE = re.compile(r"@|https?\s*:|\[\s*[a-z]+_\d+\s*\]|(?:\d[\s.()+/-]*){7,}", re.I)
_CHARSET = re.compile(r"charset\s*=\s*[\"']?([a-z0-9_-]+)", re.I)
_VOID = frozenset("area base br col embed hr img input link meta param source track wbr".split())
_HIDDEN = frozenset(("script", "style", "noscript", "template", "nav", "footer", "head", "aside"))


class WebUnavailable(Exception):
    pass


def safe_query(value):
    if not isinstance(value, str):
        return None
    words = " ".join(value.split())
    return words if 0 < len(words) <= 300 and not _PRIVATE.search(words) else None


def site_name(value):
    return value if isinstance(value, str) and len(value) <= 253 and _DOMAIN.fullmatch(value) else None


def public_url(value):
    if not isinstance(value, str) or len(value) > 2048:
        return None
    try:
        url = urlsplit(value)
        if (url.scheme != "https" or not site_name(url.hostname) or url.username is not None
                or url.password is not None or url.port not in (None, 443)):
            return None
        return urlunsplit((url.scheme, url.hostname, url.path or "/", url.query, ""))
    except ValueError:
        return None


# Endings that a registry keeps for governments, and for teaching and research. Everything else is "other", a shop's own site too.
_OFFICIAL = ("gov.in", "nic.in", "gov.uk", "gov")
_INSTITUTION = ("ac.in", "edu.in", "res.in", "ac.uk", "aiims.edu")


def trust(host):
    """Decided here, never by the model, and only from the end of the name: delhi.gov.in.example.com is not a government."""
    for level, endings in (("official", _OFFICIAL), ("institution", _INSTITUTION)):
        if any(host == ending or host.endswith("." + ending) for ending in endings):
            return level
    return "other"


# Not accepted, asked too often, or no credit left (432 and 433 are Tavily's own). Nothing was searched, so another key may be asked.
_NEXT_KEY = frozenset((401, 403, 429, 432, 433))


class TavilySearch:
    def __init__(self, key, opener=None, *, spare=None):
        """`spare`: another key of the same owner, asked whenever the first one is turned away."""
        self.keys = [key, spare] if spare else [key]
        self.opener = opener or build_opener(NoRedirect())

    def search(self, query, site):
        payload = {"query": query, "search_depth": "basic", "max_results": 5, "include_answer": False,
                   "include_raw_content": False, "auto_parameters": False}
        if site:
            payload["include_domains"] = [site]
        raw = self._ask(payload)
        if not isinstance(raw, dict) or not isinstance(raw.get("results"), list):
            raise WebUnavailable
        results = []
        seen = set()
        for entry in raw["results"]:
            if not isinstance(entry, dict) or not (url := public_url(entry.get("url"))) or url in seen:
                continue
            host = urlsplit(url).hostname
            if site and host != site and not host.endswith("." + site):
                continue
            seen.add(url)
            title = entry.get("title")
            snippet = entry.get("content")
            results.append({"url": url, "host": host, "title": title[:300] if isinstance(title, str) else host,
                            "snippet": snippet[:700] if isinstance(snippet, str) else "", "trust": trust(host)})
            if len(results) == 5:
                break
        return clean(results)

    def _ask(self, payload):
        for number, key in enumerate(self.keys, 1):
            request = Request("https://api.tavily.com/search", json.dumps(payload).encode(), {
                "Authorization": "Bearer " + key, "Content-Type": "application/json",
            })
            try:
                with self.opener.open(request, timeout=12) as response:
                    return json.loads(response.read(128 * 1024))
            except HTTPError as error:
                print(f"Tavily turned key {number} away with {error.code}", flush=True)
                if error.code not in _NEXT_KEY:
                    break
            except (URLError, OSError, HTTPException, ValueError):
                break
        raise WebUnavailable


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.open = [], Counter()
        self.skip = self.primary = 0
        self.parts = {False: [], True: []}
        self.title = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        hidden = (tag in _HIDDEN or "hidden" in attributes or attributes.get("aria-hidden") == "true"
                  or re.search(r"(?:display:\s*none|visibility:\s*hidden)", attributes.get("style") or "", re.I))
        primary = tag in ("main", "article")
        if tag not in _VOID:
            self.stack.append((tag, bool(hidden), primary))
            self.open[tag] += 1
            self.skip += bool(hidden)
            self.primary += primary
        if tag in BREAKS and not self.skip and not hidden:
            self.parts[bool(self.primary)].append("\n")

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in _VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in BREAKS and not self.skip:
            self.parts[bool(self.primary)].append("\n")
        # An end without its beginning is passed over at once. Otherwise a page full of them would take minutes.
        while self.open[tag]:
            name, hidden, primary = self.stack.pop()
            self.open[name] -= 1
            self.skip -= hidden
            self.primary -= primary
            if name == tag:
                break

    def handle_data(self, data):
        if self.stack and self.stack[-1][0] == "title":
            self.title.append(data)
        if not self.skip:
            self.parts[bool(self.primary)].append(data)


def read_page(url, get=fetch):
    url = public_url(url)
    if not url:
        return {"failure": "host"}
    host = urlsplit(url).hostname
    alternate = host[4:] if host.startswith("www.") else "www." + host
    response = get(url, (host, alternate), limit=2 * 1024 * 1024, seconds=15)
    if response.status != "changed":
        return {"failure": response.code}
    content_type = response.headers.get("content-type", "")
    if content_type.split(";")[0].strip().lower() != "text/html":
        return {"failure": "pdf" if content_type.lower().startswith("application/pdf") else "type"}
    charset = _CHARSET.search(content_type) or _CHARSET.search(response.body[:2048].decode("ascii", "ignore"))
    try:
        text = response.body.decode(charset[1] if charset else "utf-8-sig", "replace")
    except (LookupError, UnicodeError):
        text = response.body.decode("utf-8", "replace")
    parser = Page()
    parser.feed(text)
    parser.close()
    lines = [" ".join(part.split()) for part in "".join(parser.parts[True] or parser.parts[False]).splitlines()]
    lines = [line for line in lines if line]
    if not lines:
        return {"failure": "empty"}
    return {"lines": [line[:1000] for line in lines[:400]], "title": " ".join("".join(parser.title).split())[:300],
            "host": host, "url": response.url or url, "trust": trust(host), "published": None,
            "readAt": datetime.now(timezone.utc).isoformat(), "cut": len(lines) > 400 or any(len(line) > 1000 for line in lines)}

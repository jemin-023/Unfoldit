"""The words and links of a page. Nothing on it is run, and nothing it says is an instruction."""

from dataclasses import dataclass
from html.parser import HTMLParser
from typing import Literal
from urllib.parse import urljoin, urlsplit, urlunsplit


@dataclass(frozen=True)
class Item:
    url: str
    title: str
    kind: Literal["page", "file"]


@dataclass(frozen=True)
class Snapshot:
    text: str
    items: tuple[Item, ...]
    published: str | None = None
    correction: str | None = None


class Broken(Exception):
    """The page was sent, but it is not the page we know."""


BREAKS = {"p", "div", "li", "h1", "h2", "h3", "h4", "h5", "h6", "tr", "section", "ul", "ol", "table", "br", "button", "article"}


class Main(HTMLParser):
    """Lines and links inside <main>."""

    def __init__(self) -> None:
        super().__init__()
        self.lines: list[str] = []
        self.links: list[tuple[str, str]] = []
        self.found = False
        self._inside = self._skip = 0
        self._line: list[str] = []
        self._href: str | None = None
        self._words: list[str] = []

    def _end_line(self) -> None:
        line = " ".join("".join(self._line).split())
        if line:
            self.lines.append(line)
        self._line = []

    def _end_link(self) -> None:
        if self._href is not None:
            self.links.append((self._href, " ".join("".join(self._words).split())))
        self._href = None

    def handle_starttag(self, tag: str, attrs: list) -> None:
        if tag == "main":
            self._inside += 1
            self.found = True
        if tag in ("script", "style"):
            self._skip += 1
        if not self._inside:
            return
        if tag in BREAKS:
            self._end_line()
        if tag == "a":
            self._end_link()
            self._href, self._words = dict(attrs).get("href"), []

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style"):
            self._skip = max(0, self._skip - 1)
        if self._inside and tag in BREAKS:
            self._end_line()
        if tag == "a":
            self._end_link()
        if tag == "main":
            self._end_line()
            self._inside = max(0, self._inside - 1)

    def handle_data(self, data: str) -> None:
        if self._inside and not self._skip:
            self._line.append(data)
            if self._href is not None:
                self._words.append(data)


def parse(body: bytes) -> Main:
    m = Main()
    m.feed(body.decode("utf-8", errors="replace"))
    m.close()
    if not m.found:
        raise Broken("wrong-page")
    return m


def absolute(href: str, base: str) -> str | None:
    """The full address without its fragment, or nothing when it is not a web address."""
    try:
        u = urlsplit(urljoin(base, href.strip()))
        return urlunsplit((u.scheme, u.netloc.lower(), u.path.replace(" ", "%20"), u.query, "")) if u.scheme in ("http", "https") and u.hostname else None
    except ValueError:
        return None

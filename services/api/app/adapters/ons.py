"""ONS bulletin and dataset pages. The text is compared, because the bytes differ on each visit."""

import re

from .html import Broken, Item, Snapshot, absolute, parse

DATE = r"\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}"
WANTED = re.compile(r"/pdf$|/previous/v\d+$|/file\?uri=[^ ]+\.xlsx$")


def read(body: bytes, url: str) -> Snapshot:
    page = parse(body)
    text = "\n".join(page.lines)
    released = re.search(rf"Release date:\s*({DATE})", text)
    if not released:
        raise Broken("no-heading")
    items: dict[str, Item] = {}
    for href, title in page.links:
        full = absolute(href, url)
        if full and WANTED.search(full):
            items.setdefault(full, Item(full, title or full.rsplit("/", 1)[-1], "page" if "/previous/" in full else "file"))
    if not items:
        raise Broken("no-list")
    correction = re.search(rf"^Correction\n({DATE} \d\d:\d\d)$", text, re.M)
    return Snapshot(text, tuple(items.values()), released[1], correction[1] if correction else None)

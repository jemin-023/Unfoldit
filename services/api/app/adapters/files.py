"""A page whose linked files are what matters. Any words around them may change without news."""

from .html import Broken, Item, Snapshot, absolute, parse


def read(body: bytes, url: str, word: str = "") -> Snapshot:
    page = parse(body)
    if word and not any(word in line.lower() for line in page.lines):
        raise Broken("wrong-page")
    items: dict[str, Item] = {}
    for href, title in page.links:
        full = absolute(href, url)
        if full and full.lower().split("?")[0].endswith(".pdf") and (full not in items or not items[full].title):
            items[full] = Item(full, title, "file")
    if not items:
        raise Broken("no-list")
    return Snapshot("", tuple(items.values()))

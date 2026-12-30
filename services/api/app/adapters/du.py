"""The admissions page of the University of Delhi: a list of linked notices. Only the list counts, since the rest of the page changes on each visit."""

from .html import Broken, Item, Snapshot, absolute, parse


def read(body: bytes, url: str) -> Snapshot:
    page = parse(body)
    if not any("admissions" in line.lower() for line in page.lines):
        raise Broken("wrong-page")
    items: dict[str, Item] = {}
    for href, title in page.links:
        full = absolute(href, url)
        if full and full.lower().split("?")[0].endswith(".pdf") and (full not in items or not items[full].title):
            items[full] = Item(full, title, "file")
    if not items:
        raise Broken("no-list")
    return Snapshot("", tuple(items.values()))

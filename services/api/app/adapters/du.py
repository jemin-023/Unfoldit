"""The admissions page of the University of Delhi: a list of linked notices. Only the list counts, since the rest of the page changes on each visit."""

from . import files
from .html import Snapshot


def read(body: bytes, url: str) -> Snapshot:
    return files.read(body, url, "admissions")

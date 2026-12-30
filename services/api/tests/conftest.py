import hashlib
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest

from app.db import open_db
from app.fetch import Fetched
from app.limit import Limit
from app.main import app
from app.registry import load_registry, source_of

RAW = Path(__file__).resolve().parents[3] / "packages" / "fixtures" / "raw"
T0 = datetime(2026, 12, 30, 12, 0, tzinfo=UTC)
ONS_NOW, ONS_V1 = (RAW / "ons" / "furtheranalysisfebruary2024.html").read_bytes(), (RAW / "ons" / "furtheranalysisfebruary2024-v1.html").read_bytes()
DU_HOME = (RAW / "du" / "home-2026-12-30.html").read_bytes()
HTML = {"content-type": "text/html;charset=utf-8"}


@pytest.fixture(autouse=True)
def own_data(tmp_path, monkeypatch):
    """No test touches the real database of this PC."""
    monkeypatch.setenv("UNFOLDIT_API_DATA", str(tmp_path))
    monkeypatch.delenv("UNFOLDIT_TEST_SOURCE", raising=False)
    app.state.limit, app.state.backup_limit = Limit(), Limit(1200, 6000)


@pytest.fixture
def db():
    d = open_db()
    load_registry(d)
    yield d
    d.close()


class Site:
    """Stands in for the internet. No test ever contacts a real site."""

    def __init__(self):
        self.pages: dict[str, bytes | str] = {}
        self.asked: list[str] = []
        self.other = b"%PDF a file nobody looks at"

    def __call__(self, url, hosts, etag=None, modified=None):
        self.asked.append(url)
        body = self.pages.get(url, self.other)
        if isinstance(body, str):
            return Fetched("failed", body, url=url)
        tag = hashlib.sha256(body).hexdigest()[:8]
        if etag == tag:
            return Fetched("same", "304", url=url)
        # Pages come without a tag, as on the real sites.
        return Fetched("changed", "ok", body, HTML if body.lstrip()[:1] == b"<" else {"content-type": "application/pdf", "etag": tag}, url)


@pytest.fixture
def site():
    return Site()


def hours(n):
    return T0 + timedelta(hours=n)


__all__ = ["DU_HOME", "ONS_NOW", "ONS_V1", "T0", "hours", "json", "source_of"]

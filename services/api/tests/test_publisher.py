import hashlib

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


@pytest.fixture
def clock(monkeypatch):
    return lambda at: monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", at)


def page(bundle, after=0, limit=20):
    return client.get(f"/v1/bundles/{bundle}/events", params={"after": after, "limit": limit}).json()


def test_the_clock_decides_what_is_out(clock):
    clock("2024-11-20T00:00:00Z")
    assert page("public-1") == {"bundle": "public-1", "after": 0, "events": [], "next": 0, "more": False}
    assert client.get("/v1/releases/ons-tus-2024.2024-11-21").status_code == 404
    clock("2024-11-22T00:00:00Z")
    assert [e["id"] for e in page("demo-1")["events"]] == ["ons-2024-11-21-supervisors"]
    clock("2026-12-30T00:00:00Z")
    assert [e["seq"] for e in page("demo-1")["events"]] == [1, 2, 3]
    assert [e["seq"] for e in page("public-1")["events"]] == [1]


def test_pages_and_exact_releases(clock):
    clock("2026-12-30T00:00:00Z")
    first = page("demo-1", limit=2)
    assert (first["next"], first["more"]) == (2, True)
    assert [e["seq"] for e in page("demo-1", after=2)["events"]] == [3]
    for e in first["events"]:
        body = client.get(f"/v1/releases/{e['release']}").content
        assert (len(body), hashlib.sha256(body).hexdigest()) == (e["bytes"], e["digest"])


def test_nothing_made_up_in_the_public_feed_and_nothing_unknown(clock):
    clock("2026-12-30T00:00:00Z")
    assert not any(e["simulated"] for e in page("public-1")["events"])
    assert client.get("/v1/bundles/other/events").status_code == 404
    assert client.get("/v1/bundles/public-1/events", params={"after": -1}).status_code == 422

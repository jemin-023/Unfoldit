from conftest import T0, hours
from fastapi.testclient import TestClient

from app import publisher
from app.db import stamp
from app.fetch import Fetched
from app.limit import ALL, EACH, Limit
from app.main import app
from app.signing import new_key
from app.worker import once, prepare, status


def test_the_public_side_has_only_these_addresses():
    found = {(m.upper(), p) for p, ways in app.openapi()["paths"].items() for m in ways}
    # Encrypted backups: each needs the token of a phone or the code of the owner, see test_backup.py.
    backup = {(m, p.removeprefix("/v1/backup")) for m, p in found if p.startswith("/v1/backup/")}
    assert backup == {("POST", "/accounts"), ("POST", "/signin"), ("GET", "/state"), ("POST", "/label"), ("POST", "/missing"), ("PUT", "/objects/{sha256}"), ("GET", "/objects/{sha256}"), ("POST", "/commit"), ("POST", "/deletions"), ("DELETE", "/devices/me"), ("DELETE", "/devices/{id}"), ("DELETE", "/account")}
    found = {(m, p) for m, p in found if not p.startswith("/v1/backup/")}
    assert {p for m, p in found if m not in ("GET", "HEAD")} == {"/v1/installations", "/v1/private-speech", "/v1/private-speech/consents", "/v1/private-speech/consents/{name}", "/s/{record}/report"}
    assert {p for m, p in found if m == "GET"} == {"/health", "/v1/bundles/{bundle}/events", "/v1/bundles/{bundle}/manifest", "/v1/releases/{release}", "/v1/directories/{sha256}", "/v1/releases/{release}/speech/{line}", "/v1/status/{record}", "/s/{record}", "/s/{record}/copy"}


def test_limits():
    one = Limit()
    assert [one.allows("a", 0) for _ in range(EACH + 1)].count(True) == EACH and one.allows("b", 0) and one.allows("a", 60)
    many = Limit()
    assert [many.allows(str(n), 0) for n in range(ALL + 5)].count(True) == ALL
    app.state.limit = Limit()
    c = TestClient(app)
    codes = [c.get("/health", headers={"CF-Connecting-IP": str(n)}).status_code for n in range(EACH + 1)]
    app.state.limit = Limit()
    assert codes[-1] == 429, "a made-up header from elsewhere is not believed"


def test_the_worker_goes_on_after_a_dead_site(db, tmp_path, monkeypatch):
    monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", T0.isoformat())
    prepare(db)
    said = once(db, new_key(tmp_path / "feed-k1.pem"), ask=lambda url, *a: Fetched("failed", "timeout", url=url), clock=lambda: T0)
    assert len(said) == 3 and all("timeout" in s for s in said)
    assert once(db, new_key(tmp_path / "feed-k2.pem"), clock=lambda: T0) == []
    assert db.execute("SELECT DISTINCT next_try FROM source").fetchall()[0][0] == "2026-12-30T12:05:00Z"
    assert all("last good never" in line for line in status(db, hours(1))) and publisher.now() == T0 and stamp(T0)

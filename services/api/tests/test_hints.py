import json
import urllib.parse

import pytest
import test_staff
from conftest import T0, hours
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from test_staff import FORM, act

from app import hints, publisher
from app.db import writing
from app.worker import once, status

desk = test_staff.desk


def rows(db):
    return [tuple(r) for r in db.execute("SELECT bundle, seq, state, tries FROM hint ORDER BY id")]


def test_a_release_and_its_hint_belong_together(desk, db, monkeypatch):
    act(desk, "Asha", "write", 1, FORM)
    act(desk, "Bela", "approve", 2)
    monkeypatch.setattr(publisher, "sign_all", lambda *a: 1 / 0)
    with pytest.raises(ZeroDivisionError):
        act(desk, "Cyra", "publish", 3)
    assert rows(db) == [] and db.execute("SELECT count(*) FROM event WHERE bundle = 'public-1'").fetchone()[0] == 1
    monkeypatch.undo()
    monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", hours(25).isoformat())
    with writing(db):
        hints.queue_hint(db, "demo-1", 4)
    assert rows(db) == [], "the demo has none"


def test_publishing_and_closing(desk, db):
    act(desk, "Asha", "write", 1, FORM)
    act(desk, "Bela", "approve", 2)
    assert act(desk, "Cyra", "publish", 3).status_code == 200 and rows(db) == [("public-1", 2, "waiting", 0)]
    assert any("published 2026-12-30, found " in line for line in status(db, hours(26)))


def test_closing_makes_no_hint(desk, db):
    assert act(desk, "Bela", "close", 1).status_code == 200 and rows(db) == []


def queue(db, *seqs, bundle="public-1"):
    with writing(db):
        for n in seqs:
            hints.queue_hint(db, bundle, n)


def test_two_become_one_and_a_busy_site_is_asked_again(db):
    queue(db, 2, 3)
    queue(db, 1, bundle="test-1")
    asked, answers = [], [429, 200, 503, 0, 500, 500]
    assert hints.send_hints(db, lambda t: asked.append(t) or answers.pop(0), T0) == 1
    assert asked == ["updates", "updates-test"] and rows(db) == [("public-1", 3, "waiting", 1), ("test-1", 1, "sent", 1)]
    assert hints.send_hints(db, lambda t: 1 / 0, T0) == 0, "not before its time"
    for n in range(1, 5):
        hints.send_hints(db, lambda t: answers.pop(0), hours(n * 3))
    assert rows(db)[0] == ("public-1", 3, "given-up", 5) and "last given-up (500)" in hints.status(db) or "last sent" in hints.status(db)
    assert hints.send_hints(db, lambda t: 1 / 0, hours(99)) == 0


@pytest.mark.parametrize("code", [400, 403])
def test_a_refusal_stops_at_once(db, code):
    queue(db, 2)
    assert hints.send_hints(db, lambda t: code, T0) == 0 and rows(db) == [("public-1", 2, "given-up", 1)] and f"given-up ({code})" in hints.status(db)


def test_something_new_while_one_is_on_its_way(db):
    queue(db, 2)
    hints.send_hints(db, lambda t: queue(db, 3) or 200, T0)
    assert rows(db) == [("public-1", 3, "waiting", 0)]


@pytest.fixture(scope="module")
def key():
    return rsa.generate_private_key(65537, 2048)


@pytest.fixture
def file(tmp_path, key):
    f = tmp_path / "sender.json"
    f.write_text(json.dumps({"type": "service_account", "project_id": "made-up", "client_email": "made-up@example.test", "private_key": key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()).decode()}))
    f.chmod(0o600)
    return f


def test_what_google_gets(file, key):
    asked = []

    def ask(url, body, headers):
        asked.append((url, body, headers))
        return (200, b'{"access_token": "SECRET-ACCESS"}') if url == hints.TOKEN_URL else (200, b"{}")

    g = hints.Google(file, ask, lambda: 1_000_000)
    assert g("updates") == 200 and g("updates") == 200 and len(asked) == 3, "the access is used again"
    jwt = urllib.parse.parse_qs(asked[0][1].decode())["assertion"][0]
    head, claims, sig = jwt.split(".")
    raw = [hints.base64.urlsafe_b64decode(x + "=" * (-len(x) % 4)) for x in (claims, sig)]
    key.public_key().verify(raw[1], f"{head}.{claims}".encode(), padding.PKCS1v15(), hashes.SHA256())
    assert json.loads(raw[0])["scope"] == "https://www.googleapis.com/auth/firebase.messaging"
    assert json.loads(asked[1][1]) == {"message": {"topic": "updates", "data": {"v": "1"}, "android": {"priority": "NORMAL", "collapse_key": "updates", "ttl": "86400s"}}}
    assert asked[1][0] == "https://fcm.googleapis.com/v1/projects/made-up/messages:send"


def test_the_key_and_the_access_are_never_said(file, db, capsys):
    g = hints.Google(file, lambda *a: (200, b'{"access_token": "SECRET-ACCESS"}') if a[0] == hints.TOKEN_URL else (403, b""), lambda: 1_000_000)
    queue(db, 2)
    hints.send_hints(db, g, T0)
    said = repr(g) + str(vars(hints)) + hints.status(db) + capsys.readouterr().out
    assert "SECRET-ACCESS" not in said and "PRIVATE KEY" not in said and "example.test" not in said
    file.write_text('{"private_key": "TOP-SECRET"}')
    with pytest.raises(ValueError) as e:
        hints.Google(file)
    assert "TOP-SECRET" not in str(e.value) and e.value.__cause__ is None
    file.chmod(0o644)
    with pytest.raises(PermissionError):
        hints.Google(file)


def test_without_a_sender_key_everything_else_works(db, tmp_path, monkeypatch):
    from app.signing import new_key
    monkeypatch.setenv("UNFOLDIT_PUSH_KEY", str(tmp_path / "none.json"))
    assert hints.sender() is None and "off" in hints.status(db)
    publisher.seed(db)
    queue(db, 2)
    db.execute("UPDATE source SET next_try = '2099-01-01T00:00:00Z'")
    once(db, new_key(tmp_path / "feed-k9.pem"), clock=lambda: T0, send=hints.sender())
    assert rows(db) == [("public-1", 2, "waiting", 0)]

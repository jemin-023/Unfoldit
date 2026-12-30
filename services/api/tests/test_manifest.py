import json
import sqlite3
import subprocess
from datetime import timedelta

import pytest
from conftest import T0, hours
from fastapi.testclient import TestClient

from app import publisher
from app.db import open_db, writing
from app.main import app
from app.manifest import chain, sign_bundle
from app.signing import load_key, new_key

client = TestClient(app)


@pytest.fixture
def keys(tmp_path):
    return [new_key(tmp_path / f"feed-k{n}.pem") for n in (1, 2)]


@pytest.fixture
def clock(monkeypatch):
    def at(t):
        monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", t.isoformat())
    at(T0)
    return at


def get(bundle="demo-1"):
    r = client.get(f"/v1/bundles/{bundle}/manifest")
    return r.status_code, r.json()


def sign(db, key, revoked=()):
    with writing(db):
        return publisher.sign_all(db, key, revoked)


def test_the_chain_matches_the_shared_file():
    events, want = publisher._load("feed.json")["bundles"]["demo-1"], json.loads((publisher.FEED / "chain.json").read_text())
    assert [chain(events[:n]) for n in range(4)] == want


def test_the_addresses_agree_and_the_old_ones_are_unchanged(db, keys, clock):
    assert get()[0] == 503
    publisher.seed(db)
    assert sign(db, keys[0]) == 2 and sign(db, keys[0]) == 0
    m = json.loads(get()[1]["text"])
    feed = publisher._load("feed.json")
    page = client.get("/v1/bundles/demo-1/events").json()
    assert page["events"] == feed["bundles"]["demo-1"] and (m["seq"], m["chain"]) == (3, chain(page["events"]))
    assert all(client.get(f"/v1/releases/{e['release']}").text == feed["releases"][e["release"]] for e in page["events"])
    d = client.get(f"/v1/directories/{json.loads(get('public-1')[1]['text'])['directory']}").json()
    assert [s["id"] for s in d["sources"]] == ["du-admissions", "ons-tus-2024", "ons-tus-dataset"] and client.get("/v1/directories/x").status_code == 404


def test_it_is_never_served_after_it_ran_out(db, keys, clock):
    publisher.seed(db)
    sign(db, keys[0])
    clock(hours(24 * 7 - 1))
    assert get()[0] == 200
    clock(hours(24 * 7))
    assert get()[0] == 503 and sign(db, keys[0]) == 2 and get()[0] == 200


def test_states(db, keys, clock):
    def state():
        sign(db, keys[0])
        text = client.get(f"/v1/directories/{json.loads(get('public-1')[1]['text'])['directory']}").json()
        return text["sources"][0]["state"]

    publisher.seed(db)
    assert state() == "ok"
    db.execute("INSERT INTO proposal (source, url, kind, made_at, due_at) VALUES ('du-admissions', 'x', 'new-file', '2026-12-29T00:00:00Z', '2026-12-29T12:00:00Z')")
    assert state() == "overdue"
    db.execute("UPDATE source SET failures = 1")
    assert state() == "failing"
    db.execute("UPDATE source SET paused = 1")
    assert state() == "paused"


def test_a_key_change(db, keys, clock):
    publisher.seed(db)
    sign(db, keys[0])
    assert sign(db, keys[1], ("k1",)) == 2
    body = get()[1]
    assert body["key"] == "k2" and json.loads(body["text"])["revokedKeys"] == ["k1"]


def test_events_are_only_added(db, keys, clock):
    publisher.seed(db)
    for sql in ("UPDATE event SET release = 'x'", "DELETE FROM event"):
        with pytest.raises(sqlite3.IntegrityError):
            db.execute(sql)
    events = publisher.out(db, "demo-1")
    sign_bundle(db, "demo-1", events, keys[0], T0)
    with pytest.raises(ValueError):
        sign_bundle(db, "demo-1", events[:2], keys[0], T0 + timedelta(hours=1))


def test_node_accepts_what_python_signs(db, keys, clock):
    publisher.seed(db)
    sign(db, keys[0])
    body = get()[1]
    js = "const {k,b}=JSON.parse(process.argv[1]),c=require('node:crypto');const p=c.createPublicKey({key:Buffer.from(k,'base64'),format:'der',type:'spki'});for(const t of [b.text,b.text+' '])console.log(c.verify('sha256',Buffer.from(t),p,Buffer.from(b.signature,'base64')))"
    r = subprocess.run(["node", "-e", js, json.dumps({"k": keys[0].public(), "b": body})], capture_output=True, text=True, check=True)
    assert r.stdout.split() == ["true", "false"]


def test_the_key_file(tmp_path, keys):
    with pytest.raises(FileExistsError):
        new_key(tmp_path / "feed-k1.pem")
    assert "PRIVATE" not in repr(keys[0]) and load_key(tmp_path / "feed-k1.pem").public() == keys[0].public()
    (tmp_path / "feed-k1.pem").chmod(0o644)
    with pytest.raises(PermissionError):
        load_key(tmp_path / "feed-k1.pem")


def test_a_second_start_changes_nothing(db):
    publisher.seed(db)
    before = [tuple(r) for r in db.execute("SELECT * FROM event")]
    publisher.seed(open_db())
    assert [tuple(r) for r in db.execute("SELECT * FROM event")] == before and len(before) == 4


def test_old_updates_that_are_no_longer_offered(db, keys, clock, monkeypatch):
    publisher.seed(db)
    monkeypatch.setenv("UNFOLDIT_OLDEST", "demo-1:3")
    sign(db, keys[0])
    want, m = json.loads((publisher.FEED / "chain.json").read_text()), json.loads(get()[1]["text"])
    assert (m["schema"], m["first"], m["seq"], m["base"], m["chain"]) == (2, 3, 3, want[2], want[3])
    gone = client.get("/v1/bundles/demo-1/events?after=1")
    assert gone.status_code == 410 and gone.json() == {"first": 3}
    assert [e["seq"] for e in client.get("/v1/bundles/demo-1/events?after=2").json()["events"]] == [3]
    assert json.loads(get("public-1")[1]["text"])["schema"] == 1, "an older app can still read the list that keeps everything"
    monkeypatch.setenv("UNFOLDIT_OLDEST", "demo-1:5")
    with pytest.raises(ValueError):
        sign(db, keys[0])

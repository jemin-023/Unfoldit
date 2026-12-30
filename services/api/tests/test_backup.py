import hashlib
import os
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app import backup, publisher
from app.main import app

from conftest import T0

ENVELOPE = '{"format":1,"backupId":"b","iv":"aa","key":"bb"}'
MARKER = b"PRIVATE-MARKER-7731"


@pytest.fixture
def web():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def clock(monkeypatch):
    at = {"now": T0}
    monkeypatch.setattr(publisher, "now", lambda: at["now"])
    return lambda **more: at.update(now=at["now"] + timedelta(**more))


def sha(b):
    return hashlib.sha256(b).hexdigest()


class Phone:
    def __init__(self, web, auth, new=True):
        self.web, self.auth = web, auth
        body = {"auth": auth, "label": "c2VhbGVk"} | ({"envelope": ENVELOPE} if new else {})
        r = web.post("/v1/backup/accounts" if new else "/v1/backup/signin", json=body)
        assert r.status_code == 200, r.text
        self.token, self.id, self.first = r.json()["token"], r.json()["device"], r.json()

    def call(self, method, path, auth=None, **more):
        headers = {"Authorization": f"Bearer {self.token}"} | ({"X-Backup-Auth": auth} if auth else {})
        return self.web.request(method, f"/v1/backup{path}", headers=headers, **more)

    def put(self, body):
        return self.call("PUT", f"/objects/{sha(body)}", content=body)

    def commit(self, base, manifest, objects=()):
        return self.call("POST", "/commit", json={"base": base, "manifest": sha(manifest), "objects": [{"sha256": sha(b), "token": t} for b, t in objects]})

    def state(self):
        return self.call("GET", "/state").json()


A, B, T1, T2 = "a" * 64, "b" * 64, "1" * 64, "2" * 64


def test_an_account_is_one_code_and_a_wrong_one_opens_nothing(web):
    one = Phone(web, A)
    assert web.post("/v1/backup/accounts", json={"auth": A, "label": "", "envelope": ENVELOPE}).status_code == 409
    assert web.post("/v1/backup/signin", json={"auth": B, "label": ""}).status_code == 401
    two = Phone(web, A, new=False)
    assert two.first["envelope"] == ENVELOPE and two.id != one.id
    assert [d["me"] for d in two.state()["devices"]] == [False, True]
    assert web.get("/v1/backup/state").status_code == 401
    assert web.get("/v1/backup/state", headers={"Authorization": "Bearer x"}).status_code == 401


def test_an_upload_counts_only_after_the_commit(web):
    p = Phone(web, A)
    first, case, manifest = b"case one", b"case one, newer", b"manifest 1"
    assert p.call("PUT", f"/objects/{sha(first)}", content=b"something else").status_code == 422
    for b in (first, manifest):
        assert p.put(b).status_code == 204 and p.put(b).status_code == 204
    assert p.state()["head"] is None
    assert p.commit(0, manifest, [(first, T1)]).json()["number"] == 1
    m2 = b"manifest 2"
    p.put(m2)
    cut = p.commit(1, m2, [(case, T1)])
    assert cut.status_code == 422 and p.state()["head"]["number"] == 1, "cut off: the last good backup stays"
    assert p.call("GET", f"/objects/{sha(first)}").content == first
    assert p.call("POST", "/missing", json={"objects": [sha(first), sha(case)]}).json()["missing"] == [sha(case)]
    p.put(case)
    assert p.commit(1, m2, [(case, T1)]).json()["number"] == 2
    assert p.commit(1, m2, [(case, T1)]).status_code == 409, "somebody else was first"
    assert p.state()["head"]["manifest"] == sha(m2)


def test_accounts_see_nothing_of_each_other(web):
    a, b, body = Phone(web, A), Phone(web, B), b"of a"
    a.put(body), a.put(b"m")
    a.commit(0, b"m", [(body, T1)])
    assert b.call("GET", f"/objects/{sha(body)}").status_code == 404
    assert b.call("POST", "/missing", json={"objects": [sha(body)]}).json()["missing"] == [sha(body)]
    assert b.commit(0, b"m", [(body, T1)]).status_code == 422
    assert b.call("DELETE", f"/devices/{a.id}", auth=B).status_code == 404
    assert b.call("DELETE", f"/devices/{a.id}", auth=A).status_code == 401
    b.call("POST", "/deletions", json={"tokens": [T1]})
    assert a.state()["deletions"] == [] and b.state()["head"] is None


def test_a_phone_that_was_taken_off_is_refused_everywhere(web):
    old = Phone(web, A)
    old.put(b"x"), old.put(b"m"), old.commit(0, b"m", [(b"x", T1)])
    new = Phone(web, A, new=False)
    assert new.call("DELETE", f"/devices/{old.id}").status_code == 401, "needs the code"
    assert new.call("DELETE", f"/devices/{old.id}", auth=B).status_code == 401
    assert new.call("DELETE", f"/devices/{old.id}", auth=A).status_code == 204
    tries = [("GET", "/state", {}), ("PUT", f"/objects/{sha(b'y')}", {"content": b"y"}), ("GET", f"/objects/{sha(b'x')}", {}), ("POST", "/missing", {"json": {"objects": []}}),
             ("POST", "/commit", {"json": {"base": 1, "manifest": sha(b"m"), "objects": []}}), ("POST", "/deletions", {"json": {"tokens": [T1]}}), ("DELETE", f"/devices/{new.id}", {"auth": A}), ("DELETE", "/devices/me", {})]
    for method, path, more in tries:
        r = old.call(method, path, **more)
        assert (r.status_code, r.json()["detail"]) == (403, "revoked"), path
    s = new.state()
    assert s["head"]["number"] == 1 and s["deletions"] == [] and [bool(d["ended"]) for d in s["devices"]] == [True, False]


def test_a_deleted_case_is_refused_at_once_and_gone_after_thirty_days(web, clock):
    p = Phone(web, A)
    keep, gone = b"kept case", b"deleted case"
    for b in (keep, gone, b"m1"):
        p.put(b)
    p.commit(0, b"m1", [(keep, T1), (gone, T2)])
    assert p.call("POST", "/deletions", json={"tokens": [T2, T2]}).status_code == 204
    p.put(b"m2")
    assert p.commit(1, b"m2", [(keep, T1), (gone, T2)]).status_code == 410
    assert p.commit(1, b"m2", [(keep, T1)]).status_code == 200
    d = p.state()["deletions"][0]
    assert d["token"] == T2 and d["purged"] is None and d["due"] == "2027-01-29T12:00:00Z"
    clock(days=29)
    assert p.state()["deletions"][0]["purged"] is None and p.call("GET", f"/objects/{sha(gone)}").status_code == 200
    clock(days=1, seconds=1)
    assert p.state()["deletions"][0]["purged"] is not None
    assert p.call("GET", f"/objects/{sha(gone)}").status_code == 404 and p.call("GET", f"/objects/{sha(keep)}").status_code == 200
    with backup.open_backup() as db:
        assert db.execute("SELECT count(*) FROM object WHERE sha256 = ?", (sha(gone),)).fetchone()[0] == 0
    assert p.call("POST", "/deletions", json={"tokens": [T2]}).status_code == 204, "said twice, still once"
    assert len(p.state()["deletions"]) == 1


def test_three_backups_are_kept_and_an_upload_under_way_is_not_swept(web, clock):
    p = Phone(web, A)
    for n in range(5):
        p.put(b"case %d" % n), p.put(b"m%d" % n), p.commit(n, b"m%d" % n, [(b"case %d" % n, T1)])
    clock(days=2)
    p.put(b"under way")
    p.put(b"m5"), p.commit(5, b"m5", [(b"case 4", T1)])
    have = [n for n in range(5) if p.call("GET", f"/objects/{sha(b'case %d' % n)}").status_code == 200]
    assert have == [3, 4] and p.call("GET", f"/objects/{sha(b'under way')}").status_code == 200


def test_delete_the_backup_and_the_end_of_an_empty_account(web, clock):
    p = Phone(web, A)
    p.put(b"m"), p.commit(0, b"m")
    assert web.delete("/v1/backup/account", headers={"X-Backup-Auth": B}).status_code == 401
    assert p.call("DELETE", "/account").status_code == 401, "the phone alone cannot"
    assert web.delete("/v1/backup/account", headers={"X-Backup-Auth": A}).status_code == 204
    assert p.call("GET", "/state").status_code == 401
    q = Phone(web, B)
    q.put(b"m"), q.commit(0, b"m")
    assert q.call("DELETE", "/devices/me").status_code == 204
    clock(days=29)
    backup.purge()
    assert Phone(web, B, new=False).state()["head"]["number"] == 1, "still there for a month"
    with backup.open_backup() as db:
        db.execute("UPDATE device SET ended = '2026-12-30T12:00:00Z'")
        clock(days=2)
        backup.purge()
        assert [db.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in ("account", "device", "object", "generation")] == [0, 0, 0, 0]


def test_a_sealed_name_and_an_account_that_was_never_used(web, clock):
    p = Phone(web, A)
    assert p.call("POST", "/label", json={"label": "bmV3"}).status_code == 204 and p.state()["devices"][0]["label"] == "bmV3" and p.state()["envelope"] == ENVELOPE
    clock(days=31)
    backup.purge()
    assert p.call("GET", "/state").status_code == 401


def test_sizes_are_limited(web, monkeypatch):
    monkeypatch.setattr(backup, "EACH", 100), monkeypatch.setattr(backup, "TOTAL", 150)
    p = Phone(web, A)
    assert p.put(b"x" * 101).status_code == 413
    assert p.put(b"x" * 100).status_code == 204 and p.put(b"y" * 60).status_code == 507
    assert p.call("PUT", f"/objects/{sha(b'z')}", content=iter([b"z" * 90, b"z" * 90])).status_code == 413, "also without a stated length"
    assert web.post("/v1/backup/accounts", json={"auth": "short", "label": "", "envelope": ENVELOPE}).status_code == 422


def test_what_the_server_keeps_names_nobody(web, tmp_path):
    p = Phone(web, A)
    p.put(b"m"), p.commit(0, b"m")
    raw = b"".join((tmp_path / f).read_bytes() for f in os.listdir(tmp_path) if f.startswith("backup.db"))
    assert A.encode() not in raw and p.token.encode() not in raw, "only hashes of what signs in"
    assert not (tmp_path / "service.db").exists() or b"device" not in (tmp_path / "service.db").read_bytes()


def test_a_large_backup_is_not_taken_for_an_attack(web):
    p = Phone(web, A)
    assert all(p.put(b"%d" % n).status_code == 204 for n in range(120))


def test_an_unused_account_that_goes_while_its_phone_asks(web, clock):
    p = Phone(web, A)
    clock(days=31)
    assert p.call("GET", "/state").status_code == 401

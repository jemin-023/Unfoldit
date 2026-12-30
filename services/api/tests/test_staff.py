import json

import pytest
from conftest import ONS_NOW, ONS_V1, T0, hours, source_of
from fastapi.testclient import TestClient

from app import publisher, staff
from app.main import app as public
from app.signing import new_key
from app.staff_main import app
from app.watcher import check_source

HERE = {"Origin": "http://127.0.0.1:8766"}
NOTE = {"en": "Supervisors: 65%.", "hi": "सुपरवाइज़र: 65%।"}
FORM = {"type": "correction", "title": "Time use", "published": "2026-12-30", "note": NOTE, "claim": "ons-tus-2024/staff-management/supervisors", "value": "65", "where": "Section 5"}


@pytest.fixture
def desk(db, site, tmp_path, monkeypatch):
    """Two people, one real change to review."""
    monkeypatch.setenv("UNFOLDIT_FEED_KEY", str(tmp_path / "feed-k1.pem"))
    monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", hours(25).isoformat())
    new_key(tmp_path / "feed-k1.pem")
    publisher.seed(db)
    ons = source_of(db, "ons-tus-2024")
    site.pages |= {ons.url: ONS_V1, f"{ons.url}/previous/v1": ONS_V1}
    check_source(db, ons, site, T0)
    db.execute("DELETE FROM proposal")
    site.pages[ons.url] = ONS_NOW
    check_source(db, ons, site, hours(24))
    db.execute("DELETE FROM proposal WHERE kind <> 'page-changed'")
    with TestClient(app, base_url="http://127.0.0.1:8766") as c:
        people = {}
        for name, roles in {"Asha": {"author", "reviewer", "publisher"}, "Bela": {"author", "reviewer"}, "Cyra": {"publisher"}}.items():
            token = staff.add_staff(db, name, roles)
            r = c.post("/staff/session", json={"token": token}, headers=HERE)
            assert r.status_code == 200 and "HttpOnly" in r.headers["set-cookie"] and "samesite=strict" in r.headers["set-cookie"].lower()
            people[name] = {**HERE, "Cookie": f"review={r.cookies['review']}"}
            c.cookies.clear()
        yield c, people, db.execute("SELECT id FROM proposal").fetchone()[0]


def act(desk, name, action, expected, form=None, **over):
    c, people, id = desk
    return c.post("/v1/reviews", headers=over.pop("headers", people[name]), json={"proposal": id, "expected": expected, "action": action, "reason": "checked", **({"form": form} if form else {}), **over})


def test_who_may_ask(desk):
    c, people, id = desk
    assert c.get("/staff/proposals").status_code == 401 and act(desk, "Asha", "write", 1, FORM, headers=HERE).status_code == 401
    assert act(desk, "Asha", "write", 1, FORM, headers={**people["Asha"], "Origin": "https://evil.example"}).status_code == 403
    assert act(desk, "Asha", "write", 1, FORM, headers={"Cookie": people["Asha"]["Cookie"]}).status_code == 403
    assert act(desk, "Cyra", "write", 1, FORM).status_code == 403 and act(desk, "Asha", "write", 7, FORM).status_code == 409
    assert c.post("/staff/session", json={"token": "x"}, headers=HERE).status_code == 401


def test_an_author_cannot_approve_their_own(desk):
    assert act(desk, "Asha", "write", 1, FORM).status_code == 200
    assert act(desk, "Asha", "approve", 2).status_code == 403
    assert act(desk, "Bela", "approve", 2).status_code == 200
    # One changed word takes the approval away, and then both have written.
    assert act(desk, "Bela", "write", 3, {**FORM, "title": "Time used"}).json()["state"] == "written"
    assert [act(desk, n, "approve", 4).status_code for n in ("Asha", "Bela")] == [403, 403] and act(desk, "Cyra", "publish", 4).status_code == 409


def test_publishing(desk, db):
    c, people, id = desk
    seen = c.get(f"/staff/proposals/{id}", headers=people["Bela"]).json()
    assert any(x["sign"] == "+" and "supervisors stated that 65%" in x["text"] for x in seen["difference"]) and "ons-tus-2024/staff-management/supervisors" in seen["claims"]
    act(desk, "Asha", "write", 1, FORM)
    act(desk, "Bela", "approve", 2)
    assert act(desk, "Cyra", "publish", 3).json()["state"] == "published" and act(desk, "Cyra", "publish", 3).status_code == 409
    with TestClient(public) as p:
        events = p.get("/v1/bundles/public-1/events").json()["events"]
        m = json.loads(p.get("/v1/bundles/public-1/manifest").json()["text"])
        assert [e["seq"] for e in events] == [1, 2] and m["seq"] == 2 and events[1]["simulated"] is False
        assert p.get(f"/v1/releases/{events[1]['release']}").json()["change"]["value"] == "65"
        assert [p.get(a).status_code for a in ("/staff/proposals", "/staff/session", "/v1/reviews", "/")] == [404] * 4 and p.post("/v1/reviews", json={}).status_code == 404
    assert [r[0] for r in db.execute("SELECT action FROM staff_action")] == ["write", "approve", "publish"]
    assert db.execute("SELECT accepted FROM version ORDER BY id DESC LIMIT 1").fetchone()[0] in (0, 1)


def test_a_failed_signature_takes_the_event_back(desk, db):
    act(desk, "Asha", "write", 1, FORM)
    act(desk, "Bela", "approve", 2)

    def broken(_):
        raise RuntimeError

    with pytest.raises(RuntimeError):
        staff.review(db, staff.Person(name="Cyra", roles=["publisher"]), staff.Review(proposal=desk[2], expected=3, action="publish", reason="go on"), broken)
    assert db.execute("SELECT count(*) FROM event WHERE bundle = 'public-1'").fetchone()[0] == 1 and db.execute("SELECT state FROM proposal").fetchone()[0] == "approved"


@pytest.mark.parametrize("bad", [{"value": "sixty"}, {"claim": "ons-tus-2024/staff-management/pilots"}, {"claim": "harbour-2025/visit/overall"}, {"published": "2026-02-31"}, {"where": None}, {"simulated": True}, {"type": "date-change", "until": "2026-12-31", "quote": "x"}, {"note": {"en": "x"}}])
def test_the_server_checks_the_release_like_the_phone(desk, db, bad):
    assert act(desk, "Asha", "write", 1, {**FORM, **bad}).status_code == 422 and db.execute("SELECT state FROM proposal").fetchone()[0] == "new"


def test_nothing_captured_can_run_here(desk, db):
    c, people, _ = desk
    for r in db.execute("SELECT sha256, type FROM blob").fetchall():
        a = c.get(f"/staff/blobs/{r['sha256']}", headers=people["Asha"])
        assert a.headers["content-type"].split(";")[0] in ("text/plain", "application/pdf") and a.headers["x-content-type-options"] == "nosniff"
    assert "script-src 'self'" in c.get("/").headers["content-security-policy"]


def test_an_ended_person_is_out_at_once(desk, db):
    c, people, _ = desk
    db.execute("UPDATE staff SET ended = 'now' WHERE name = 'Asha'")
    assert c.get("/staff/proposals", headers=people["Asha"]).status_code == 401


def test_the_real_pair_gives_the_release_we_already_have(db):
    db.execute("INSERT INTO proposal (source, url, kind, made_at, due_at) VALUES ('ons-tus-2024', 'x', 'page-changed', '2026-12-29T00:00:00Z', '2026-12-31T00:00:00Z')")
    old = json.loads(publisher._load("feed.json")["releases"]["ons-tus-2024.2024-11-21"])
    form = staff.Form(type="correction", title=old["title"], published="2024-11-21", note=old["note"], claim=old["change"]["claimId"], value="65", where=old["change"]["anchor"])
    assert json.loads(staff.compose(db, db.execute("SELECT * FROM proposal").fetchone(), form)) == old


EDITION = {**FORM, "type": "new-edition", "value": "67", "period": "2026-02", "period_name": "February 2026", "comparable": "no", "difference": "Asked by phone."}


def test_a_new_edition_names_its_time_and_method(desk):
    r = act(desk, "Asha", "write", 1, EDITION)
    assert r.status_code == 200 and act(desk, "Asha", "approve", 2).status_code == 403
    c, people, id = desk
    change = c.get(f"/staff/proposals/{id}", headers=people["Asha"]).json()["release"]["change"]
    assert change["period"] == {"label": "February 2026", "year": 2026, "month": 2} and change["comparable"] is False


@pytest.mark.parametrize("bad", [{"period": None}, {"period": "2026-13"}, {"period_name": None}, {"comparable": None}, {"difference": None}, {"value": None}])
def test_an_incomplete_new_edition_is_not_saved(desk, bad):
    assert act(desk, "Asha", "write", 1, {**EDITION, **bad}).status_code == 422

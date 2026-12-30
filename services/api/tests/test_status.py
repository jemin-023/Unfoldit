"""The public status page: what it says, what it never says, and that a report opens a review and nothing else."""

import json
import re
import subprocess
from datetime import timedelta
from pathlib import Path

import pytest
from conftest import T0, hours
from fastapi.testclient import TestClient

from app import publisher, staff, status
from app.db import stamp
from app.main import app as public
from app.signing import new_key
from app.staff_main import app as desk

CASES = json.loads((Path(__file__).resolve().parents[3] / "packages/fixtures/records/status-cases.json").read_text(encoding="utf-8"))
HOST = "https://status.example.org"
HERE = {"Origin": HOST}
FORM = {"what": "newer", "text": "There is a newer notice of 2026-12-30.", "lang": "en"}


@pytest.mark.parametrize("i", CASES["ids"], ids=lambda i: f"{i['source']}@{i['version']}")
def test_the_number_is_the_same_as_on_the_phone(i):
    assert status.record_id(i["source"], i["version"]) == i["id"]


@pytest.mark.parametrize("c", CASES["cases"], ids=lambda c: c["name"])
def test_the_status_is_the_same_as_on_the_phone(c):
    s = status.public_status(c["source"], c["version"], c["events"], c["expires"], c["now"], c["complete"])
    assert {k: s[k] for k in ("standing", "check", "affected", "changedOn")} == c["want"]
    assert (s["version"], s["lastSuccess"], s["validUntil"], s["complete"]) == (c["version"], c["source"]["lastSuccess"], c["expires"], c["complete"])


@pytest.fixture
def page(db, monkeypatch):
    monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", hours(25).isoformat())
    publisher.seed(db)
    db.execute("UPDATE source SET last_success = ?", (stamp(hours(24)),))
    with TestClient(public, base_url=HOST) as c:
        yield c


ONS, OLD = status.record_id("ons-tus-2024", "2024-11-21"), status.record_id("ons-tus-2024", "")


def test_what_the_page_says(page):
    r = page.get(f"/s/{OLD}")
    assert r.status_code == 200 and r.headers["content-type"].startswith("text/html")
    for words in ("Office for National Statistics", "Changed after this version", "supervisors", "21 November 2024", "Last checked", "31 December 2026", "This label is made by UnfoldIt. Office for National Statistics has not confirmed it."):
        assert words in r.text, words
    now = page.get(f"/s/{ONS}").text
    assert "No later change is known" in now and "Changed after this version" not in now and "2024-11-21" in now
    assert page.get(f"/v1/status/{ONS}").json()["standing"] == "no-change-known"
    hindi = page.get(f"/s/{OLD}?lang=hi").text
    assert '<html lang="hi">' in hindi and "इस संस्करण के बाद बदलाव हुआ" in hindi and "21 नवंबर 2024" in hindi


def test_it_never_says_that_something_is_current(page, db):
    db.execute("UPDATE source SET failures = 3, last_failure = ?", (stamp(hours(25)),))
    t = page.get(f"/s/{ONS}").text
    assert "The source could not be checked" in t and not re.search(r"\b(?:current|up to date|valid document|genuine)\b", t, re.I)


def test_nothing_runs_and_nothing_is_kept_on_the_page(page):
    r = page.get(f"/s/{ONS}")
    assert "<script" not in r.text and "set-cookie" not in r.headers and "default-src 'none'" in r.headers["content-security-policy"] and "script-src" not in r.headers["content-security-policy"]
    assert not re.search(r"""(?:src|action)=["']?(?:https?:)?//""", r.text) and r.headers["x-content-type-options"] == "nosniff"


def test_only_what_a_label_can_do(page, db):
    for q in ("approve=1", "lang=en&next=https://evil.example", "lang=fr", "lang=en&lang=hi", "case=7"):
        r = page.get(f"/s/{ONS}?{q}", follow_redirects=False)
        assert r.status_code == 400 and "Nothing was done" in r.text, q
    assert "Changed after this version" in page.get(f"/s/{OLD}?fbclid=IwAR0x&utm_source=whatsapp").text, "an app that shares a link may add its own words"
    for path in ("/s/abc", f"/s/{'a' * 20}", f"/s/{ONS.upper()}", "/v1/status/" + "b" * 20):
        assert page.get(path).status_code == 404, path
    assert "This number is not known here" in page.get(f"/s/{'a' * 20}").text
    assert [page.request(m, f"/s/{ONS}").status_code for m in ("POST", "PUT", "DELETE")] == [405] * 3


def test_made_up_sources_have_no_public_record(page, db):
    for e in publisher.out(db, "demo-1"):
        if e["simulated"]:
            assert page.get(f"/s/{status.record_id(e['source'], e['revision'])}").status_code == 404


def test_nothing_private_can_be_in_it(page, db):
    staff.add_staff(db, "Asha", {"author"})
    db.execute("INSERT INTO proposal (source, url, kind, author, reason, made_at, due_at) VALUES ('ons-tus-2024', 'https://x.example/secret-draft', 'page-changed', 'Asha', 'not decided', ?, ?)", (stamp(T0), stamp(T0)))
    for path in (f"/s/{OLD}", f"/s/{OLD}/copy", f"/v1/status/{OLD}"):
        t = page.get(path).text
        assert not re.search(r"Asha|secret-draft|not decided|stand[- ]in|Second reviewer|token|127\.0\.0\.1", t), path
    assert set(page.get(f"/v1/status/{OLD}").json()) == {"record", "source", "publisher", "address", "standing", "check", "version", "affected", "changedOn", "lastSuccess", "validUntil", "complete", "madeBy"}


def test_the_copy_runs_out(page, monkeypatch):
    monkeypatch.setenv("UNFOLDIT_STATUS_HOST", HOST)
    r = page.get(f"/s/{OLD}/copy")
    assert "attachment" in r.headers["content-disposition"] and f"unfoldit-status-{OLD}.html" in r.headers["content-disposition"]
    until = hours(25) + timedelta(days=7)
    assert f'data-until="{int(until.timestamp() * 1000)}"' in r.text and "7 January 2027" in r.text and f"{HOST}/s/{OLD}" in r.text
    assert "This copy has run out" in r.text and "<form" not in r.text
    # Only the one small script it came with may run, and it can reach nothing.
    policy = re.search(r'http-equiv="Content-Security-Policy" content="([^"]+)"', r.text)[1]
    assert "default-src 'none'" in policy and re.search(r"script-src 'sha256-[^']+'", policy) and "unsafe" not in policy
    monkeypatch.setenv("UNFOLDIT_STATUS_HOST", "http://127.0.0.1:8765")
    assert "http" not in re.sub(r'http-equiv|https://www\.ons[^"<]*', "", page.get(f"/s/{OLD}/copy").text), "an address that is not public is left out"


@pytest.mark.parametrize(("left", "words"), [(-1000, "run out"), (60_000, "as it was")])
def test_the_copy_marks_itself(left, words):
    page = f"const line={{textContent:'as it was'}};globalThis.document={{body:{{dataset:{{until:String(Date.now()+({left})),expired:'run out'}}}},getElementById:()=>line}};{status.SCRIPT};console.log(line.textContent)"
    assert subprocess.run(["node", "-e", page], capture_output=True, text=True, check=True).stdout.strip() == words


def reports(db):
    return [dict(r) for r in db.execute("SELECT * FROM report ORDER BY id")]


def test_a_report_is_shown_first_and_only_then_sent(page, db):
    text = "The notice moved. Write to asha.k@example.com or +91 98765 43210. My roll number is DU2026PHD0012. New: https://admission.uod.ac.in/n.pdf?token=abc#me on 2026-12-30."
    r = page.post(f"/s/{ONS}/report", data={**FORM, "text": text}, headers=HERE)
    assert r.status_code == 200 and "Nothing was sent yet" in r.text and reports(db) == []
    for gone in ("asha.k", "98765", "DU2026PHD0012", "token=abc", "#me"):
        assert gone not in r.text, gone
    for kept in ("The notice moved", "2026-12-30", "https://admission.uod.ac.in/n.pdf"):
        assert kept in r.text, kept
    # Whoever sends the raw text at once gets it removed all the same.
    r = page.post(f"/s/{ONS}/report", data={**FORM, "text": text, "step": "send"}, headers=HERE)
    assert r.status_code == 200 and "A person will look at it" in r.text
    one = reports(db)[0]
    assert (one["source"], one["version"], one["kind"], one["state"]) == ("ons-tus-2024", "2024-11-21", "newer", "open") and "98765" not in one["text"] and "[removed]" in one["text"]
    assert set(one) == {"id", "source", "version", "kind", "text", "state", "made_at", "closed_by", "reason", "closed_at"}, "no address and no name of the sender"


def test_a_report_changes_nothing_public(page, db):
    before = [[tuple(r) for r in db.execute(f"SELECT * FROM {t}")] for t in ("event", "proposal", "source", "version")]
    shown = page.get(f"/s/{ONS}").text
    page.post(f"/s/{ONS}/report", data={**FORM, "step": "send"}, headers=HERE)
    assert len(reports(db)) == 1 and page.get(f"/s/{ONS}").text == shown
    assert before == [[tuple(r) for r in db.execute(f"SELECT * FROM {t}")] for t in ("event", "proposal", "source", "version")]


def test_words_in_a_report_stay_words(page):
    t = page.post(f"/s/{ONS}/report", data={**FORM, "text": '"><script>alert(1)</script><img src=x>'}, headers=HERE).text
    assert "<script" not in t and "<img" not in t and "&lt;script&gt;" in t


def test_what_is_refused(page, db):
    url = f"/s/{ONS}/report"
    for origin in ({}, {"Origin": "https://evil.example"}, {"Origin": "null"}):
        assert page.post(url, data={**FORM, "step": "send"}, headers=origin).status_code == 403
    for bad in ({"what": "publish"}, {"text": ""}, {"text": "  "}, {"text": "x" * 501}, {"step": "approve"}, {"lang": "fr"}, {"release": "x"}):
        assert page.post(url, data={**FORM, "step": "send", **bad}, headers=HERE).status_code == 422, bad
    assert page.post(url, content=b"text=" + b"x" * 20000, headers={**HERE, "Content-Type": "application/x-www-form-urlencoded"}).status_code == 413
    assert page.post(url, json=FORM, headers=HERE).status_code == 415
    assert page.post(f"/s/{'a' * 20}/report", data={**FORM, "step": "send"}, headers=HERE).status_code == 404
    assert reports(db) == []


def test_many_reports(page, db):
    send = lambda text: page.post(f"/s/{ONS}/report", data={**FORM, "text": text, "step": "send"}, headers=HERE).status_code
    assert [send("the same words") for _ in range(5)] == [200] * 5 and len(reports(db)) == 1, "the same words count once"
    codes = [send(f"report {'abcdefghijklmnopqrstuvwxyz'[n]}") for n in range(status.OPEN_EACH + 2)]
    assert codes.count(200) == status.OPEN_EACH - 1 and codes[-1] == 429 and len(reports(db)) == status.OPEN_EACH


def test_staff_read_and_close_them(page, db, tmp_path, monkeypatch):
    page.post(f"/s/{ONS}/report", data={**FORM, "step": "send"}, headers=HERE)
    monkeypatch.setenv("UNFOLDIT_FEED_KEY", str(tmp_path / "feed-k1.pem"))
    new_key(tmp_path / "feed-k1.pem")
    here = {"Origin": "http://127.0.0.1:8766"}
    with TestClient(desk, base_url="http://127.0.0.1:8766") as c:
        assert c.get("/staff/reports").status_code == 401
        who = {}
        for name, roles in {"Asha": {"author", "publisher"}, "Bela": {"reviewer"}}.items():
            who[name] = {**here, "Cookie": f"review={c.post('/staff/session', json={'token': staff.add_staff(db, name, roles)}, headers=here).cookies['review']}"}
            c.cookies.clear()
        one = c.get("/staff/reports", headers=who["Asha"]).json()["reports"][0]
        assert (one["text"], one["kind"], one["sourceTitle"][:8]) == (FORM["text"], "newer", "Time use")
        close = lambda name, **over: c.post(f"/staff/reports/{one['id']}/close", json={"reason": "already known", **over}, headers=who[name]).status_code
        assert close("Asha") == 403 and close("Bela", reason="") == 422 and close("Bela") == 200 and close("Bela") == 409
        assert c.get("/staff/reports", headers=who["Asha"]).json()["reports"] == []
    assert (reports(db)[0]["state"], reports(db)[0]["closed_by"]) == ("closed", "Bela")
    assert page.get("/staff/reports").status_code == 404

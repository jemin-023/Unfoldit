import json
from pathlib import Path

from conftest import ONS_NOW, ONS_V1, T0, hours, source_of
from test_staff import desk  # noqa: F401  the same page, with two people and one real change

from app.agent import notices
from app.agent.model import ModelError
from app.agent.prices import load_prices
from app.agent.purse import Purse
from app.watcher import check_source

CASES = json.loads((Path(__file__).resolve().parents[3] / "packages/fixtures/agents/check-cases.json").read_text(encoding="utf-8"))


class Model:
    def __init__(self, fields=(), failure=None):
        self.fields, self.failure, self.wires = fields, failure, []

    def request(self, endpoint, body):
        self.wires.append(body)
        if self.failure:
            raise self.failure
        rows = json.loads(body["messages"][1]["content"].split("\n")[1])["rows"]
        at = {name: cell["alias"] for row in rows for cell in row["cells"] for name, raw in self.fields if raw in cell["text"]}
        record = {"schema": "paper-1", "kind": "notice", "language": "en", "title": None, "issuer": None, "tables": [], "duties": [], "sums": [], "unclear": [],
                  "fields": [{"id": f"f{n}", "label": name, "kind": "percent", "raw": raw, "at": [at.get(name, "p1.1")]} for n, (name, raw) in enumerate(self.fields, 1)]}
        return {"choices": [{"message": {"content": json.dumps(record)}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 900, "completion_tokens": 200}}


def reader(model, tmp_path, **ceilings):
    return notices.reader(model, Purse(tmp_path / "purse.db", **ceilings), load_prices(""))


def test_the_check_is_the_one_of_the_phone():
    for case in CASES:
        assert notices.stands(case["raw"], case["line"]) is case["stands"], case


def test_a_changed_notice_is_read_once_and_only_where_it_changed(desk, db, tmp_path):  # noqa: F811
    c, people, id = desk
    page = f"/staff/proposals/{id}"
    assert c.get(page, headers=people["Asha"]).json()["readByAi"] == []
    model = Model([("supervisors", "65%"), ("invented", "97%")])
    read = reader(model, tmp_path)
    assert "read once by AI, 900 tokens in, 200 out" in read(db, hours(25))[0]
    assert read(db, hours(26)) == [] and len(model.wires) == 1
    # However many people or phones look, nothing is read again.
    for _ in range(20):
        seen = c.get(page, headers=people["Bela"]).json()
    assert [(x["label"], x["raw"]) for x in seen["readByAi"]] == [("supervisors", "65%")] and len(model.wires) == 1
    sent = json.loads(model.wires[0]["messages"][1]["content"].split("\n")[1])["rows"]
    whole = db.execute("SELECT text FROM version WHERE text IS NOT NULL ORDER BY id DESC").fetchone()[0].splitlines()
    assert 0 < len(sent) <= notices.LINES < len(whole) and seen["release"] is None and "value" not in seen["suggested"]


def test_without_money_or_after_a_failure_the_page_works_as_before(desk, db, tmp_path):  # noqa: F811
    c, people, id = desk
    for model, ceilings in ((Model(), {"total": 1}), (Model(failure=ModelError("busy", unpaid=True)), {}), (Model(failure=ModelError("unclear")), {}), (Model(failure=RuntimeError()), {})):
        read = reader(model, tmp_path, **ceilings)
        assert "tried again later" in read(db, hours(25))[0]
        # The worker comes round every few seconds. That must not cost anything.
        tried = len(model.wires)
        assert read(db, hours(25.5)) == [] and len(model.wires) == tried
        assert read(db, hours(26)) != [] and read(db, hours(27)) == [] and read(db, hours(28)) != []
        # A new start of the worker does not forget it either.
        assert reader(model, tmp_path, **ceilings)(db, hours(29)) == []
        db.execute("DELETE FROM reading_wait")
    assert c.get(f"/staff/proposals/{id}", headers=people["Asha"]).json()["readByAi"] == []
    assert notices.from_settings() is None


def test_made_up_sources_are_never_sent(db, site, tmp_path):
    ons = source_of(db, "ons-tus-2024")
    site.pages |= {ons.url: ONS_V1, f"{ons.url}/previous/v1": ONS_V1}
    check_source(db, ons, site, T0)
    site.pages[ons.url] = ONS_NOW
    check_source(db, ons, site, hours(24))
    db.execute("UPDATE source SET bundle = 'demo-1'")
    model = Model()
    assert reader(model, tmp_path)(db, hours(25)) == [] and not model.wires


def test_a_long_hindi_notice_fits_under_the_ceiling_of_one_call_in_january(tmp_path, monkeypatch):
    monkeypatch.setattr(notices, "today", lambda: "2027-01-02")
    model = Model()
    got = notices.read_one([], ["छात्रों को शुल्क देना है। " * 30] * 80, model, Purse(tmp_path / "purse.db"), load_prices(""), notices.DEFAULT_MODEL, "d" * 64)
    assert got and len(model.wires) == 1

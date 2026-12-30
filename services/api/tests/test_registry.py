import json
import re

import pytest
from conftest import ONS_NOW, ONS_V1

from app.registry import REGISTRY, load_registry


def rows(db):
    return [tuple(r) for r in db.execute("SELECT * FROM source ORDER BY id")]


def test_every_source_names_its_hosts(db, tmp_path):
    entries = json.loads(REGISTRY.read_text(encoding="utf-8"))
    for change in ({"url": "https://other.example/"}, {"url": "http://admission.uod.ac.in/"}, {"hosts": []}):
        bad = tmp_path / "bad.json"
        bad.write_text(json.dumps([{**entries[2], **change}]), encoding="utf-8")
        with pytest.raises(ValueError):
            load_registry(db, bad)


def test_the_registry_loads_twice_without_change(db):
    before = rows(db)
    load_registry(db)
    assert rows(db) == before and len(before) == 3


def test_article_and_dataset_are_two_sources(db):
    about = {r["id"]: json.loads(r["about"]) for r in db.execute("SELECT id, about FROM source")}
    assert about["ons-tus-2024"]["cites"] == ["ons-tus-dataset"] and about["ons-tus-dataset"]["cites"] == []


def test_fixture_pair_is_real():
    old, new = (" ".join(re.sub(r"<[^>]*>", " ", b.decode()).split()) for b in (ONS_V1, ONS_NOW))
    assert "supervisors stated that 62% of time" in old and "supervisors stated that 65%" not in old
    assert "For example, supervisors stated that 65% of time" in new

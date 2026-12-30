"""Run explicitly with pytest -s tests/ons_replay.py after installing workspace dependencies."""
import hashlib
import json
import subprocess
from pathlib import Path

import pytest
from conftest import ONS_NOW, ONS_V1, source_of
from fastapi.testclient import TestClient
from test_staff import FORM, act, desk  # noqa: F401

from app import publisher
from app.main import app as public
from app.signing import load_key


@pytest.fixture(autouse=True)
def before_correction(monkeypatch):
    """Use an empty public seed in this replay instead of the packaged correction."""
    load = publisher._load

    def seed_file(name):
        data = load(name)
        bundles = data["bundles"] if name == "feed.json" else data
        bundles["public-1"] = []
        return data

    monkeypatch.setattr(publisher, "_load", seed_file)


@pytest.mark.parametrize("brief", ["ons-brief.json", "ons-committee-brief.json"])
def test_ons_historical_replay(desk, db, brief):
    root = Path(__file__).resolve().parents[3]
    inventory = json.loads((root / "packages/fixtures/records/sources.json").read_text(encoding="utf-8"))
    sources = {entry["id"]: entry for entry in inventory}
    ons = source_of(db, "ons-tus-2024")
    for source_id, url, body in (
        ("ons-2024-page-v1", f"{ons.url}/previous/v1", ONS_V1),
        ("ons-2024-page", ons.url, ONS_NOW),
    ):
        source = sources[source_id]
        assert source["url"] == url and source["origin"] == "downloaded"
        assert hashlib.sha256(body).hexdigest() == source["sha256"]
        print(f"{url}  {source['sha256']}", flush=True)

    staff, people, proposal = desk
    change = staff.get(f"/staff/proposals/{proposal}", headers=people["Bela"]).json()
    assert any(line["sign"] == "-" and "supervisors stated that 62%" in line["text"] for line in change["difference"])
    assert any(line["sign"] == "+" and "supervisors stated that 65%" in line["text"] for line in change["difference"])

    bundle = "/v1/bundles/public-1"
    page = f"{bundle}/events?after=0&limit=20"
    with TestClient(public) as phone:
        assert phone.get(page).json()["events"] == []
        form = {**FORM, "published": "2024-11-21", "title": "ONS time use correction"}
        assert act(desk, "Asha", "write", 1, form).status_code == 200
        assert act(desk, "Asha", "approve", 2).status_code == 403
        assert act(desk, "Bela", "approve", 2).status_code == 200
        assert phone.get(page).json()["events"] == []
        assert act(desk, "Cyra", "publish", 3).status_code == 200

        def response(path):
            result = phone.get(path)
            assert result.status_code == 200, path
            return result.text

        manifest_path = f"{bundle}/manifest"
        manifest_body = response(manifest_path)
        manifest = json.loads(json.loads(manifest_body)["text"])
        page_body = response(page)
        events = json.loads(page_body)["events"]
        assert len(events) == 1 and events[0]["simulated"] is False
        assert [row[0] for row in db.execute("SELECT action FROM staff_action")] == ["write", "approve", "publish"]
        directory = f"/v1/directories/{manifest['directory']}"
        release = f"/v1/releases/{events[0]['release']}"
        responses = {manifest_path: manifest_body, page: page_body, directory: response(directory), release: response(release)}
        payload = {"responses": responses, "publicKey": load_key().public(), "clock": manifest["made"]}

    subprocess.run(
        ["node", "apps/mobile/test/ons-replay.mjs", brief],
        cwd=root,
        input=json.dumps(payload).encode(),
        timeout=30,
        check=True,
    )

"""The test publisher can never touch the real list."""

import subprocess
import sys
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest

from app import publisher
from app.db import open_db
from app.registry import REGISTRY, load_registry
from app.worker import prepare

API = Path(__file__).resolve().parents[1]


def test_the_real_list_is_never_signed_from_the_future(tmp_path, monkeypatch):
    db = open_db(tmp_path / "t.db")
    monkeypatch.setattr(publisher, "now", lambda: datetime.now(UTC) + timedelta(days=700))
    with pytest.raises(ValueError, match="future"):
        prepare(db)


def test_a_test_source_and_a_real_one_never_share_a_file(tmp_path):
    db = open_db(tmp_path / "t.db")
    load_registry(db, REGISTRY.with_name("registry.two-year.json"))
    assert {r[0] for r in db.execute("SELECT bundle FROM source")} == {"test-1"}
    mixed = tmp_path / "mixed.json"
    mixed.write_text(REGISTRY.read_text(encoding="utf-8").replace("https://www.ons.gov.uk", "http://www.ons.gov.uk"), encoding="utf-8")
    with pytest.raises(ValueError):
        load_registry(db, mixed)


@pytest.mark.parametrize(("bundles", "folder"), [("public-1", True), ("test-1,public-1", True), ("test-1", False)])
def test_only_the_test_list_by_itself_and_in_its_own_folder(tmp_path, bundles, folder):
    env = {"PATH": "/usr/bin:/bin", "UNFOLDIT_BUNDLES": bundles, **({"UNFOLDIT_API_DATA": str(tmp_path)} if folder else {})}
    r = subprocess.run([sys.executable, "-c", "import app.publisher"], cwd=API, env=env, capture_output=True, text=True, timeout=30)
    assert r.returncode != 0 and "UNFOLDIT_BUNDLES" in r.stderr

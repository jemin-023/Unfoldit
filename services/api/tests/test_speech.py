import hashlib
import json
import logging
import shutil

import pytest
from fastapi.testclient import TestClient

from app import speech
from app.main import app

client = TestClient(app)
PAGE, COVERED, ONS, HARBOUR = "du-2026-12-15", "du-2026-12-15.covered", "ons-tus-2024.2024-11-21", "harbour-2025.withdrawn"
SOUND = b"ID3" + b"x" * 900
SECRET_TEXT = "मेरा बनावटी निजी लेख, made up, forty-one"


@pytest.fixture(autouse=True)
def place(tmp_path, monkeypatch):
    """A copy of the script with stand-in sounds, and a database of its own."""
    folder = tmp_path / "speech"
    (folder / "audio").mkdir(parents=True)
    for name in ("public-script.json", "withdrawn.json"):
        shutil.copy(speech.SPEECH / name, folder / name)
    entries = json.loads((folder / "public-script.json").read_text(encoding="utf-8"))["entries"]
    (folder / "audio" / "a.mp3").write_bytes(SOUND)
    put(folder, "recordings.json", {"recordings": [{"id": e["id"], "scriptDigest": e["scriptDigest"], "file": "a.mp3", "soundDigest": hashlib.sha256(SOUND).hexdigest()} for e in entries]})
    monkeypatch.setattr(speech, "SPEECH", folder)
    monkeypatch.setenv("UNFOLDIT_API_DATA", str(tmp_path / "data"))
    monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", "2026-12-30T00:00:00Z")
    yield folder
    app.state.private_stand_in = None


def put(folder, name, value):
    (folder / name).write_text(json.dumps(value), encoding="utf-8")


def someone():
    return {"X-Installation": client.post("/v1/installations").json()["token"]}


def ask(release, line, who=None, **params):
    return client.get(f"/v1/releases/{release}/speech/{line}", params={"language": "en"} | params, headers=who or someone())


def test_approved_lines_only():
    for release, line in [(PAGE, "15"), (COVERED, "15"), (ONS, "note"), (HARBOUR, "note")]:
        r = ask(release, line)
        assert (r.status_code, r.content, r.headers["content-type"]) == (200, SOUND, "audio/mpeg")
    for release, line in [(PAGE, "3"), (COVERED, "9"), ("other", "note"), (PAGE, "note"), (PAGE, "covered.15"), (ONS, "say%20this")]:
        assert ask(release, line).status_code == 404
    assert ask(PAGE, "15", language="fr").status_code == 422
    assert ask(PAGE, "15", text="say this").status_code == 422


def test_no_recording_a_changed_script_or_a_changed_sound(place):
    all_of = json.loads((place / "recordings.json").read_text())["recordings"]
    (place / "audio" / "a.mp3").write_bytes(SOUND + b"y")
    assert ask(PAGE, "15").status_code == 404
    (place / "audio" / "a.mp3").write_bytes(SOUND)
    put(place, "recordings.json", {"recordings": [r | {"scriptDigest": "0" * 64} for r in all_of]})
    assert ask(PAGE, "15").status_code == 404
    put(place, "recordings.json", {"recordings": []})
    assert ask(PAGE, "15").status_code == 404


def test_withdrawn(place):
    put(place, "withdrawn.json", {"sources": [PAGE, "harbour-2025"], "releases": [ONS]})
    assert [ask(PAGE, "15").status_code, ask(COVERED, "15").status_code, ask(ONS, "note").status_code, ask(HARBOUR, "note").status_code] == [410, 410, 410, 200]


def test_a_note_that_is_not_out_yet(monkeypatch):
    monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", "2024-11-20T00:00:00Z")
    assert ask(ONS, "note").status_code == 410


def test_each_installation_has_its_own_limit(monkeypatch):
    monkeypatch.setattr(speech, "PUBLIC_LIMIT", 3)
    one, two = someone(), someone()
    assert [ask(PAGE, "15", one).status_code for _ in range(5)] == [200, 200, 200, 429, 429]
    assert ask(PAGE, "15", two).status_code == 200
    assert ask(PAGE, "15", {"X-Installation": "guess"}).status_code == 401
    monkeypatch.setattr(speech, "NEW_INSTALLATIONS", 2)
    assert client.post("/v1/installations").status_code == 429


# Private speech, with a stand-in and made-up text only.


class StandIn:
    stand_in = True

    def __init__(self, fails=False):
        self.got, self.fails = [], fails

    def speak(self, language, text):
        self.got.append((language, text))
        if self.fails:
            raise TimeoutError(text)
        return SOUND


def consent(who, text=SECRET_TEXT, language="hi", revision="7"):
    return client.post("/v1/private-speech/consents", headers=who, json={"text": text, "language": language, "revision": revision})


def speak(who, name, text=SECRET_TEXT, language="hi", revision="7"):
    return client.post("/v1/private-speech", headers=who, json={"consent": name, "text": text, "language": language, "revision": revision})


def test_disabled_before_the_text_is_read(monkeypatch):
    monkeypatch.setenv("UNFOLDIT_PRIVATE_SPEECH", "1")

    async def body(*_):
        pytest.fail("the text was read")

    monkeypatch.setattr("starlette.requests.Request.body", body)
    monkeypatch.setattr("starlette.requests.Request.stream", body)
    who = someone()
    for r in (client.post("/v1/private-speech", content=SECRET_TEXT.encode()), speak(who, "x"), consent(who), client.delete("/v1/private-speech/consents/x")):
        assert (r.status_code, r.json()) == (403, {"detail": "disabled"})


def test_the_real_client_cannot_be_put_in():
    from app.sarvam import Sarvam

    def transport(*_):
        pytest.fail("sent")

    app.state.private_stand_in = Sarvam("k", transport)
    assert speak(someone(), "x").status_code == 403
    assert "sarvam" not in {n for n in dir(speech) if "sarvam" in n.lower()}


def test_with_consent_exactly_this_text_once():
    voice = app.state.private_stand_in = StandIn()
    who = someone()
    name = consent(who).json()["consent"]
    r = speak(who, name)
    assert (r.status_code, r.content, r.headers["cache-control"]) == (200, SOUND, "no-store")
    assert speak(who, name).status_code == 403  # used
    assert voice.got == [("hi", SECRET_TEXT)]


def test_without_the_very_same_consent_nothing_is_sent(monkeypatch):
    voice = app.state.private_stand_in = StandIn()
    who, other = someone(), someone()
    name = consent(who).json()["consent"]
    refused = [speak(who, "none"), speak(other, name), speak(who, name, text=SECRET_TEXT + " "), speak(who, name, language="en"), speak(who, name, revision="8"), speak({}, name)]
    assert [r.status_code for r in refused] == [403, 403, 403, 403, 403, 401]
    cancelled = consent(who).json()["consent"]
    assert client.delete(f"/v1/private-speech/consents/{cancelled}", headers=other).status_code == 204  # not theirs, so it changes nothing
    assert client.delete(f"/v1/private-speech/consents/{cancelled}", headers=who).status_code == 204
    assert speak(who, cancelled).status_code == 403
    monkeypatch.setattr(speech, "CONSENT_SECONDS", -1)
    assert speak(who, consent(who).json()["consent"]).status_code == 403
    assert voice.got == []
    assert speak(who, name).status_code == 200  # the first one was still good


def test_after_a_timeout_there_is_no_second_try():
    voice = app.state.private_stand_in = StandIn(fails=True)
    who = someone()
    name = consent(who).json()["consent"]
    r = speak(who, name)
    assert (r.status_code, r.json()["detail"]) == (504, "unclear, not tried again")
    assert speak(who, name).status_code == 403
    assert len(voice.got) == 1


def test_the_text_stays_nowhere(tmp_path, caplog, capfd):
    caplog.set_level(logging.DEBUG)
    who = someone()
    for voice in (StandIn(), StandIn(fails=True)):
        app.state.private_stand_in = voice
        speak(who, consent(who).json()["consent"])
    broken = client.post("/v1/private-speech", headers=who, json={"text": SECRET_TEXT})
    assert broken.status_code == 422 and "made up" not in broken.text
    out = capfd.readouterr()
    parts = [SECRET_TEXT.encode(), "मेरा बनावटी".encode(), b"forty-one", hashlib.sha256(SECRET_TEXT.encode()).hexdigest().encode(), who["X-Installation"].encode()]
    kept = [p.read_bytes() for p in tmp_path.rglob("*") if p.is_file()] + [caplog.text.encode(), out.out.encode(), out.err.encode()]
    assert len(kept) > 5
    for part in parts:
        assert not any(part in k for k in kept)

import base64
import io
import json
from urllib.error import HTTPError

import pytest
from fastapi.testclient import TestClient

from app.agent.model import CONTRACT, ModelError, SarvamModel
from app.agent.purse import Purse
from app.agent.senses import PAGE, SarvamSenses, lines_of, seconds_of
from app.agent_main import create_app

JPEG = b"\xff\xd8\xff" + b"0" * 40


def wav(seconds, rate=16000):
    data = b"\0\0" * int(seconds * rate)
    head = b"RIFF" + (36 + len(data)).to_bytes(4, "little") + b"WAVEfmt " + (16).to_bytes(4, "little") + (1).to_bytes(2, "little") * 2
    return head + rate.to_bytes(4, "little") + (rate * 2).to_bytes(4, "little") + (2).to_bytes(2, "little") + (16).to_bytes(2, "little") + b"data" + len(data).to_bytes(4, "little") + data


class Senses:
    def __init__(self, failure=None):
        self.calls, self.failure = [], failure

    def _do(self, *call):
        self.calls.append(call)
        if self.failure:
            raise self.failure
        return call[0]

    def look(self, picture, language): return [{"text": self._do("look", language), "box": [0, 0, 1, 1]}]
    def hear(self, sound, language): return self._do("hear", language)
    def speak(self, text, language): return self._do("speak", text, language)


def setup(tmp_path, private=False, **more):
    senses = Senses(**more)
    client = TestClient(create_app(model=object(), purse=Purse(tmp_path / "purse.db"), signing_key=b"x" * 32, private=private, enabled=True, senses=senses))
    auth = {"Authorization": "Bearer " + client.post("/v1/agent/installations").json()["token"]}
    base = {"contract": CONTRACT["version"], "run": client.post("/v1/agent/runs", headers=auth).json()["run"], "private": False, "language": "hi"}
    return senses, lambda path, **fields: client.post("/v1/agent/" + path, json={**base, **fields}, headers=auth), client


def spent(tmp_path):
    import sqlite3
    row = sqlite3.connect(tmp_path / "purse.db").execute("SELECT used FROM counter WHERE id = 'total'").fetchone()
    return row[0] if row else 0


def test_a_page_a_question_and_an_answer_are_paid_and_not_kept(tmp_path):
    senses, post, client = setup(tmp_path)
    assert client.get("/v1/agent/status").json()["senses"] is True
    assert post("look", picture=base64.b64encode(JPEG).decode()).json()["lines"][0]["text"] == "look"
    assert spent(tmp_path) == PAGE == 59_000
    assert post("hear", sound=base64.b64encode(wav(6)).decode()).json()["text"] == "hear"
    assert spent(tmp_path) == PAGE + 5_782
    assert post("speak", text="नमस्ते").json()["sound"] == "speak"
    assert "नमस्ते".encode() not in (tmp_path / "purse.db").read_bytes()


def test_private_and_misshapen_requests_reach_nobody(tmp_path):
    senses, post, _ = setup(tmp_path)
    good = base64.b64encode(JPEG).decode()
    assert post("look", picture=good, private=True).status_code == 403
    assert [post("look", picture=x).status_code for x in ("%%%", base64.b64encode(b"GIF89a").decode(), 7, "")] == [400] * 4
    assert [post("hear", sound=base64.b64encode(x).decode()).status_code for x in (wav(0.1), wav(1, 8000), wav(31), b"RIFF")] == [400, 400, 413, 400]
    assert [post("speak", text=x).status_code for x in ("", " ", "a" * 901, None)] == [400] * 4
    assert post("speak", text="a", language="fr").status_code == 400
    assert senses.calls == [] and spent(tmp_path) == 0


@pytest.mark.parametrize(("unpaid", "booked"), [(True, 0), (False, PAGE)])
def test_a_failure_is_given_back_only_if_it_surely_cost_nothing(tmp_path, unpaid, booked):
    _, post, _ = setup(tmp_path, failure=ModelError("busy", unpaid=unpaid))
    assert post("look", picture=base64.b64encode(JPEG).decode()).status_code == 503
    assert spent(tmp_path) == booked


def test_blocks_become_lines_with_a_place():
    page = {"blocks": [
        {"reading_order": 2, "text": "<table><tr><td>Tea</td><td>₹40</td></tr><tr><td>Total</td><td>₹140</td></tr></table>", "bbox_norm": [0.1, 0.5, 0.9, 0.7]},
        {"reading_order": 1, "text": "# Cafe\n\n**Paid** &amp; closed", "bbox_norm": [0.1, 0.1, 0.5, 0.3]},
    ]}
    lines = lines_of({"documents": [{"pages": [page]}]})
    assert [x["text"] for x in lines] == ["Cafe", "Paid & closed", "Tea ₹40", "Total ₹140"]
    assert lines[1]["box"] == [0.1, 0.2, 0.4, 0.1] and lines[3]["box"] == [0.1, 0.6, 0.8, 0.1]
    assert seconds_of(wav(2)) == 2


class Opener:
    """The first key is empty, the second works."""
    def __init__(self, answer): self.keys, self.answer = [], answer

    def open(self, request, timeout):
        self.keys.append(request.get_header("Api-subscription-key"))
        if self.keys[-1] == "one":
            raise HTTPError(request.full_url, 402, "", {}, io.BytesIO(b"{}"))
        return io.BytesIO(json.dumps(self.answer).encode())


def test_an_empty_key_hands_over_to_the_other_one_and_never_back():
    opener = Opener({"audios": ["QQ=="]})
    senses = SarvamSenses("one", spare="two", opener=opener)
    assert [senses.speak("a", "en"), senses.speak("b", "en")] == ["QQ==", "QQ=="]
    assert opener.keys == ["one", "two", "two"]
    opener = Opener({"ok": 1})
    model = SarvamModel("one", spare="two", opener=opener)
    assert model.request("/systemone", {}) == {"ok": 1} and opener.keys == ["one", "two"]
    alone = Opener({})
    with pytest.raises(ModelError) as failure:
        SarvamModel("one", opener=alone).request("/systemone", {})
    assert failure.value.code == "off" and failure.value.unpaid


def test_two_keys_share_the_agents(monkeypatch, tmp_path):
    from app import agent_main
    monkeypatch.setenv("SARVAM_API_KEY", "one")
    monkeypatch.setenv("SARVAM_READING_KEY", "two")
    settings = agent_main.agent_settings(purse=Purse(tmp_path / "p.db"), signing_key=b"x" * 32, enabled=True)
    assert [x._key for x in (settings.model, settings.reader, settings.senses)] == ["one", "two", "two"]
    monkeypatch.delenv("SARVAM_READING_KEY")
    settings = agent_main.agent_settings(purse=Purse(tmp_path / "p.db"), signing_key=b"x" * 32, enabled=True)
    assert [x._key for x in (settings.model, settings.reader, settings.senses)] == ["one"] * 3

import base64
import importlib.util
import json
from pathlib import Path

import pytest

from app.sarvam import UNIT, Busy, Clip, Ledger, OverBudget, Refused, Sarvam, Unclear, buy, over_the_network

spec = importlib.util.spec_from_file_location("make_recordings", Path(__file__).resolve().parents[3] / "scripts" / "make-recordings.py")
make = importlib.util.module_from_spec(spec)
spec.loader.exec_module(make)

KEY = "made-up-key-for-tests"
CLIP = Clip("A public line.", "en", "aparna_en_edtech")


def mp3(n=0) -> bytes:
    return b"ID3" + bytes([n % 256]) * 800


def ok(n=0):
    return 200, {}, json.dumps({"request_id": "r", "audios": [base64.b64encode(mp3(n)).decode()]}).encode()


def error(status, code="x", headers=None):
    return status, headers or {}, json.dumps({"error": {"request_id": "r", "message": f"secret {KEY}", "code": code}}).encode()


class Line:
    """Stands in for the network. It never leaves this PC."""

    def __init__(self, *answers):
        self.answers, self.sent = list(answers), []

    def __call__(self, body, key):
        self.sent.append(body)
        a = self.answers.pop(0) if self.answers else ok(len(self.sent))
        if isinstance(a, Exception):
            raise a
        return a


@pytest.fixture
def ledger(tmp_path):
    with Ledger(tmp_path / "spend" / "ledger.jsonl") as one:
        yield one


def test_everything_is_named(ledger):
    line = Line()
    buy(Sarvam(KEY, line), ledger, "a", CLIP)
    assert line.sent[0] == {"text": "A public line.", "language_code": "en-IN", "speaker": "aparna_en_edtech", "model": "bulbul:v4-flash", "pace": 1.0, "temperature": 0.3, "speech_sample_rate": 24000, "output_audio_codec": "mp3", "enable_preprocessing": False}
    assert ledger.spent() == 14 * 2 * 118


@pytest.mark.parametrize(("status", "code"), [(400, "invalid_request_error"), (402, "insufficient_quota_error"), (403, "invalid_api_key_error"), (404, "not_found_error"), (422, "unprocessable_entity_error"), (429, "seat_budget_exhausted_error"), (302, "")])
def test_these_stop_at_once_and_cost_nothing(ledger, status, code):
    line = Line(error(status, code))
    with pytest.raises(Refused) as e:
        buy(Sarvam(KEY, line), ledger, "a", CLIP, sleep=lambda s: pytest.fail("waited"))
    assert (len(line.sent), ledger.spent()) == (1, 0)
    assert KEY not in str(e.value) and "secret" not in str(e.value)


@pytest.mark.parametrize("status", [429, 500, 502, 503])
def test_short_failures_are_tried_again_a_few_times(ledger, status):
    waits = []
    line = Line(error(status, "rate_limit_exceeded_error", {"retry-after": "7"}), error(status))
    assert buy(Sarvam(KEY, line), ledger, "a", CLIP, sleep=waits.append) == mp3(3)
    assert waits == [7, 4]
    line = Line(*[error(status)] * 9)
    with pytest.raises(Busy):
        buy(Sarvam(KEY, line), ledger, "a", CLIP, sleep=waits.append)
    assert len(line.sent) == 3


def test_a_very_long_wait_stops(ledger):
    line = Line(error(429, "x", {"Retry-After": "3600"}))
    with pytest.raises(Busy):
        buy(Sarvam(KEY, line), ledger, "a", CLIP, sleep=lambda s: pytest.fail("waited"))
    assert len(line.sent) == 1


@pytest.mark.parametrize("answer", [Unclear("x"), KeyboardInterrupt(), (504, {}, b""), (200, {}, b"{}"), (200, {}, b'{"audios": ["AAAA"]}')])
def test_unclear_is_never_repeated_and_counts_as_paid(ledger, answer):
    line = Line()
    line.answers = [answer]
    line.__class__.__call__  # noqa: B018
    if isinstance(answer, KeyboardInterrupt):
        def transport(body, key):
            line.sent.append(body)
            raise answer
    else:
        transport = line
    with pytest.raises((Unclear, KeyboardInterrupt)):
        buy(Sarvam(KEY, transport), ledger, "a", CLIP)
    assert (len(line.sent), ledger.spent(), ledger.unclear()) == (1, CLIP.cost(), {"a"})


def test_a_broken_connection_is_unclear_and_no_connection_is_not(monkeypatch):
    import socket
    import urllib.error

    class Opener:
        def __init__(self, e):
            self.e = e

        def open(self, *_, **__):
            raise self.e

    for e, kind in [(TimeoutError(), Unclear), (urllib.error.URLError(TimeoutError()), Unclear), (ConnectionResetError(), Unclear), (urllib.error.URLError(socket.gaierror()), Refused), (urllib.error.URLError(ConnectionRefusedError()), Refused)]:
        monkeypatch.setattr("urllib.request.build_opener", lambda *_, e=e: Opener(e))
        with pytest.raises(kind):
            over_the_network({}, KEY)


def test_the_ceiling_holds_before_the_call_and_after_a_restart(tmp_path):
    path, clip, line = tmp_path / "l.jsonl", Clip("x" * 2500, "en", "v"), Line()
    made = 0
    for _ in range(3):  # three runs share one list
        with Ledger(path) as one, pytest.raises(OverBudget):
            while True:
                buy(Sarvam(KEY, line), one, f"e{made}", clip)
                made += 1
    assert (made, len(line.sent)) == (8, 8)  # 8 x 5.90 = 47.20, and the ninth would be 53.10
    with Ledger(path) as one:
        assert one.spent() <= 50 * UNIT
        buy(Sarvam(KEY, line), one, "small", CLIP)


def test_an_attempt_that_never_ended_counts(tmp_path):
    path = tmp_path / "l.jsonl"
    with Ledger(path) as one:
        one.reserve("a", CLIP)
    with Ledger(path) as one:
        assert (one.spent(), one.unclear()) == (CLIP.cost(), {"a"})


def test_only_one_run_at_a_time_and_no_buying_without_the_list(tmp_path):
    path = tmp_path / "l.jsonl"
    with Ledger(path), pytest.raises(OverBudget), Ledger(path):
        pass
    with pytest.raises(OverBudget), Ledger(tmp_path / "gone.jsonl", recordings_exist=True):
        pass


@pytest.fixture
def work(tmp_path):
    speech = tmp_path / "speech"  # the real folder has approved recordings, and those must not decide anything here
    speech.mkdir()
    (speech / "public-script.json").write_bytes((make.SPEECH / "public-script.json").read_bytes())
    w = make.Work(api=tmp_path, speech=speech, say=lambda s: w.said.append(s))
    w.said = []
    yes = {"answer": "yes", "words": "Yes", "on": "2026-12-30"}
    make.write(tmp_path / "spend" / "before-first-call.json", {"amendment": yes, "retention": yes})
    make.write(tmp_path / "made" / "voices.json", {"en": "aparna_en_edtech", "hi": "aparna_hi_customer"})
    return w


def test_nothing_is_sent_before_both_answers(work, tmp_path):
    line = Line()
    for missing in ("amendment", "retention"):
        answers = {"amendment": {"answer": "yes", "words": "Yes", "on": "x"}, "retention": {"answer": "yes", "words": "Yes", "on": "x"}}
        answers[missing]["answer"] = "no"
        make.write(tmp_path / "spend" / "before-first-call.json", answers)
        for what in ("samples", "lines"):
            with pytest.raises(Refused):
                work.run(what, set(), lambda: Sarvam(KEY, line))
    assert line.sent == []


def test_each_text_once_and_only_what_is_missing(work, tmp_path):
    line = Line()
    assert work.run("lines", set(), lambda: Sarvam(KEY, line)) == 34
    assert work.run("lines", set(), lambda: pytest.fail("a client was made")) == 0
    assert work.run("lines", {"du-2026-11-16.1.en"}, lambda: Sarvam(KEY, line)) == 1
    assert len(line.sent) == 35
    script = {e["spoken"] for e in work.entries}
    assert all(b["text"] in script for b in line.sent)  # only public text
    everything = "".join(p.read_text(encoding="utf-8") for p in (tmp_path / "spend").glob("*.json*")) + "".join(work.said)
    assert KEY not in everything and not any(t in everything for t in script)


def test_an_unclear_line_waits_for_the_user(work):
    line = Line(ok(), Unclear("x"))
    with pytest.raises(Unclear):
        work.run("lines", set(), lambda: Sarvam(KEY, line))
    with pytest.raises(Unclear):
        work.run("lines", set(), lambda: Sarvam(KEY, line))
    assert len(line.sent) == 2
    assert work.run("lines", {"du-2026-11-16.1.hi"}, lambda: Sarvam(KEY, line)) == 33


def test_the_key_file(tmp_path):
    env = tmp_path / ".env"
    env.write_text("SARVAM_API_KEY=\n")
    with pytest.raises(Refused):
        make.key_from(env)
    env.write_text('# x\r\nSARVAM_API_KEY = no\nSARVAM_API_KEY="abc"\r\n')
    assert make.key_from(env) == "abc"


def test_approved_recordings_without_the_list_stop_everything(work, tmp_path):
    make.write(tmp_path / "speech" / "recordings.json", {"recordings": [{"id": "x"}]})
    with pytest.raises(OverBudget):
        work.run("lines", set(), lambda: pytest.fail("a client was made"))

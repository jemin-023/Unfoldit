import io
import json
from urllib.error import URLError

import pytest
from fastapi.testclient import TestClient

from app.agent.redis_purse import BudgetUnavailable, RedisPurse
from app.agent_main import create_app


class Wire:
    def __init__(self, responses):
        self.responses = iter(responses)
        self.commands = []

    def open(self, request, timeout):
        self.commands.append(json.loads(request.data))
        result = next(self.responses)
        if isinstance(result, Exception):
            raise result
        return io.BytesIO(json.dumps(result).encode())


def test_hosted_reservations_check_all_counters_in_one_command():
    wire = Wire([{"result": 0}, {"result": 1}, {"result": 1}])
    purse = RedisPurse("https://fixture.upstash.io", "sample", ceilings=(25, 20, 18, 15, 10), opener=wire)
    assert purse.reserve("phone", "run", 5) is None
    reservation = purse.reserve("phone", "run", 5)
    assert reservation is not None and len(reservation) == 5
    purse.settle(reservation, 5, 2)
    assert wire.commands[0] == wire.commands[1]
    assert wire.commands[1][2:] == ["5", *reservation, "5", "25000", "20000", "18000", "15000", "10000", "0", "172800", "172800", "172800", "1800"]
    assert wire.commands[2][2:] == ["5", *reservation, "-3"]


@pytest.mark.parametrize("response", [{"error": "unavailable"}, {"result": True}, URLError("unavailable")])
def test_budget_failure_does_not_look_like_a_reservation(response):
    purse = RedisPurse("https://fixture.upstash.io", "sample", ceilings=(25, 20, 18, 15, 10), opener=Wire([response]))
    with pytest.raises(BudgetUnavailable):
        purse.reserve("phone", "run", 5)


def test_a_hosted_gateway_without_redis_stays_off(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN", raising=False)
    app = create_app(model=object(), signing_key=b"x" * 32, enabled=True)
    client = TestClient(app)
    assert client.get("/v1/agent/status").json()["on"] is False
    assert client.post("/v1/agent/installations").status_code == 403


def test_without_limits_a_hosted_gateway_needs_no_counters_and_never_says_used_up(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("AGENT_NO_LIMITS", "on")
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN", raising=False)
    client = TestClient(create_app(model=object(), signing_key=b"x" * 32, enabled=True))
    assert client.get("/v1/agent/status").json()["on"] is True
    from_vercel = {"x-vercel-forwarded-for": "203.0.113.7"}
    assert {client.post("/v1/agent/installations", headers=from_vercel).status_code for _ in range(60)} == {200}


def test_only_the_word_on_removes_the_limits(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("AGENT_NO_LIMITS", "yes")
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    assert TestClient(create_app(model=object(), signing_key=b"x" * 32, enabled=True)).get("/v1/agent/status").json()["on"] is False

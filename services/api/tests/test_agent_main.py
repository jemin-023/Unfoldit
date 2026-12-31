import json
from concurrent.futures import ThreadPoolExecutor

from fastapi.testclient import TestClient

from app.agent.model import CONTRACT, DEFAULT_HINDI_MODEL, DEFAULT_MODEL
from app.agent.purse import Purse
from app.agent_main import create_app


class SyntheticModel:
    def __init__(self):
        self.calls = []

    def request(self, endpoint, body):
        self.calls.append((endpoint, body))
        usage = {"prompt_tokens": 60, "completion_tokens": 15}
        if endpoint == "/systemone":
            return {"answers": {key: {"noul": 0.9} for key in body["questions"]}, "usage": usage}
        if "response_format" in body:
            record = CONTRACT["examples"]["reader"]["answer"]["record"]
            return {"choices": [{"message": {"content": json.dumps(record)}, "finish_reason": "stop"}], "usage": usage}
        actual = {"parts": [{"text": "The total is {f1}.", "proof": ["f1"]}], "open": []}
        return {"choices": [{"message": {"tool_calls": [
            {"function": {"name": "finish", "arguments": json.dumps(actual)}},
        ]}, "finish_reason": "tool_calls"}], "usage": usage}


def setup(tmp_path, private=True, enabled=True):
    model = SyntheticModel()
    client = TestClient(create_app(model=model, purse=Purse(tmp_path / "purse.db"), signing_key=b"x" * 32,
                                   private=private, enabled=enabled))
    return client, model


def run_token(client):
    token = client.post("/v1/agent/installations").json()["token"]
    headers = {"Authorization": "Bearer " + token}
    return headers, client.post("/v1/agent/runs", headers=headers).json()["run"]


def test_gateway_reads_and_checks_documents_without_saving_the_request(tmp_path):
    client, model = setup(tmp_path)
    auth, run = run_token(client)
    receipt = {**CONTRACT["examples"]["reader"]["request"], "run": run, "private": True}
    result = client.post("/v1/agent/turn", json=receipt, headers=auth)
    assert result.status_code == 200 and result.json()["record"]["schema"] == "paper-1"
    conductor = {**CONTRACT["examples"]["conductor"]["request"], "run": run, "private": True}
    result = client.post("/v1/agent/turn", json=conductor, headers=auth)
    assert result.status_code == 200 and result.json()["call"]["tool"] == "finish"
    _, reader = model.calls[0]
    _, conductor = model.calls[1]
    assert "response_format" in reader and "tools" not in reader
    assert conductor["parallel_tool_calls"] is False and "response_format" not in conductor
    checked = client.post("/v1/agent/decide", json={
        "run": run, "contract": CONTRACT["version"], "private": True, "question": "supports",
        "items": [{"sentence": "The total is INR 140", "evidence": "Total ₹140"}],
    }, headers=auth)
    assert checked.json()["values"] == [0.9]
    assert b"Courtyard Cafe" not in (tmp_path / "purse.db").read_bytes()


def test_gateway_uses_the_probed_model_for_each_role_and_answer_language(tmp_path, monkeypatch):
    monkeypatch.delenv("AGENT_MODEL", raising=False)
    monkeypatch.delenv("AGENT_HINDI_MODEL", raising=False)
    client, model = setup(tmp_path)
    headers, run = run_token(client)
    request = {**CONTRACT["examples"]["conductor"]["request"], "run": run, "private": True}
    assert client.post("/v1/agent/turn", json=request, headers=headers).status_code == 200
    request["view"] = {**request["view"], "language": "hi"}
    assert client.post("/v1/agent/turn", json=request, headers=headers).status_code == 200
    reader = {**CONTRACT["examples"]["reader"]["request"], "run": run, "private": True}
    assert client.post("/v1/agent/turn", json=reader, headers=headers).status_code == 200
    assert [(wire["model"], wire["reasoning_effort"]) for _, wire in model.calls] == [
        (DEFAULT_MODEL, "none"), (DEFAULT_HINDI_MODEL, None), (DEFAULT_MODEL, "none"),
    ]


def test_tool_outputs_are_replayed_in_their_native_roles(tmp_path):
    client, model = setup(tmp_path)
    headers, run = run_token(client)
    call = {"id": "test-call", "tool": "find_lines", "input": {"words": ["coverage"]}}
    result = {"id": "test-call", "ok": True, "output": [{"alias": "p1.2", "text": "Coverage: 18 months"}]}
    request = {**CONTRACT["examples"]["conductor"]["request"], "run": run,
               "history": [{"call": call, "result": result}]}
    assert client.post("/v1/agent/turn", json=request, headers=headers).status_code == 200
    _, wire = model.calls[0]
    assert [part["role"] for part in wire["messages"]] == ["system", "user", "assistant", "tool"]
    assert wire["messages"][2]["tool_calls"][0]["id"] == wire["messages"][3]["tool_call_id"] == "test-call"
    assert "Coverage: 18 months" in wire["messages"][3]["content"]
    result["id"] = "unrelated"
    assert client.post("/v1/agent/turn", json=request, headers=headers).status_code == 400


def test_gateway_refuses_unauthorized_private_wrong_version_and_large_requests(tmp_path):
    client, model = setup(tmp_path, private=False)
    headers, run = run_token(client)
    body = {**CONTRACT["examples"]["reader"]["request"], "run": run, "private": True}
    assert client.post("/v1/agent/turn", json=body).status_code == 401
    assert client.post("/v1/agent/turn", json=body, headers=headers).status_code == 403
    assert client.post("/v1/agent/turn", json={**body, "contract": "other"}, headers=headers).status_code == 409
    other_headers, _ = run_token(client)
    assert client.post("/v1/agent/turn", json=body, headers=other_headers).status_code == 401
    assert client.post("/v1/agent/turn", content=b" " * 270000, headers=headers).status_code == 413
    assert not model.calls


def test_two_calls_cannot_spend_the_same_budget(tmp_path):
    purse = Purse(tmp_path / "purse.db", total=20)
    with ThreadPoolExecutor(max_workers=2) as workers:
        reservations = list(workers.map(lambda _: purse.reserve("phone", "run", 15_000), range(2)))
    assert sum(result is not None for result in reservations) == 1

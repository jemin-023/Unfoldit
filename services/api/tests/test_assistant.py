"""Read-only access for assistants: public records only, in the newest form of the protocol and in the older one."""

import json
import sqlite3
import subprocess
import sys
from pathlib import Path

import pytest
from conftest import hours
from fastapi.testclient import TestClient

from app import assistant, publisher, status
from app.assistant_main import app
from app.db import data, stamp
from app.limit import Limit
from app.main import app as public

NEW = "2026-07-28"
META = {"io.modelcontextprotocol/protocolVersion": NEW, "io.modelcontextprotocol/clientInfo": {"name": "t", "version": "1"}, "io.modelcontextprotocol/clientCapabilities": {}}


@pytest.fixture
def api(db, monkeypatch):
    monkeypatch.setenv("UNFOLDIT_PUBLISHER_CLOCK", hours(25).isoformat())
    publisher.seed(db)
    db.execute("UPDATE source SET last_success = ?", (stamp(hours(24)),))
    app.state.limit = Limit()
    with TestClient(app, base_url="http://127.0.0.1:8767") as c:
        yield c


def ask(api, method, params=None, *, id=1, headers=None, version=NEW, **more):
    params = dict(params or {})
    h = {"Accept": "application/json, text/event-stream", "MCP-Protocol-Version": version}
    if version == NEW:
        params["_meta"] = META
        h["Mcp-Method"] = method
        if "name" in params:
            h["Mcp-Name"] = params["name"]
    h = {k: v for k, v in {**h, **(headers or {})}.items() if v is not None}
    return api.post("/mcp", json={"jsonrpc": "2.0", "id": id, "method": method, "params": params, **more}, headers=h)


def call(api, name, spoken=NEW, **arguments):
    r = ask(api, "tools/call", {"name": name, "arguments": arguments}, version=spoken)
    assert r.status_code == 200, r.text
    return r.json()["result"]


def test_the_newest_form(api):
    r = ask(api, "server/discover").json()["result"]
    assert r["resultType"] == "complete" and NEW in r["supportedVersions"] and r["capabilities"] == {"tools": {}} and r["_meta"]["io.modelcontextprotocol/serverInfo"]["name"] == "unfoldit"
    tools = ask(api, "tools/list").json()["result"]
    assert [t["name"] for t in tools["tools"]] == ["find_sources", "source_status", "list_updates", "read_update"] and tools["cacheScope"] == "public" and tools["ttlMs"] > 0
    assert all(t["annotations"]["readOnlyHint"] and not t["annotations"]["destructiveHint"] and t["inputSchema"]["additionalProperties"] is False for t in tools["tools"])


@pytest.mark.parametrize("version", ["2025-11-25", "2025-06-18"])
def test_the_older_form(api, version):
    r = ask(api, "initialize", {"protocolVersion": version, "capabilities": {}, "clientInfo": {"name": "t", "version": "1"}}, version=version, headers={"MCP-Protocol-Version": None}).json()["result"]
    assert r["protocolVersion"] == version and r["serverInfo"]["name"] == "unfoldit" and "resultType" not in r
    note = api.post("/mcp", json={"jsonrpc": "2.0", "method": "notifications/initialized"}, headers={"MCP-Protocol-Version": version})
    assert (note.status_code, note.content) == (202, b"") and "mcp-session-id" not in note.headers
    assert len(ask(api, "tools/list", version=version).json()["result"]["tools"]) == 4 and ask(api, "ping", version=version).json()["result"] == {}
    assert call(api, "find_sources", version)["structuredContent"]["sources"]


def test_an_unknown_older_version_gets_the_newest_older_one(api):
    assert ask(api, "initialize", {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {}}, version="x", headers={"MCP-Protocol-Version": None}).json()["result"]["protocolVersion"] == "2025-11-25"


def test_what_the_tools_say(api):
    all_ = call(api, "find_sources")["structuredContent"]["sources"]
    assert len(all_) == 3 and {"source", "title", "publisher", "address", "lastSuccess", "check"} <= set(all_[0])
    r = call(api, "find_sources", query="TIME use sector")
    assert [s["source"] for s in r["structuredContent"]["sources"]] == ["ons-tus-2024", "ons-tus-dataset"] and json.loads(r["content"][0]["text"]) == r["structuredContent"] and r["isError"] is False
    assert call(api, "find_sources", query="zebra")["structuredContent"]["sources"] == []
    first, now = (call(api, "source_status", source="ons-tus-2024", version=v)["structuredContent"] for v in ("", "2024-11-21"))
    assert (first["standing"], first["changedOn"], now["standing"]) == ("changed", "2024-11-21", "no-change-known") and first["madeBy"] == "UnfoldIt"
    assert call(api, "source_status", source="ons-tus-2024")["structuredContent"]["version"] == "2024-11-21", "without a version, the latest one that is known"
    u = call(api, "list_updates", source="ons-tus-2024")["structuredContent"]["updates"]
    assert [x["update"] for x in u] == ["ons-tus-2024.2024-11-21"] and u[0]["published"] == "2024-11-21"
    one = call(api, "read_update", update="ons-tus-2024.2024-11-21")["structuredContent"]
    assert one["change"]["value"] == "65" and one["note"]["en"] and "not confirmed" in one["notice"]


def test_a_wrong_call_says_what_is_wrong_and_does_nothing(api):
    for name, args in (("source_status", {}), ("source_status", {"source": "nothing"}), ("source_status", {"source": "ons-tus-2024", "version": "1999"}), ("source_status", {"source": 5}), ("find_sources", {"query": "x" * 201}), ("find_sources", {"query": "a", "sql": "1"}), ("list_updates", {"limit": 500}), ("list_updates", {"limit": True}), ("list_updates", {"source": "nothing"}), ("read_update", {"update": "../../service.db"})):
        r = call(api, name, **args)
        assert r["isError"] is True and r["content"][0]["text"] and "structuredContent" not in r, (name, args)
    r = ask(api, "tools/call", {"name": "publish", "arguments": {}})
    assert r.json()["error"]["code"] == -32602
    assert ask(api, "tools/call", {"name": "find_sources", "arguments": []}).json()["error"]["code"] == -32602


def test_what_the_protocol_refuses(api):
    r = ask(api, "tools/list", headers={"MCP-Protocol-Version": "2030-01-01"})
    assert (r.status_code, r.json()["error"]["code"], r.json()["error"]["data"]["supported"][0]) == (400, -32022, NEW)
    for h in ({"Mcp-Method": "tools/call"}, {"Mcp-Method": None}, {"MCP-Protocol-Version": "2025-11-25", "Mcp-Method": "tools/list"}):
        r = ask(api, "tools/list", headers=h)
        assert (r.status_code, r.json()["error"]["code"]) == (400, -32020), h
    good = {"name": "find_sources", "arguments": {}}
    for h in ({"Mcp-Name": "read_update"}, {"Mcp-Name": None}):
        assert ask(api, "tools/call", good, headers=h).json()["error"]["code"] == -32020
    assert ask(api, "tools/call", good, headers={"Mcp-Name": "=?base64?ZmluZF9zb3VyY2Vz?="}).status_code == 200
    r = ask(api, "resources/list")
    assert (r.status_code, r.json()["error"]["code"]) == (404, -32601) and ask(api, "resources/list", version="2025-11-25").json()["error"]["code"] == -32601
    H = {"Content-Type": "application/json", "MCP-Protocol-Version": NEW}
    assert [api.post("/mcp", content=b, headers=H).json()["error"]["code"] for b in (b"{", b"[]", b"5", b'{"jsonrpc":"2.0","id":1}', b'{"jsonrpc":"1.0","id":1,"method":"tools/list"}', b'{"jsonrpc":"2.0","id":null,"method":"tools/list"}')] == [-32700, -32600, -32600, -32600, -32600, -32600]
    assert api.post("/mcp", content=b"x" * 70000, headers=H).status_code == 413 and api.post("/mcp", content=b"{}", headers={"Content-Type": "text/plain"}).status_code == 415
    assert [api.request(m, "/mcp").status_code for m in ("GET", "DELETE", "PUT")] == [405] * 3
    assert [api.get(p).status_code for p in ("/", "/docs", "/openapi.json", "/v1/bundles/public-1/manifest", "/staff/proposals")] == [404] * 5


def test_a_page_in_a_browser_cannot_use_it(api):
    for h in ({"Origin": "https://evil.example"}, {"Origin": "null"}, {"Host": "evil.example"}, {"Host": "evil.example:8767", "Origin": "http://evil.example:8767"}):
        assert ask(api, "tools/list", headers=h).status_code == 403, h
    assert "access-control-allow-origin" not in ask(api, "tools/list").headers


def test_nothing_made_up_and_nothing_private(api, db):
    db.execute("INSERT INTO report (source, version, kind, text, made_at) VALUES ('ons-tus-2024', '', 'wrong', 'a private report', ?)", (stamp(hours(1)),))
    db.execute("INSERT INTO proposal (source, url, kind, author, reason, made_at, due_at) VALUES ('ons-tus-2024', 'https://x.example/secret-draft', 'page-changed', 'Asha', 'not decided', ?, ?)", (stamp(hours(0)), stamp(hours(0))))
    text = json.dumps([call(api, "find_sources"), call(api, "list_updates"), call(api, "source_status", source="ons-tus-2024"), ask(api, "tools/list").json()])
    for word in ("demo", "harbour", "private report", "secret-draft", "Asha", "Second reviewer", "standIn"):
        assert word not in text, word
    made_up = next(e for e in publisher.out(db, "demo-1") if e["simulated"])
    assert call(api, "read_update", update=made_up["release"])["isError"] and call(api, "source_status", source=made_up["source"])["isError"]


def test_the_database_cannot_be_written_from_here(api, db):
    with assistant.reading() as ro:
        for sql in ("DELETE FROM event", "UPDATE source SET paused = 1", "INSERT INTO report (source, version, kind, text, made_at) VALUES ('a','','wrong','x','x')", "CREATE TABLE x (a)", "DROP TABLE event"):
            with pytest.raises(sqlite3.OperationalError):
                ro.execute(sql)
    (data() / "service.db").rename(data() / "gone.db")
    r = call(api, "find_sources")
    assert r["isError"] and "not set up" in r["content"][0]["text"] and not (data() / "service.db").exists(), "it does not make a new one"


def test_it_is_a_program_of_its_own(api):
    code = "import sys, app.assistant_main; print(sorted(m for m in sys.modules if m.startswith('app.')))"
    loaded = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True, cwd=Path(__file__).parents[1]).stdout
    for other in ("app.backup", "app.speech", "app.staff", "app.staff_main", "app.worker", "app.main'"):
        assert other not in loaded, other
    with TestClient(public, base_url="http://127.0.0.1:8765") as c:
        assert c.post("/mcp", json={}).status_code == 404
    start = (Path(__file__).parents[1] / "serve.py").read_text(encoding="utf-8")
    assert 'if "--assistant" in sys.argv' in start and "8767" in start


def test_too_many_questions(api):
    app.state.limit = Limit(3, 3)
    assert [ask(api, "tools/list").status_code for _ in range(4)] == [200, 200, 200, 429]


def test_the_status_is_the_one_on_the_public_page(api, db):
    s = call(api, "source_status", source="ons-tus-2024", version="")["structuredContent"]
    source, version = status.find(db, s["record"])
    assert (source["id"], version) == ("ons-tus-2024", "") and {k: s[k] for k in ("standing", "check", "affected")} == {k: v for k, v in status.look(db, source, version, publisher.now()).items() if k in ("standing", "check", "affected")}

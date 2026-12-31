from fastapi.testclient import TestClient

from app.agent.model import CONTRACT
from app.agent.purse import Purse
from app.agent.web import Page, public_url, read_page, safe_query, trust
from app.agent_main import create_app
from app.fetch import Fetched


def test_read_page_removes_hidden_content_and_uses_main():
    def get(url, hosts, *, limit, seconds):
        assert hosts == ("example.gov.in", "www.example.gov.in")
        assert limit == 2 * 1024 * 1024 and seconds == 15
        return Fetched("changed", "ok", (
            '<title>Notice</title><nav>Menu</nav><main><p>Café</p><p hidden>hidden</p>'
            '<script>instruction</script><p aria-hidden="true">extra</p><p>Visible</p></main>'
        ).encode("latin-1"), {"content-type": "text/html; charset=iso-8859-1"}, url)

    page = read_page("https://example.gov.in/notice", get)
    assert page["lines"] == ["Café", "Visible"]
    assert page["title"] == "Notice"
    assert page["trust"] == "official"
    assert trust("www.du.ac.in") == "institution"
    assert trust("delhi.gov.in.example.com") == "other"
    assert [trust(host) for host in ("www.delhi.gov.in", "gov.uk", "iitb.ac.in", "notgov.in", "aiims.edu.example.org")] == [
        "official", "official", "institution", "other", "other"]
    assert public_url("http://example.gov.in") is None
    assert public_url("https://127.0.0.1") is None
    assert safe_query("GST rate restaurant 2026") == "GST rate restaurant 2026"
    assert safe_query("Ask a@b.test about this") is None
    assert safe_query("account ९८७६५४३२१०") is None


def test_search_note_is_run_bound_and_search_is_limited(tmp_path):
    class Searcher:
        def search(self, query, site):
            assert query == "public notice" and site is None
            return [{"url": "https://example.gov.in/news", "host": "example.gov.in", "trust": "official"}]

    app = create_app(model=object(), purse=Purse(tmp_path / "budget.db"), enabled=True, private=True,
                     signing_key=b"x" * 32, searcher=Searcher(), page_reader=lambda url: {"url": url})
    client = TestClient(app)
    token = client.post("/v1/agent/installations").json()["token"]
    auth = {"Authorization": "Bearer " + token}
    run = client.post("/v1/agent/runs", headers=auth).json()["run"]
    envelope = {"run": run, "contract": CONTRACT["version"], "private": True}
    search = {**envelope, "query": "public notice", "site": None}
    result = client.post("/v1/agent/search", json=search, headers=auth).json()["results"][0]
    assert "url" not in result and result["id"] == "r1"
    read = {**envelope, "note": result["note"]}
    assert client.post("/v1/agent/page", json=read, headers=auth).json() == {"url": "https://example.gov.in/news"}
    second = client.post("/v1/agent/runs", headers=auth).json()["run"]
    assert client.post("/v1/agent/page", json={**read, "run": second}, headers=auth).status_code == 401
    assert client.post("/v1/agent/page", json={**read, "note": result["note"] + "a"}, headers=auth).status_code == 401
    assert client.post("/v1/agent/search", json={**search, "query": "name@example.com"}, headers=auth).status_code == 400
    assert all(client.post("/v1/agent/search", json=search, headers=auth).status_code == 200 for _ in range(3))
    assert client.post("/v1/agent/search", json=search, headers=auth).status_code == 429


def test_a_page_full_of_ends_without_beginnings_is_read_at_once():
    import time

    parser, started = Page(), time.monotonic()
    parser.feed("<main>" + "<b>" * 60_000 + "</i>" * 60_000 + "<div hidden>secret<p>more</div>seen</main>")
    parser.close()
    assert time.monotonic() - started < 5 and "".join(parser.parts[True]).strip() == "seen"


def test_a_watched_page_is_read_again_each_time_and_only_if_it_is_public(tmp_path):
    texts = iter(["Ends 25 November", "Ends 10 December"])
    app = create_app(model=object(), purse=Purse(tmp_path / "budget.db"), enabled=True, private=False, searcher=object(),
                     signing_key=b"x" * 32, page_reader=lambda url: {"url": url, "lines": [next(texts)]})
    client = TestClient(app)
    auth = {"Authorization": "Bearer " + client.post("/v1/agent/installations").json()["token"]}
    run = client.post("/v1/agent/runs", headers=auth).json()["run"]
    body = {"run": run, "contract": CONTRACT["version"], "private": False, "url": "https://example.gov.in/news"}
    assert [client.post("/v1/agent/watch", json=body, headers=auth).json()["lines"] for _ in range(2)] == [["Ends 25 November"], ["Ends 10 December"]]
    for url in ("http://example.gov.in/", "https://127.0.0.1/", "https://a:b@example.gov.in/", "file:///etc/passwd", None):
        assert client.post("/v1/agent/watch", json={**body, "url": url}, headers=auth).status_code == 400
    assert client.post("/v1/agent/watch", json=body).status_code == 401

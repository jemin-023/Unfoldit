import http.server
import socket
import threading
import time

import pytest

from app import fetch as f

HOSTS = ("good.example",)
GOOD = "8.8.8.8"


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        s = self.server
        s.seen.append((self.path, self.headers.get("Host"), dict(self.headers)))
        if self.path == "/slow":
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            try:
                for _ in range(100):
                    self.wfile.write(b"x")
                    self.wfile.flush()
                    time.sleep(0.05)
            except OSError:
                pass
            return
        status, headers, body = s.answers[self.path]
        if status == 200 and self.headers.get("If-None-Match") == '"a"':
            status, body = 304, b""
        self.send_response(status)
        for k, v in headers.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


@pytest.fixture
def web():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    s.answers, s.seen, s.dialled = {}, [], []
    threading.Thread(target=s.serve_forever, args=(0.01,), daemon=True).start()

    def dial(ip, port, host, seconds):
        s.dialled.append((ip, port, host))
        return socket.create_connection(s.server_address, timeout=seconds)

    s.dial = dial
    yield s
    s.shutdown()
    s.server_close()


def names(*lists):
    left = list(lists)
    return lambda host, port, type=0: [(socket.AF_INET, type, 6, "", (ip, port)) for ip in (left.pop(0) if len(left) > 1 else left[0])]


def go(web, url="https://good.example/a", *ips, **more):
    return f.fetch(url, HOSTS, resolve=names(ips or (GOOD,)), dial=web.dial, **more)


@pytest.mark.parametrize("url", ["http://good.example/a", "file:///etc/passwd", "https://other.example/", "https://me@good.example/", "https://good.example:8443/", "https://8.8.8.8/", "https://good.example.evil.example/", "https://[::1]/", "https://good.example:x/"])
def test_only_https_and_allowed_hosts(web, url):
    assert (go(web, url).code, web.dialled) == ("host", [])


@pytest.mark.parametrize("ip", ["127.0.0.1", "10.1.2.3", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "224.0.0.1"])
def test_private_addresses_are_refused(web, ip):
    assert go(web, "https://good.example/a", ip).code == "address"
    assert go(web, "https://good.example/a", GOOD, ip).code == "address"
    assert web.dialled == []


def test_the_checked_address_is_the_one_used(web):
    web.answers["/a"] = (200, {"Content-Type": "text/html"}, b"<p>")
    r = f.fetch("https://good.example/a", HOSTS, resolve=names((GOOD,), ("127.0.0.1",)), dial=web.dial)
    assert (r.code, web.dialled) == ("ok", [(GOOD, 443, "good.example")])
    assert web.seen[0][1] == "good.example" and web.seen[0][2]["User-Agent"] == "UnfoldIt"


def test_each_redirect_is_checked_again(web):
    for i, to in enumerate(["https://other.example/", "http://good.example/x", "//127.0.0.1/"]):
        web.answers[f"/r{i}"] = (302, {"Location": to}, b"")
        assert go(web, f"https://good.example/r{i}").code == "host"
    web.answers["/in"] = (302, {"Location": "/a"}, b"")
    r = f.fetch("https://good.example/in", HOSTS, resolve=names((GOOD,), ("10.0.0.1",)), dial=web.dial)
    assert r.code == "address"
    web.answers["/loop"] = (302, {"Location": "/loop"}, b"")
    before = len(web.dialled)
    assert go(web, "https://good.example/loop").code == "redirect" and len(web.dialled) - before == 4


def test_limits(web):
    web.answers |= {
        "/big": (200, {"Content-Type": "application/pdf", "Content-Length": "2000"}, b"x" * 2000), "/bigger": (200, {"Content-Type": "application/pdf"}, b"x" * 2000), "/exe": (200, {"Content-Type": "application/octet-stream"}, b"x"),
        "/none": (200, {}, b"x"), "/short": (200, {"Content-Type": "text/html", "Content-Length": "50"}, b"x" * 20), "/empty": (200, {"Content-Type": "text/html"}, b""), "/zip": (200, {"Content-Type": "text/html", "Content-Encoding": "gzip"}, b"x"), "/err": (500, {}, b""),
    }
    got = {p: go(web, f"https://good.example/{p}", limit=1000) for p in ("big", "bigger", "exe", "none", "short", "empty", "zip", "err")}
    assert {k: v.code for k, v in got.items()} == {"big": "size", "bigger": "size", "exe": "type", "none": "type", "short": "cut-short", "empty": "cut-short", "zip": "type", "err": "http-500"}
    assert all(v.status == "failed" and v.body == b"" for v in got.values())
    start = time.monotonic()
    assert go(web, "https://good.example/slow", seconds=0.5).code == "timeout" and time.monotonic() - start < 2


def test_304_and_retry_after(web):
    web.answers |= {"/a": (200, {"Content-Type": "text/html", "ETag": '"a"'}, b"<p>"), "/busy": (429, {"Retry-After": "120"}, b"")}
    first = go(web)
    assert (first.status, first.headers["etag"]) == ("changed", '"a"')
    assert (go(web, etag='"a"').status, go(web, "https://good.example/busy").retry_after) == ("same", 120)


def test_the_test_site_needs_its_switch(monkeypatch):
    url, hosts = "http://127.0.0.1:8770/", ("127.0.0.1",)
    dialled = []

    def dial(*a):
        dialled.append(a)
        raise OSError

    monkeypatch.delenv("UNFOLDIT_TEST_SOURCE", raising=False)
    assert (f.fetch(url, hosts, dial=dial).code, dialled) == ("host", [])
    monkeypatch.setenv("UNFOLDIT_TEST_SOURCE", "1")
    assert (f.fetch(url, hosts, dial=dial).code, len(dialled)) == ("unreachable", 1)
    assert f.fetch("http://127.0.0.1:8765/", hosts, dial=dial).code == f.fetch(url, HOSTS, dial=dial).code == "host"

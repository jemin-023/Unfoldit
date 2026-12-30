"""Fetches one public file from a source that a person has approved, and from nowhere else.

The name is looked up once, every address behind it must be a public one, and exactly that address is used. Each redirect is checked like a new request.
"""

import http.client
import ipaddress
import os
import socket
import ssl
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Literal
from urllib.parse import quote, urljoin, urlsplit

LIMIT, SECONDS, REDIRECTS = 30_000_000, 40, 3
TYPES = ("text/html", "application/pdf", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
TEST_SITE = ("127.0.0.1", 8770)
"""A made-up site on this PC. It counts only when UNFOLDIT_TEST_SOURCE=1."""
KEPT = ("content-type", "etag", "last-modified", "date")


@dataclass(frozen=True)
class Fetched:
    status: Literal["changed", "same", "failed"]
    code: str
    body: bytes = b""
    headers: dict[str, str] = field(default_factory=dict)
    url: str = ""
    retry_after: int | None = None


class Refused(Exception):
    pass


def _dial(ip: str, port: int, host: str, seconds: float) -> socket.socket:
    s = socket.create_connection((ip, port), timeout=seconds)
    try:
        return s if (ip, port) == TEST_SITE else ssl.create_default_context().wrap_socket(s, server_hostname=host)
    except BaseException:
        s.close()
        raise


def _address(url: str, hosts: tuple[str, ...], resolve: Callable) -> tuple[str, str, int, str]:
    try:
        u = urlsplit(url)
        port = u.port
    except ValueError:
        raise Refused("host") from None
    path = quote(u.path or "/", safe="/%:@!$&'()*+,;=~-._") + (f"?{quote(u.query, safe='/%:@!$&()*+,;=~-._?')}" if u.query else "")
    if os.environ.get("UNFOLDIT_TEST_SOURCE") == "1" and u.scheme == "http" and (u.hostname, port) == TEST_SITE and u.hostname in hosts and u.username is None:
        return u.hostname, *TEST_SITE, path
    if u.scheme != "https" or u.username is not None or u.password is not None or port not in (None, 443) or u.hostname not in hosts or u.hostname == TEST_SITE[0]:
        raise Refused("host")
    try:
        found = [ipaddress.ip_address(a[4][0]) for a in resolve(u.hostname, 443, type=socket.SOCK_STREAM)]
    except (OSError, ValueError):
        raise Refused("name") from None
    if not found or any(not ip.is_global or ip.is_multicast for ip in found):
        raise Refused("address")
    return u.hostname, str(found[0]), 443, path


def fetch(url: str, hosts: tuple[str, ...], etag: str | None = None, modified: str | None = None, *, resolve: Callable = socket.getaddrinfo, dial: Callable = _dial, seconds: float = SECONDS, limit: int = LIMIT) -> Fetched:
    end = time.monotonic() + seconds
    for _ in range(REDIRECTS + 1):
        try:
            host, ip, port, path = _address(url, hosts, resolve)
        except Refused as e:
            return Fetched("failed", str(e), url=url)
        answer = _one(url, host, ip, port, path, etag, modified, dial, end, limit)
        if answer.code != "redirect":
            return answer
        url = urljoin(url, answer.headers["location"])
    return Fetched("failed", "redirect", url=url)


def _one(url: str, host: str, ip: str, port: int, path: str, etag: str | None, modified: str | None, dial: Callable, end: float, limit: int) -> Fetched:
    left = end - time.monotonic()
    if left <= 0:
        return Fetched("failed", "timeout", url=url)
    con, late, sock = http.client.HTTPConnection(host, port), threading.Event(), None

    def stop() -> None:
        # A site that sends one byte at a time would never run into the limit for a single read.
        late.set()
        if sock is not None:
            try:
                sock.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass

    timer = threading.Timer(left, stop)
    timer.daemon = True
    timer.start()
    try:
        sock = con.sock = dial(ip, port, host, min(left, 15))
        con.putrequest("GET", path, skip_host=True, skip_accept_encoding=True)
        for name, value in (("Host", host), ("User-Agent", "UnfoldIt"), ("Accept", ", ".join(TYPES)), ("Accept-Encoding", "identity"), ("Connection", "close"), ("If-None-Match", etag), ("If-Modified-Since", modified)):
            if value:
                con.putheader(name, value)
        con.endheaders()
        r = con.getresponse()
        headers = {k: v for k in KEPT if (v := r.getheader(k))}
        if r.status == 304 and (etag or modified):
            return Fetched("same", "304", headers=headers, url=url)
        if r.status in (301, 302, 303, 307, 308) and r.getheader("location"):
            return Fetched("failed", "redirect", headers={"location": r.getheader("location")}, url=url)
        if r.status != 200:
            wait = r.getheader("retry-after") or ""
            return Fetched("failed", "rate" if r.status == 429 else f"http-{r.status}", url=url, retry_after=min(int(wait), 86_400) if wait.isascii() and wait.isdigit() else None)
        if (headers.get("content-type") or "").split(";")[0].strip().lower() not in TYPES or r.getheader("content-encoding") not in (None, "identity"):
            return Fetched("failed", "type", url=url)
        size = r.getheader("content-length")
        if size and size.isdigit() and int(size) > limit:
            return Fetched("failed", "size", url=url)
        body = bytearray()
        while part := r.read(65_536):
            body += part
            if len(body) > limit:
                return Fetched("failed", "size", url=url)
        if late.is_set():
            return Fetched("failed", "timeout", url=url)
        if not body or (size and size.isdigit() and int(size) != len(body)):
            return Fetched("failed", "cut-short", url=url)
        return Fetched("changed", "ok", bytes(body), headers, url)
    except ssl.SSLError:
        return Fetched("failed", "timeout" if late.is_set() else "certificate", url=url)
    except TimeoutError:
        return Fetched("failed", "timeout", url=url)
    except http.client.IncompleteRead:
        return Fetched("failed", "timeout" if late.is_set() else "cut-short", url=url)
    except (OSError, http.client.HTTPException, ValueError):
        return Fetched("failed", "timeout" if late.is_set() else "unreachable", url=url)
    finally:
        timer.cancel()
        con.close()
        if sock is not None:
            sock.close()

"""The way in for assistants, a program of its own on 127.0.0.1:8767. Off unless serve.py is started with --assistant.

It speaks the Model Context Protocol over HTTP: version 2026-07-28, in which every request stands alone, and the two versions before it, which begin with `initialize`.
No session is kept, nothing is streamed, and every answer is one JSON text.
"""

import base64
import binascii
import json
import re
import time

from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse

from .assistant import TOOLS, use
from .limit import Limit

NEW, OLDER = "2026-07-28", ("2025-11-25", "2025-06-18")
PORT, BODY = 8767, 65536
KEY = "io.modelcontextprotocol/"
SERVER = {"name": "unfoldit", "title": "UnfoldIt public records", "version": "1.0.0"}
INSTRUCTIONS = "Public records only: which public sources UnfoldIt checks, what changed in them, and what is known about one version. Nothing here knows a user, a case or a private paper, and nothing can be changed. Say where a fact comes from and when it was last checked. Never call something current: at best no later change is known."
BAD_JSON, BAD_REQUEST, NO_METHOD, BAD_PARAMS, HEADERS_DIFFER, NO_VERSION = -32700, -32600, -32601, -32602, -32020, -32022

app = FastAPI(title="UnfoldIt assistant access", version="0.0.0", docs_url=None, redoc_url=None, openapi_url=None)
app.state.limit = Limit(120, 600)


class Problem(Exception):
    def __init__(self, code: int, words: str, status: int = 200, data: dict | None = None) -> None:
        self.error, self.status = {"code": code, "message": words, **({"data": data} if data else {})}, status


def _header(request: Request, name: str) -> str | None:
    value = request.headers.get(name)
    m = re.fullmatch(r"=\?base64\?([A-Za-z0-9+/=]*)\?=", value or "")
    if not m:
        return value
    try:
        return base64.b64decode(m[1], validate=True).decode()
    except (binascii.Error, UnicodeDecodeError):
        return None


def _answer(method: str, params: dict, modern: bool) -> dict:
    match method:
        case "tools/list":
            return {"tools": [about for _, about in TOOLS.values()], **({"ttlMs": 3_600_000, "cacheScope": "public"} if modern else {})}
        case "tools/call":
            name, given = params.get("name"), params.get("arguments", {})
            if not isinstance(name, str) or name not in TOOLS:
                raise Problem(BAD_PARAMS, "unknown tool")
            if not isinstance(given, dict):
                raise Problem(BAD_PARAMS, "arguments must be an object")
            return use(name, given)
        case "server/discover" if modern:
            return {"supportedVersions": [NEW, *OLDER], "capabilities": {"tools": {}}, "instructions": INSTRUCTIONS, "ttlMs": 3_600_000, "cacheScope": "public", "_meta": {f"{KEY}serverInfo": SERVER}}
        case "initialize" if not modern:
            asked = params.get("protocolVersion")
            return {"protocolVersion": asked if asked in OLDER else OLDER[0], "capabilities": {"tools": {}}, "serverInfo": SERVER, "instructions": INSTRUCTIONS}
        case "ping" if not modern:
            return {}
    raise Problem(NO_METHOD, "unknown method", 404 if modern else 200)


def _handle(request: Request, message: object) -> dict | None:
    if not isinstance(message, dict) or message.get("jsonrpc") != "2.0" or not isinstance(message.get("method"), str):
        raise Problem(BAD_REQUEST, "not a single request", 400)
    method, params = message["method"], message.get("params", {})
    if "id" not in message:
        return None  # only a word of notice: there is nothing to do
    if type(message["id"]) not in (str, int) or not isinstance(params, dict):
        raise Problem(BAD_REQUEST, "not a valid request", 400)
    meta = params.get("_meta") if isinstance(params.get("_meta"), dict) else {}
    head, inside = _header(request, "mcp-protocol-version"), meta.get(f"{KEY}protocolVersion")
    if method == "initialize" and inside is None:
        return _answer(method, params, False)
    if head not in (NEW, *OLDER):
        raise Problem(NO_VERSION, "unsupported protocol version", 400, {"supported": [NEW, *OLDER], "requested": (head or "")[:40]})
    if inside is not None and inside != head:
        raise Problem(HEADERS_DIFFER, "the header and the request name different versions", 400)
    if head != NEW:
        return _answer(method, params, False)
    if inside is None:
        raise Problem(BAD_PARAMS, f"_meta must hold {KEY}protocolVersion", 400)
    if _header(request, "mcp-method") != method:
        raise Problem(HEADERS_DIFFER, "Mcp-Method and the request differ", 400)
    if method == "tools/call" and _header(request, "mcp-name") != params.get("name"):
        raise Problem(HEADERS_DIFFER, "Mcp-Name and the request differ", 400)
    return {"resultType": "complete", **_answer(method, params, True)}


@app.post("/mcp")
async def mcp(request: Request) -> Response:
    # Only a program on this computer may ask. A page in a browser names its site here, also when it tricks the browser about the address.
    if "origin" in request.headers or request.headers.get("host") not in (f"127.0.0.1:{PORT}", f"localhost:{PORT}"):
        return Response(status_code=403)
    if not app.state.limit.allows(request.client.host if request.client else "", time.monotonic()):
        return Response(status_code=429, headers={"Retry-After": "60"})
    if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
        return Response(status_code=415)
    body = b""
    async for part in request.stream():
        body += part
        if len(body) > BODY:
            return Response(status_code=413)
    id = None
    try:
        try:
            message = json.loads(body)
        except (ValueError, RecursionError):
            raise Problem(BAD_JSON, "not JSON", 400) from None
        id = message.get("id") if isinstance(message, dict) and type(message.get("id")) in (str, int) else None
        result = _handle(request, message)
    except Problem as p:
        return JSONResponse({"jsonrpc": "2.0", "id": id, "error": p.error}, p.status)
    return Response(status_code=202) if result is None else JSONResponse({"jsonrpc": "2.0", "id": id, "result": result})

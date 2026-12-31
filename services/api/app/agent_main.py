"""Standalone gateway for document understanding. Only accounting data is persisted."""

import base64
import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import sqlite3
import time
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool
from starlette.requests import ClientDisconnect

from .agent.model import (
    CONTRACT, DEFAULT_HINDI_MODEL, DEFAULT_MODEL, ModelError, SarvamModel,
    decision_request, fits, parse_reply, turn_request, valid_history,
)
from .agent.purse import Purse
from .agent.redis_purse import BudgetUnavailable, RedisPurse
from .agent.web import TavilySearch, WebUnavailable, read_page, safe_query, site_name

MAX_BODY = 256 * 1024
VERSION = CONTRACT["version"]
MODELS = {"sarvam-105b", "deepseekv4.1-flash-1214"}
CEILINGS = {"total": 30_000, "daily": 10_000, "phone": 1_500, "run": 200}


def error(status, code):
    return JSONResponse({"code": code}, status_code=status)


async def body_of(request):
    raw = bytearray()
    try:
        async for chunk in request.stream():
            if len(raw) + len(chunk) > MAX_BODY:
                return error(413, "too-large")
            raw.extend(chunk)
        body = json.loads(raw)
        json.dumps(body, ensure_ascii=False).encode()
        return body if type(body) is dict else error(400, "shape")
    except (ClientDisconnect, RecursionError, UnicodeError, ValueError):
        return error(400, "shape")


def _sign(key, tag, content):
    return hmac.new(key, (tag + "." + content).encode(), hashlib.sha256).hexdigest()


def _seal(key, tag, subject, owner, seconds):
    payload = base64.urlsafe_b64encode(json.dumps([subject, owner, int(time.time()) + seconds], separators=(",", ":")).encode()).decode()
    return payload + "." + _sign(key, tag, payload)


def _open(key, tag, token, *, maximum=256):
    if not isinstance(token, str) or len(token) > maximum or token.count(".") != 1:
        return None
    data, signature = token.split(".")
    try:
        if not hmac.compare_digest(signature, _sign(key, tag, data)):
            return None
        subject, owner, expires = json.loads(base64.urlsafe_b64decode(data))
        if type(expires) is int and expires >= time.time() and isinstance(subject, str) and isinstance(owner, str):
            return subject, owner
    except (TypeError, UnicodeError, ValueError):
        pass
    return None


def _paise(input_tokens, output_tokens, checker):
    # Conservative upper prices including GST, in micro-rupees per token.
    rate_in, rate_out = (5, 0) if checker else (24, 83)
    return (input_tokens * rate_in + output_tokens * rate_out + 9999) // 10000


def _configured_purse():
    try:
        ceilings = {name: int(os.environ.get(f"AGENT_{name.upper()}_PAISE", default))
                    for name, default in CEILINGS.items()}
        if any(value <= 0 for value in ceilings.values()):
            return None
        origin = os.environ.get("UPSTASH_REDIS_REST_URL", "")
        token = os.environ.get("UPSTASH_REDIS_REST_TOKEN", "")
        if os.environ.get("VERCEL") == "1" or origin or token:
            return RedisPurse(origin, token, ceilings=tuple(ceilings.values()))
        return Purse(Path(os.environ.get("AGENT_DB", "agent-spend.db")), **ceilings)
    except ValueError:
        return None


def create_app(*, model=None, purse=None, signing_key=None, private=None, enabled=None, searcher=None, page_reader=read_page):
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    key = signing_key if signing_key is not None else os.environ.get("AGENT_SIGNING_KEY", "").encode()
    if enabled is None:
        enabled = os.environ.get("AGENT_ON") == "on"
    if private is None:
        private = os.environ.get("AGENT_PRIVATE") == "on"
    provider_key = os.environ.get("SARVAM_API_KEY", "")
    if model is None and provider_key:
        model = SarvamModel(provider_key)
    if searcher is None and (search_key := os.environ.get("TAVILY_API_KEY", "")):
        searcher = TavilySearch(search_key)
    if purse is None:
        purse = _configured_purse()
    model_name = os.environ.get("AGENT_MODEL", DEFAULT_MODEL)
    hindi_model = os.environ.get("AGENT_HINDI_MODEL", DEFAULT_HINDI_MODEL)
    online = enabled and len(key) >= 32 and model is not None and purse is not None and {model_name, hindi_model} <= MODELS
    vercel = os.environ.get("VERCEL") == "1"
    demo_token = os.environ.get("AGENT_DEMO_TOKEN", "").encode()

    def phone_of(request):
        token = request.headers.get("authorization", "").removeprefix("Bearer ")
        pair = _open(key, "installation", token)
        return pair[0] if pair else None

    def authorize(request, body):
        phone = phone_of(request)
        run = _open(key, "run", body.get("run"))
        if not phone or not run or run[1] != phone:
            return error(401, "token")
        if body.get("contract") != VERSION:
            return error(409, "update")
        if type(body.get("private")) is not bool:
            return error(400, "shape")
        if body["private"] and not private:
            return error(403, "off")
        return phone, run[0]

    def call(phone, run, wire, *, reader=False, count=None):
        checker = count is not None
        pmax = wire.get("max_tokens", 0)
        reserved = _paise(len(json.dumps(wire, ensure_ascii=False).encode()) + 1024, pmax, checker)
        try:
            reservation = purse.reserve(phone, run, reserved)
            if reservation is None:
                return error(429, "used-up")
            try:
                response = model.request("/systemone" if checker else "/chat/completions", wire)
            except ModelError as failure:
                return error(503 if failure.code == "busy" else 504, failure.code)
            reply = parse_reply(response, reader=reader, count=count)
            billed = reserved
            if reply.input_tokens is not None and reply.output_tokens is not None:
                billed = _paise(reply.input_tokens, reply.output_tokens, checker)
                purse.settle(reservation, reserved, billed)
            return {**reply.body, "usage": {"in": reply.input_tokens or 0, "out": reply.output_tokens or 0, "paise": billed}}
        except (sqlite3.Error, BudgetUnavailable):
            return error(503, "busy")

    @app.get("/v1/agent/status")
    def status():
        return {"on": bool(online), "private": bool(online and private), "contract": VERSION}

    @app.post("/v1/agent/installations")
    def installation(request: Request):
        if not online:
            return error(403, "off")
        if demo_token and not hmac.compare_digest(request.headers.get("x-unfoldit-demo", "").encode(), demo_token):
            return error(401, "token")
        network = request.client.host if request.client else ""
        if vercel:
            try:
                network = str(ipaddress.ip_address(request.headers.get("x-vercel-forwarded-for", "")))
            except ValueError:
                return error(503, "busy")
        try:
            if not purse.install(_sign(key, "network", network)):
                return error(429, "used-up")
        except (sqlite3.Error, BudgetUnavailable):
            return error(503, "busy")
        return {"token": _seal(key, "installation", secrets.token_hex(16), "", 7 * 86400)}

    @app.post("/v1/agent/runs")
    def new_run(request: Request):
        if not online:
            return error(403, "off")
        phone = phone_of(request)
        if not phone:
            return error(401, "token")
        return {"run": _seal(key, "run", secrets.token_hex(16), phone, 900)}

    @app.post("/v1/agent/turn")
    async def turn(request: Request):
        if not online:
            return error(403, "off")
        body = await body_of(request)
        if isinstance(body, JSONResponse):
            return body
        if set(body) != {"contract", "run", "private", "view", "history"}:
            return error(400, "shape")
        authorized = authorize(request, body)
        if isinstance(authorized, JSONResponse):
            return authorized
        view, history = body["view"], body["history"]
        role = view.get("role") if isinstance(view, dict) else None
        if role not in ("reader", "conductor") or not fits(view, CONTRACT["views"][role]):
            return error(400, "shape")
        if not valid_history(history, reader=role == "reader"):
            return error(400, "shape")
        selected_model = hindi_model if role == "conductor" and view["language"] == "hi" else model_name
        return await run_in_threadpool(call, *authorized, turn_request(view, history, selected_model), reader=role == "reader")

    @app.post("/v1/agent/decide")
    async def decide(request: Request):
        if not online:
            return error(403, "off")
        body = await body_of(request)
        if isinstance(body, JSONResponse):
            return body
        if set(body) != {"contract", "run", "private", "question", "items"}:
            return error(400, "shape")
        authorized = authorize(request, body)
        if isinstance(authorized, JSONResponse):
            return authorized
        question, items = body["question"], body["items"]
        if question not in CONTRACT["questions"] or type(items) is not list or not 1 <= len(items) <= 12 or not all(
            type(item) is dict and set(item) == {"sentence", "evidence"}
            and all(type(value) is str and 0 < len(value) <= 8_000 for value in item.values()) for item in items
        ):
            return error(400, "shape")
        return await run_in_threadpool(call, *authorized, decision_request(question, items), count=len(items))

    async def web_access(request, fields):
        if not online or searcher is None:
            return error(403, "off")
        body = await body_of(request)
        if isinstance(body, JSONResponse):
            return body
        if set(body) != {"contract", "run", "private", *fields}:
            return error(400, "shape")
        access = authorize(request, body)
        if isinstance(access, JSONResponse):
            return access
        return body, access[1]

    def web_call(run, action, operation):
        try:
            if not purse.web(run, action):
                return error(429, "used-up")
            return operation()
        except (sqlite3.Error, BudgetUnavailable, WebUnavailable):
            return error(503, "busy")

    @app.post("/v1/agent/search")
    async def search(request: Request):
        access = await web_access(request, ("query", "site"))
        if isinstance(access, JSONResponse):
            return access
        body, run = access
        query, site = safe_query(body["query"]), site_name(body["site"])
        if not query or (body["site"] is not None and site is None):
            return error(400, "shape")

        def results():
            found = searcher.search(query, site)
            return {"results": [
                {**{name: value for name, value in entry.items() if name != "url"}, "id": f"r{index}",
                 "note": _seal(key, "web-result", entry["url"], run, 600)}
                for index, entry in enumerate(found, 1)
            ]}

        return await run_in_threadpool(web_call, run, "search", results)

    @app.post("/v1/agent/page")
    async def page(request: Request):
        access = await web_access(request, ("note",))
        if isinstance(access, JSONResponse):
            return access
        body, run = access
        opened = _open(key, "web-result", body["note"], maximum=4096)
        if not opened or opened[1] != run:
            return error(401, "token")
        return await run_in_threadpool(web_call, run, "page", lambda: page_reader(opened[0]))

    return app


app = create_app()

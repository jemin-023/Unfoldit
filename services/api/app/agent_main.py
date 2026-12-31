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
from dataclasses import dataclass
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool
from starlette.requests import ClientDisconnect

from .agent.model import (
    CONTRACT, DEFAULT_HINDI_MODEL, DEFAULT_MODEL, ModelError, SarvamModel,
    decision_request, fits, parse_reply, turn_request, valid_history,
)
from .agent.prices import cost, load_prices, paise, price_of
from .agent.purse import WEB_LIMITS, OpenPurse, Purse, today
from .agent.redis_purse import BudgetUnavailable, RedisPurse
from .agent.senses import MAX_PICTURE, MAX_SOUND, MAX_SPOKEN, PAGE, SarvamSenses, decoded, seconds_of, sound_cost, speech_cost
from .agent.web import TavilySearch, WebUnavailable, public_url, read_page, safe_query, site_name

MAX_BODY = 256 * 1024
VERSION = CONTRACT["version"]
MODELS = {"sarvam-105b", "deepseekv4.1-flash-1214"}
CEILINGS = {"total": 30_000, "daily": 10_000, "network": 5_000, "phone": 1_500, "run": 200}


def error(status, code):
    return JSONResponse({"code": code}, status_code=status)


async def body_of(request, limit=MAX_BODY):
    raw = bytearray()
    try:
        async for chunk in request.stream():
            if len(raw) + len(chunk) > limit:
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


def _number(name, default):
    value = int(os.environ.get(name) or default)
    if value <= 0:
        raise ValueError(name)
    return value


def configured_purse():
    """None if a setting is wrong, or if the hosted gateway has no place for its counters. The gateway then stays off."""
    if os.environ.get("AGENT_NO_LIMITS", "").strip() == "on":
        return OpenPurse()
    try:
        ceilings = {name: _number(f"AGENT_{name.upper()}_PAISE", default) for name, default in CEILINGS.items()}
        searches = {"day": _number("AGENT_SEARCHES_PER_DAY", WEB_LIMITS["search"]["day"]), "month": _number("AGENT_SEARCHES_PER_MONTH", WEB_LIMITS["search"]["month"])}
        web = {**WEB_LIMITS, "search": {**WEB_LIMITS["search"], **searches}}
        origin = os.environ.get("UPSTASH_REDIS_REST_URL", "")
        token = os.environ.get("UPSTASH_REDIS_REST_TOKEN", "")
        if os.environ.get("VERCEL") == "1" or origin or token:
            return RedisPurse(origin, token, ceilings=tuple(ceilings.values()), web=web)
        return Purse(Path(os.environ.get("AGENT_DB") or "agent-spend.db"), **ceilings, web=web)
    except ValueError:
        return None


def why_off(*, enabled, key, model, purse, prices, models):
    """For the person who runs the gateway. It names settings and never their values."""
    missing = []
    if not enabled:
        missing.append("AGENT_ON is not on")
    if model is None:
        missing.append("SARVAM_API_KEY is empty")
    if len(key) < 32:
        missing.append("AGENT_SIGNING_KEY is empty or shorter than 32 characters")
    if purse is None:
        missing.append("a ceiling is not a positive number, or UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are missing or wrong")
    if prices is None:
        missing.append("AGENT_PRICES is not valid")
    if not models <= MODELS:
        missing.append("AGENT_MODEL, AGENT_READER_MODEL or AGENT_HINDI_MODEL names an unknown model")
    return missing


@dataclass
class Settings:
    key: bytes
    model: object
    purse: object
    prices: dict | None
    model_name: str
    reader_model: str
    hindi_model: str
    compact: bool
    missing: list
    reader: object
    senses: object


def agent_settings(*, model=None, purse=None, signing_key=None, enabled=None, compact=None, senses=None):
    """Read once, at the start. An empty line in .env means the first value."""
    key = signing_key if signing_key is not None else os.environ.get("AGENT_SIGNING_KEY", "").strip().encode()
    if enabled is None:
        enabled = os.environ.get("AGENT_ON", "").strip() == "on"
    provider_key = os.environ.get("SARVAM_API_KEY", "").strip()
    # Two keys share the work. The first answers: Conductor, Writer, Researcher and Checker. The second reads and listens: page pictures,
    # the Reader and both directions of the voice. With one key that one does everything, and each takes over when the other is empty.
    reading_key = os.environ.get("SARVAM_READING_KEY", "").strip()
    reader = model
    if model is None and provider_key:
        model = reader = SarvamModel(provider_key, spare=reading_key or None)
        if reading_key:
            reader = SarvamModel(reading_key, spare=provider_key)
        senses = senses or SarvamSenses(reading_key or provider_key, spare=provider_key if reading_key else None)
    if purse is None:
        purse = configured_purse()
    try:
        prices = load_prices()
    except ValueError:
        prices = None
    if compact is None:
        compact = os.environ.get("AGENT_READER", "").strip() == "compact"
    model_name = os.environ.get("AGENT_MODEL") or DEFAULT_MODEL
    reader_model = os.environ.get("AGENT_READER_MODEL") or model_name
    hindi_model = os.environ.get("AGENT_HINDI_MODEL") or DEFAULT_HINDI_MODEL
    missing = why_off(enabled=enabled, key=key, model=model, purse=purse, prices=prices, models={model_name, reader_model, hindi_model})
    return Settings(key, model, purse, prices, model_name, reader_model, hindi_model, compact, missing, reader, senses)


def create_app(*, model=None, purse=None, signing_key=None, private=None, enabled=None, searcher=None, page_reader=read_page, compact=None, senses=None):
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    settings = agent_settings(model=model, purse=purse, signing_key=signing_key, enabled=enabled, compact=compact, senses=senses)
    senses = settings.senses
    key, model, purse, prices, compact = settings.key, settings.model, settings.purse, settings.prices, settings.compact
    model_name, reader_model, hindi_model = settings.model_name, settings.reader_model, settings.hindi_model
    if private is None:
        private = os.environ.get("AGENT_PRIVATE", "").strip() == "on"
    if searcher is None and (search_keys := [value for name in ("TAVILY_API_KEY", "TAVILY_SPARE_KEY") if (value := os.environ.get(name, "").strip())]):
        searcher = TavilySearch(search_keys[0], spare=search_keys[1] if len(search_keys) > 1 else None)
    online = not settings.missing
    app.state.missing = settings.missing
    app.state.search = searcher is not None
    app.state.private = private
    vercel = os.environ.get("VERCEL") == "1"
    demo_token = os.environ.get("AGENT_DEMO_TOKEN", "").strip().encode()

    def mark_for(phone):
        # The same text on the same phone gets the same frame, and nobody without the key can guess it.
        return lambda text: _sign(key, "frame", phone + "." + text)[:32]

    def phone_of(request):
        token = request.headers.get("authorization", "").removeprefix("Bearer ")
        return _open(key, "installation", token)

    def network_of(request):
        """A keyed digest that changes every day. It cannot be turned back into the address. None if the host does not name one."""
        address = request.client.host if request.client else ""
        if vercel:
            try:
                address = str(ipaddress.ip_address(request.headers.get("x-vercel-forwarded-for", "")))
            except ValueError:
                return None
        return _sign(key, "network", today() + "." + address)[:32]

    def authorize(request, body):
        phone = (phone_of(request) or (None,))[0]
        run = _open(key, "run", body.get("run"))
        if not phone or not run or run[1] != phone:
            return error(401, "token")
        if body.get("contract") != VERSION:
            return error(409, "update")
        if type(body.get("private")) is not bool:
            return error(400, "shape")
        if body["private"] and not private:
            return error(403, "off")
        network = network_of(request)
        return (phone, run[0], network) if network else error(503, "busy")

    def settled(reservation, reserved, billed):
        """If the counter cannot be reached, the higher sum stays booked. An answer that was paid for is given out all the same."""
        try:
            purse.settle(reservation, reserved, billed)
        except (sqlite3.Error, BudgetUnavailable):
            pass

    def call(phone, run, network, wire, *, role=None, view=None, count=None):
        price = price_of(prices, wire["model"], today())
        # The most this call can cost: every byte a token, nothing from the provider's memory, and the longest answer.
        reserved = cost(price, len(json.dumps(wire, ensure_ascii=False).encode()) + 1024, wire.get("max_tokens", 0))
        try:
            reservation = purse.reserve(phone, run, reserved, network)
            if reservation is None:
                return error(429, "used-up")
            try:
                response = (settings.reader if role == "reader" else model).request("/systemone" if count is not None else "/chat/completions", wire)
            except ModelError as failure:
                if failure.unpaid:
                    settled(reservation, reserved, 0)
                return error({"busy": 503, "off": 403}.get(failure.code, 504), failure.code)
            reply = parse_reply(response, role=role, view=view, count=count, compact=compact)
            billed = reserved
            if reply.input_tokens is not None and reply.output_tokens is not None:
                billed = cost(price, reply.input_tokens, reply.output_tokens, reply.cached_tokens)
                settled(reservation, reserved, billed)
            return {**reply.body, "usage": {"in": reply.input_tokens or 0, "out": reply.output_tokens or 0, "paise": paise(billed),
                                            "cached": reply.cached_tokens, "milli": billed}}
        except (sqlite3.Error, BudgetUnavailable):
            return error(503, "busy")

    @app.get("/v1/agent/status")
    def status():
        return {"on": online, "private": bool(online and private), "search": bool(online and searcher is not None), "senses": bool(online and senses is not None), "watch": bool(online and searcher is not None), "contract": VERSION}

    @app.post("/v1/agent/installations")
    def installation(request: Request):
        if not online:
            return error(403, "off")
        if demo_token and not hmac.compare_digest(request.headers.get("x-unfoldit-demo", "").encode(), demo_token):
            return error(401, "token")
        network = network_of(request)
        if not network:
            return error(503, "busy")
        try:
            if not purse.install(network):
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
        return {"run": _seal(key, "run", secrets.token_hex(16), phone[0], 900)}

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
        if type(role) is not str or role not in CONTRACT["roles"] or not fits(view, CONTRACT["views"][role]) or not valid_history(history, role):
            return error(400, "shape")
        if role == "researcher" and searcher is None or role == "conductor" and view["canSearch"] and searcher is None:
            return error(403, "off")
        chosen = reader_model if role == "reader" else hindi_model if view.get("language") == "hi" else model_name
        wire = turn_request(view, history, chosen, mark=mark_for(authorized[0]), compact=compact)
        return await run_in_threadpool(call, *authorized, wire, role=role, view=view)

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
        if question == "answer-check" and len(items) < 2:
            return error(400, "shape")
        return await run_in_threadpool(call, *authorized, decision_request(question, items, mark=mark_for(authorized[0])), count=len(items))

    async def sense(request, field, limit, prepare):
        """One picture, sound or sentence. `prepare` gives what the call costs, what is done, and the name of the answer, or None."""
        if not online or senses is None:
            return error(403, "off")
        body = await body_of(request, limit)
        if isinstance(body, JSONResponse):
            return body
        if set(body) != {"contract", "run", "private", "language", field} or body["language"] not in ("en", "hi"):
            return error(400, "shape")
        access = authorize(request, body)
        if isinstance(access, JSONResponse):
            return access
        ready = prepare(body[field], body["language"])
        if ready is None:
            return error(400, "shape")
        price, act, name = ready

        def go():
            try:
                reservation = purse.reserve(access[0], access[1], price, access[2])
                if reservation is None:
                    return error(429, "used-up")
                try:
                    return {name: act(), "usage": {"in": 0, "out": 0, "paise": paise(price), "cached": 0, "milli": price}}
                except ModelError as failure:
                    if failure.unpaid:
                        settled(reservation, price, 0)
                    return error({"busy": 503, "off": 403}.get(failure.code, 504), failure.code)
            except (sqlite3.Error, BudgetUnavailable):
                return error(503, "busy")
        return await run_in_threadpool(go)

    @app.post("/v1/agent/look")
    async def look(request: Request):
        def prepare(value, language):
            picture = decoded(value, MAX_PICTURE)
            return (PAGE, lambda: senses.look(picture, language), "lines") if picture and picture[:3] == b"\xff\xd8\xff" else None
        return await sense(request, "picture", MAX_PICTURE * 4 // 3 + 4096, prepare)

    @app.post("/v1/agent/hear")
    async def hear(request: Request):
        def prepare(value, language):
            sound = decoded(value, MAX_SOUND)
            seconds = seconds_of(sound) if sound else None
            return (sound_cost(seconds), lambda: senses.hear(sound, language), "text") if seconds and seconds >= 0.3 else None
        return await sense(request, "sound", MAX_SOUND * 4 // 3 + 4096, prepare)

    @app.post("/v1/agent/speak")
    async def speak(request: Request):
        def prepare(value, language):
            good = type(value) is str and value.strip() and len(value) <= MAX_SPOKEN
            return (speech_cost(len(value)), lambda: senses.speak(value, language), "sound") if good else None
        return await sense(request, "text", MAX_BODY, prepare)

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
        return body, access

    def web_call(access, body, action, asked, operation, good):
        """Public answers are kept for a day and shared, so the same search is paid once. One that came from a private paper is never kept."""
        phone, run, _ = access
        name = f"kept:{action}:" + _sign(key, "kept", asked)
        try:
            found = purse.recall(name)
            if found is None:
                if not purse.web(phone, run, action):
                    return error(429, "used-up")
                found = operation()
                if good(found) and not body["private"]:
                    purse.remember(name, found)
            return found
        except (sqlite3.Error, BudgetUnavailable, WebUnavailable):
            return error(503, "busy")

    @app.post("/v1/agent/search")
    async def search(request: Request):
        opened = await web_access(request, ("query", "site"))
        if isinstance(opened, JSONResponse):
            return opened
        body, access = opened
        query, site = safe_query(body["query"]), site_name(body["site"])
        if not query or (body["site"] is not None and site is None):
            return error(400, "shape")
        found = await run_in_threadpool(web_call, access, body, "search", json.dumps([query.casefold(), site]), lambda: searcher.search(query, site), bool)
        if isinstance(found, JSONResponse):
            return found
        return {"results": [
            {**{name: value for name, value in entry.items() if name != "url"}, "id": f"r{index}",
             "note": _seal(key, "web-result", entry["url"], access[1], 600)}
            for index, entry in enumerate(found, 1)
        ]}

    @app.post("/v1/agent/page")
    async def page(request: Request):
        opened = await web_access(request, ("note",))
        if isinstance(opened, JSONResponse):
            return opened
        body, access = opened
        note = _open(key, "web-result", body["note"], maximum=4096)
        if not note or note[1] != access[1]:
            return error(401, "token")
        return await run_in_threadpool(web_call, access, body, "page", note[0], lambda: page_reader(note[0]), lambda found: "failure" not in found)

    @app.post("/v1/agent/watch")
    async def watch(request: Request):
        """A public page that somebody chose to watch, read again. Never answered from what was kept, because an old text would hide a change."""
        opened = await web_access(request, ("url",))
        if isinstance(opened, JSONResponse):
            return opened
        body, (phone, run, _) = opened
        url = public_url(body["url"])
        if not url:
            return error(400, "shape")

        def read():
            try:
                return page_reader(url) if purse.web(phone, run, "page") else error(429, "used-up")
            except (sqlite3.Error, BudgetUnavailable, WebUnavailable):
                return error(503, "busy")
        return await run_in_threadpool(read)

    return app


app = create_app()

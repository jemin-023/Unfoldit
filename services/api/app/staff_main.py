"""The review page, on this PC only. It is a separate app, so that the public one has no staff address at all."""

import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles

from .signing import load_key
from .staff import router

PAGE = Path(__file__).resolve().parents[2] / "review" / "public"


def revoked() -> tuple[str, ...]:
    return tuple(k for k in os.environ.get("UNFOLDIT_REVOKED_KEYS", "").split(",") if k)


@asynccontextmanager
async def start(app: FastAPI) -> AsyncIterator[None]:
    app.state.key, app.state.revoked = load_key(), revoked()
    yield


app = FastAPI(title="UnfoldIt review", version="0.0.0", lifespan=start, docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def strict(request: Request, go):
    r = await go(request)
    r.headers["X-Frame-Options"] = "SAMEORIGIN"
    r.headers["Referrer-Policy"] = "no-referrer"
    if not request.url.path.startswith("/staff/blobs/"):
        r.headers["Content-Security-Policy"] = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"
    return r


app.include_router(router)
app.mount("/", StaticFiles(directory=PAGE, html=True))

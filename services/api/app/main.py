"""The public side. This is the only part that may ever be reached from outside this PC."""

import time

from fastapi import FastAPI, Request, Response

from .backup import router as backup
from .limit import Limit
from .publisher import router
from .speech import router as speech
from .status import router as status

app = FastAPI(title="UnfoldIt API", version="0.0.0", docs_url=None, redoc_url=None, openapi_url=None)
app.state.limit = Limit()
# One backup is many small requests, so it has a count of its own.
app.state.backup_limit = Limit(1200, 6000)


@app.middleware("http")
async def limited(request: Request, go):
    peer = request.client.host if request.client else ""
    # Through the tunnel everybody arrives from this PC itself, and Cloudflare says who asked. From anywhere else the header is not believed.
    who = request.headers.get("cf-connecting-ip", peer) if peer in ("127.0.0.1", "::1") else peer
    limit = app.state.backup_limit if request.url.path.startswith("/v1/backup/") else app.state.limit
    if not limit.allows(who[:64], time.monotonic()):
        return Response(status_code=429, headers={"Retry-After": "60"})
    return await go(request)


app.include_router(router)
app.include_router(speech)
app.include_router(backup)
app.include_router(status)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

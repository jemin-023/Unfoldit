"""The public side. This is the only part that may ever be reached from outside this PC."""

import time
from collections import deque

from fastapi import FastAPI, Request, Response

from .publisher import router
from .speech import router as speech

EACH, ALL, WINDOW = 60, 600, 60.0


class Limit:
    """How often in the last minute, by address and in total. Kept in memory only and never written down."""

    def __init__(self) -> None:
        self.all: deque[tuple[float, str]] = deque()
        self.each: dict[str, int] = {}

    def allows(self, who: str, now: float) -> bool:
        while self.all and self.all[0][0] <= now - WINDOW:
            _, old = self.all.popleft()
            self.each[old] -= 1
            if not self.each[old]:
                del self.each[old]
        if len(self.all) >= ALL or self.each.get(who, 0) >= EACH:
            return False
        self.all.append((now, who))
        self.each[who] = self.each.get(who, 0) + 1
        return True


app = FastAPI(title="UnfoldIt API", version="0.0.0", docs_url=None, redoc_url=None, openapi_url=None)
app.state.limit = Limit()


@app.middleware("http")
async def limited(request: Request, go):
    peer = request.client.host if request.client else ""
    # Through the tunnel everybody arrives from this PC itself, and Cloudflare says who asked. From anywhere else the header is not believed.
    who = request.headers.get("cf-connecting-ip", peer) if peer in ("127.0.0.1", "::1") else peer
    if not app.state.limit.allows(who[:64], time.monotonic()):
        return Response(status_code=429, headers={"Retry-After": "60"})
    return await go(request)


app.include_router(router)
app.include_router(speech)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

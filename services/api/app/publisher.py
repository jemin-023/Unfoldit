"""Test publisher. It serves the public update files and decides, by its own clock, which updates are out.

The clock exists only here, on the PC. Set UNFOLDIT_PUBLISHER_CLOCK to a time such as 2024-11-20T00:00:00Z
to hold updates back. Without it the PC's own time is used.
"""

import json
import os
from datetime import UTC, datetime
from pathlib import Path

from fastapi import APIRouter, HTTPException, Query, Response

FEED = Path(__file__).resolve().parents[3] / "packages" / "fixtures" / "feed"
router = APIRouter(prefix="/v1")


def now() -> datetime:
    fixed = os.environ.get("UNFOLDIT_PUBLISHER_CLOCK")
    return datetime.fromisoformat(fixed) if fixed else datetime.now(UTC)


def _load(name: str) -> dict:
    return json.loads((FEED / name).read_text(encoding="utf-8"))


def _out(bundle: str) -> list[dict]:
    """The updates that are out, in order. The list stops at the first one that is not."""
    events = _load("feed.json")["bundles"].get(bundle)
    if events is None:
        raise HTTPException(404)
    times = {e["id"]: datetime.fromisoformat(e["out"]) for e in _load("bundles.json")[bundle]}
    out = []
    for event in events:
        if times[event["id"]] > now():
            break
        out.append(event)
    return out


@router.get("/bundles/{bundle}/events")
def events(bundle: str, after: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=20)) -> dict:
    rest = [e for e in _out(bundle) if e["seq"] > after]
    page = rest[:limit]
    return {"bundle": bundle, "after": after, "events": page, "next": page[-1]["seq"] if page else after, "more": len(rest) > len(page)}


@router.get("/releases/{release}")
def release(release: str) -> Response:
    feed = _load("feed.json")
    if release not in {e["release"] for b in feed["bundles"] for e in _out(b)}:
        raise HTTPException(404)
    return Response(feed["releases"][release], media_type="application/json")

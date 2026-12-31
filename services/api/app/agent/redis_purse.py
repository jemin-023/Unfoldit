"""Atomic Phase 15 counters for the hosted gateway."""

import json
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import Request, build_opener

from .model import NoRedirect
from .purse import Purse


class BudgetUnavailable(Exception):
    """A reservation's outcome is unknown, so the model must not be called again."""


_RESERVE = """
local amount = tonumber(ARGV[1])
for i, key in ipairs(KEYS) do
    local used = tonumber(redis.call('GET', key) or '0')
    if used + amount > tonumber(ARGV[1 + i]) then
        return 0
    end
end
for i, key in ipairs(KEYS) do
    redis.call('INCRBY', key, amount)
    local lifetime = tonumber(ARGV[1 + #KEYS + i])
    if lifetime > 0 then
        redis.call('EXPIRE', key, lifetime)
    end
end
return 1
"""

_SETTLE = """
for _, key in ipairs(KEYS) do
    local old = redis.call('GET', key)
    if old then
        redis.call('INCRBY', key, math.max(-tonumber(old), tonumber(ARGV[1])))
    end
end
return 1
"""


class RedisPurse:
    def __init__(self, origin, token, *, ceilings, opener=None):
        url = urlsplit(origin)
        if (
            url.scheme != "https" or not url.hostname or not url.hostname.endswith(".upstash.io")
            or url.port is not None or url.username or url.password or url.path not in ("", "/")
            or url.query or url.fragment or not token
        ):
            raise ValueError("Invalid hosted budget configuration")
        self.origin = origin.rstrip("/")
        self.token = token
        self.ceilings = ceilings
        self.opener = opener or build_opener(NoRedirect())

    def _eval(self, script, keys, *args):
        command = ["EVAL", script, str(len(keys)), *keys, *(str(value) for value in args)]
        request = Request(self.origin, json.dumps(command).encode(), {
            "Authorization": "Bearer " + self.token, "Content-Type": "application/json",
        })
        try:
            with self.opener.open(request, timeout=5) as response:
                reply = json.loads(response.read(4096))
            if isinstance(reply, dict) and "error" not in reply and type(reply.get("result")) is int and reply["result"] in (0, 1):
                return reply["result"] == 1
        except (URLError, OSError, ValueError):
            pass
        raise BudgetUnavailable

    def reserve(self, phone, run, amount):
        day = Purse.day()
        ids = tuple("unfoldit:{agent-1}:" + key for key in ("total", f"day:{day}", f"day:{day}:{phone}", f"run:{run}"))
        return ids if self._eval(_RESERVE, ids, amount, *self.ceilings, 0, 172800, 172800, 1800) else None

    def settle(self, reservation, reserved, billed):
        if billed != reserved:
            self._eval(_SETTLE, reservation, billed - reserved)

    def install(self, network):
        key = f"unfoldit:{{agent-1}}:install:{Purse.day()}:{network}"
        return self._eval(_RESERVE, (key,), 1, 50, 172800)

    def web(self, run, action):
        key = f"unfoldit:{{agent-1}}:web:{action}"
        limit = 3 if action == "search" else 5
        return self._eval(_RESERVE, (f"{key}:day:{Purse.day()}", f"{key}:run:{run}"), 1, 100, limit, 172800, 1800)

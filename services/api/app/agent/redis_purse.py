"""The same counters for the hosted gateway, where many copies of the program run at once and none has a disk."""

import json
from http.client import HTTPException
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import Request, build_opener

from .model import NoRedirect
from .purse import DAY, INSTALLS, WEB_LIMITS, spend_keys, today, web_keys

LARGEST = 200_000


class BudgetUnavailable(Exception):
    """A reservation's outcome is unknown, so the model must not be called again."""


# One script is one step for Redis, so two copies of the gateway cannot both take the last rupee.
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
    def __init__(self, origin, token, *, ceilings, web=None, opener=None):
        url = urlsplit(origin)
        if (
            url.scheme != "https" or not url.hostname or not url.hostname.endswith(".upstash.io")
            or url.port is not None or url.username or url.password or url.path not in ("", "/")
            or url.query or url.fragment or not token
        ):
            raise ValueError("Invalid hosted budget configuration")
        self.origin = origin.rstrip("/")
        self.token = token
        self.ceilings = tuple(1000 * paise for paise in ceilings)
        self.web_limits = web or WEB_LIMITS
        self.opener = opener or build_opener(NoRedirect())

    def _command(self, *command):
        request = Request(self.origin, json.dumps(command).encode(), {
            "Authorization": "Bearer " + self.token, "Content-Type": "application/json",
        })
        try:
            with self.opener.open(request, timeout=5) as response:
                reply = json.loads(response.read(2 * LARGEST))
            if isinstance(reply, dict) and "error" not in reply and "result" in reply:
                return reply["result"]
        except (URLError, OSError, HTTPException, ValueError):
            pass
        raise BudgetUnavailable

    def _eval(self, script, keys, *args):
        result = self._command("EVAL", script, str(len(keys)), *keys, *(str(value) for value in args))
        if type(result) is int and result in (0, 1):
            return result == 1
        raise BudgetUnavailable

    @staticmethod
    def _names(keys):
        # The braces keep all counters of one script on one machine. "m" says that the unit is a thousandth of a paisa.
        return tuple("unfoldit:{agent-1}:m:" + key for key in keys)

    def reserve(self, phone, run, amount, network=""):
        keys = self._names(spend_keys(today(), phone, network, run))
        return keys if self._eval(_RESERVE, keys, amount, *self.ceilings, 0, 2 * DAY, 2 * DAY, 2 * DAY, 1800) else None

    def settle(self, reservation, reserved, billed):
        if billed != reserved:
            self._eval(_SETTLE, reservation, billed - reserved)

    def install(self, network):
        return self._eval(_RESERVE, self._names((f"install:{today()}:{network}",)), 1, INSTALLS, 2 * DAY)

    def web(self, phone, run, action):
        limits = self.web_limits[action]
        return self._eval(_RESERVE, self._names(web_keys(today(), phone, run, action)), 1, *(limits[k] for k in ("day", "month", "phone", "run")),
                          2 * DAY, 33 * DAY, 2 * DAY, 1800)

    def recall(self, key):
        try:
            found = self._command("GET", *self._names((key,)))
            return json.loads(found) if isinstance(found, str) else None
        except (BudgetUnavailable, ValueError):
            return None

    def remember(self, key, value):
        text = json.dumps(value, ensure_ascii=False)
        if len(text.encode()) > LARGEST:
            return
        try:
            self._command("SET", *self._names((key,)), text, "EX", str(DAY))
        except BudgetUnavailable:
            pass

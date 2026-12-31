"""The second key is asked only when the first is turned away."""

import io
import json
from urllib.error import HTTPError

import pytest

from app.agent.model import SarvamModel
from app.agent.web import TavilySearch, WebUnavailable

FOUND = {"results": [{"url": "https://www.indiapost.gov.in/a", "title": "Tariff", "content": "Rates"}]}


class Opener:
    header = "Authorization"

    def __init__(self, *codes):
        self.codes, self.keys = list(codes), []

    def open(self, request, timeout):
        self.keys.append(request.get_header(self.header))
        code = self.codes.pop(0)
        if code != 200:
            raise HTTPError(request.full_url, code, "", {}, None)
        return io.BytesIO(json.dumps(FOUND).encode())


@pytest.mark.parametrize("code", [401, 403, 429, 432, 433])
def test_the_spare_key_takes_over(code):
    opener = Opener(code, 200)
    assert TavilySearch("one", opener, spare="two").search("speed post", None)[0]["title"] == "Tariff"
    assert opener.keys == ["Bearer one", "Bearer two"]


def test_the_first_key_is_enough():
    opener = Opener(200)
    TavilySearch("one", opener, spare="two").search("speed post", None)
    assert opener.keys == ["Bearer one"]


@pytest.mark.parametrize("codes, spare", [((432,), None), ((432, 432), "two"), ((500,), "two")])
def test_it_gives_up(codes, spare):
    opener = Opener(*codes)
    with pytest.raises(WebUnavailable):
        TavilySearch("one", opener, spare=spare).search("speed post", None)
    assert len(opener.keys) == len(codes)


def test_a_busy_sarvam_key_is_followed_by_the_other_one():
    opener = Opener(429, 200)
    opener.header = "Api-subscription-key"
    SarvamModel("one", spare="two", opener=opener, wait=lambda _: None).request("/chat/completions", {})
    assert opener.keys == ["one", "two"]

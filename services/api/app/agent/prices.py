"""What a call costs, in thousandths of a paisa. Prices are rupees for a million tokens before GST: input, cached input, output."""

import json
import math
import os

GST = 1.18
# Read on 31 December 2026 at https://www.sarvam.ai/token-factory/pricing. The introductory prices run "through the end of 2026" and no page
# names the next ones, so from 1 January the last published list of 10 October 2026 counts, which is higher. AGENT_PRICES replaces both.
PRICES = {
    "sarvam-105b": (("2026-12-31", (10, 0.25, 25)), (None, (15, 5, 60))),
    "deepseekv4.1-flash-1214": (("2026-12-31", (14, 0.25, 55)), (None, (25, 0.5, 105))),
    "sarvam-prism": ((None, (4, 4, 0)),),
}


def load_prices(text=None):
    """The table above, with what AGENT_PRICES says instead: {"sarvam-105b": [10, 0.25, 25]}."""
    text = os.environ.get("AGENT_PRICES", "") if text is None else text
    table = dict(PRICES)
    if text.strip():
        given = json.loads(text)
        if type(given) is not dict or not set(given) <= set(PRICES):
            raise ValueError("AGENT_PRICES names an unknown model")
        for model, price in given.items():
            if type(price) is not list or len(price) != 3 or not all(type(x) in (int, float) and 0 <= x < 10_000 for x in price):
                raise ValueError("AGENT_PRICES needs three numbers for each model")
            table[model] = ((None, tuple(price)),)
    return table


def price_of(table, model, day):
    return next(price for until, price in table[model] if until is None or day <= until)


def cost(price, tokens_in, tokens_out, cached=0):
    """₹1 for a million tokens is a tenth of a thousandth of a paisa for one. Always rounded up."""
    fresh, held, out = price
    cached = min(max(cached, 0), tokens_in)
    return math.ceil(((tokens_in - cached) * fresh + cached * held + tokens_out * out) * GST / 10 - 1e-9)


def paise(milli):
    return -(-milli // 1000)

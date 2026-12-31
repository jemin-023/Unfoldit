"""What AI costs for each paper, question and user, worked out from the requests that the real app code and the real gateway make.

    uv run --project services/api python scripts/agent-cost.py                    this code
    uv run --project services/api python scripts/agent-cost.py --repo OTHER       another checkout, for a comparison

Nothing is sent and nothing is spent. A stand-in takes the place of Sarvam. It knows the right answers of the development papers, writes them in
the asked form, and counts every request. TOKENS ARE ESTIMATED from the characters, because the tokenizers are not here. `--check` compares the
estimate with the three documents and the 80 questions that were run live on 31 December 2026.
"""

import argparse
import json
import re
import socket
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument("--repo", type=Path, default=HERE)
parser.add_argument("--compact", action="store_true", help="the shorter form of a reading (AGENT_READER=compact)")
parser.add_argument("--papers", choices=("short", "receipt", "notice"), default="short", help="the 20 development papers of 4 lines, receipts of 40 lines, or notices of 120 lines")
parser.add_argument("--check", action="store_true", help="compare the estimate with what was booked live")
parser.add_argument("--json", action="store_true")
args = parser.parse_args()
sys.path.insert(0, str(args.repo / "services" / "api"))

import uvicorn  # noqa: E402

from app.agent import model as adapter  # noqa: E402
from app.agent.purse import Purse  # noqa: E402
from app.agent_main import create_app  # noqa: E402

GST = 1.18
# Rupees for a million tokens before GST: input, cached input, output. December is Sarvam's page of 31 December 2026, January the last published list.
PRICES = {
    "December 2026": {"sarvam-105b": (10, 0.25, 25), "deepseekv4.1-flash-1214": (14, 0.25, 55), "sarvam-prism": (4, 4, 0)},
    "January 2027, if the October list returns": {"sarvam-105b": (15, 5, 60), "deepseekv4.1-flash-1214": (25, 0.5, 105), "sarvam-prism": (4, 4, 0)},
}
KINDS = ("read", "label", "answer", "check")
VALUE = re.compile(r"(?:₹|Rs\.? ?|INR ?)[\d,]+(?:\.\d+)?|\b\d+ (?:days?|weeks?|months?|years?|hours?|दिन|सप्ताह|महीने|माह|साल)")


def tokens(text: str) -> int:
    """DeepSeek's own rule of thumb is 0.3 token for a Latin character. Devanagari takes about twice as many."""
    plain = sum(1 for c in text if ord(c) < 0x250)
    return round(plain * 0.3 + (len(text) - plain) * 0.6)


class StandIn:
    def __init__(self, papers):
        self.answers = {q["goal"]: (q["expected"], p) for p in papers for q in p["questions"]}
        self.sums = {tuple(p["lines"]): p.get("sum") for p in papers}
        self.calls = []
        self.lock = threading.Lock()
        self.seen = set()

    def _cached(self, model, text):
        """Tokens of the longest beginning that the provider has seen, in blocks as such stores keep them. It is an estimate as well: Sarvam names a price for it and no rule."""
        block, held = 256, 0
        with self.lock:
            for end in range(block, len(text), block):
                key = (model, hash(text[:end]))
                if key in self.seen:
                    held = end
                self.seen.add(key)
        return tokens(text[:held])

    def request(self, endpoint, body):
        if endpoint == "/systemone":
            sent = body["state"] + "".join(q["instructions"] for q in body["questions"].values())
            answers = {key: {"noul": self._judge(body, key)} for key in body["questions"]}
            labels = any("label accurately" in q["instructions"] for q in body["questions"].values())
            self._note("label" if labels else "check", body["model"], tokens(sent), 0, 0)
            return {"answers": answers, "usage": {"input_tokens": tokens(sent), "output_tokens": 0}}
        reading = "response_format" in body
        # Tools and the form of the answer reach the model as text before the messages.
        head = json.dumps(body.get("tools") or body["response_format"]["json_schema"]["schema"])
        text = head + "".join(m["content"] + json.dumps(m.get("tool_calls", "")) for m in body["messages"])
        if reading:
            out = json.dumps(self._read(body), ensure_ascii=False)
            message, finish = {"content": out}, "stop"
        else:
            out = json.dumps(self._answer(body), ensure_ascii=False)
            message, finish = {"tool_calls": [{"function": {"name": "finish", "arguments": out}}]}, "tool_calls"
        used = tokens(text), tokens(out), self._cached(body["model"], text)
        self._note("read" if reading else "answer", body["model"], *used)
        return {"choices": [{"message": message, "finish_reason": finish}],
                "usage": {"prompt_tokens": used[0], "completion_tokens": used[1], "prompt_tokens_details": {"cached_tokens": used[2]}}}

    def _note(self, *call):
        with self.lock:
            self.calls.append(call)

    @staticmethod
    def _data(content):
        return content.split("\n", 1)[1].rsplit("\nEND DATA", 1)[0]

    def _read(self, body):
        data = self._data(body["messages"][1]["content"])
        if data.startswith("{"):
            cells = [(c["alias"], c["text"]) for row in json.loads(data)["rows"] for c in row["cells"]]
        else:
            cells = [tuple(cell.split(" ", 1)) for line in data.splitlines() for cell in line.split(" | ")]
        found = [(VALUE.sub("", text).strip(" :.-") or "value", m[0], alias) for alias, text in cells for m in VALUE.finditer(text)]
        kind = ["money" if raw[0] in "₹RI" else "duration" for _, raw, _ in found]
        ids = [f"f{n}" for n in range(1, len(found) + 1)]
        add_up = bool(self.sums.get(tuple(text for _, text in cells))) and len(found) > 2
        title, language = cells[0][0], "en"
        if args.compact:
            return {"kind": "document", "language": language, "title": title, "issuer": title, "tables": [], "duties": [], "unclear": [],
                    "fields": [[label, k, raw, at] for (label, raw, at), k in zip(found, kind)], "sums": [["total", " ".join(ids[:-1]), "", ids[-1]]] if add_up else []}
        whole = {"raw": cells[0][1], "at": [title]}
        return {"schema": "paper-1", "kind": "document", "language": language, "title": whole, "issuer": whole, "tables": [], "duties": [], "unclear": [],
                "fields": [{"id": i, "label": label, "kind": k, "raw": raw, "at": [at]} for i, (label, raw, at), k in zip(ids, found, kind)],
                "sums": [{"says": "total", "plus": ids[:-1], "minus": [], "equals": ids[-1]}] if add_up else []}

    def _expected(self, text):
        return next((answer for goal, (answer, _) in self.answers.items() if goal in text), {"kind": "abstain"})

    def _answer(self, body):
        content = body["messages"][1]["content"]
        want = self._expected(content)
        if want["kind"] == "abstain":
            return {"parts": [], "open": ["The paper does not say this."]}
        found = re.search(r'"id": "(f\d+)"[^}]*?"raw": "' + re.escape(want["value"]), content) or re.search(r"^(f\d+) \|.*\| " + re.escape(want["value"]) + r" \|", content, re.M)
        return {"parts": [{"text": f"It is {{{found[1]}}}.", "proof": [found[1]]}], "open": []} if found else {"parts": [], "open": ["Not found."]}

    def _judge(self, body, key):
        entry, ask = json.loads(self._data(body["state"]))[key], body["questions"][key]["instructions"]
        if "label accurately" in ask or "entire sentence" in ask:
            return 0.97
        want = self._expected(entry["sentence"])
        return 0.97 if want["kind"] == "answer" and want["value"] in entry["evidence"].split("\n")[0] else 0.02


def gateway(model, folder):
    ceilings = {"total": 10**7, "daily": 10**7, "phone": 10**7}
    more = {"compact": args.compact} if args.compact else {}
    purse = Purse(Path(folder) / "purse.db", **ceilings, **({"network": 10**7} if (args.repo / "services/api/app/agent/prices.py").exists() else {}))
    app = create_app(model=model, purse=purse, signing_key=b"x" * 32, private=True, enabled=True, **more)
    listener = socket.socket()
    listener.bind(("127.0.0.1", 0))
    server = uvicorn.Server(uvicorn.Config(app, access_log=False, log_level="warning"))
    threading.Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True).start()
    while not server.started:
        time.sleep(0.02)
    return server, listener.getsockname()[1]


def long_papers(kind):
    """Made-up papers of an ordinary size. The short ones say little about what a real receipt costs."""
    papers = []
    for n in range(1, 7):
        if kind == "receipt":
            items = [(f"{word} {size}", 20 + 7 * i + n) for i, (word, size) in enumerate((w, z) for w in ("Rice", "Oil", "Soap", "Milk", "Salt", "Tea", "Dal", "Sugar") for z in ("small", "large", "family pack"))]
            total_line = f"Total ₹{sum(p for _, p in items):,}.00"
            lines = [f"Corner Store {n}", "14 Market Road", "Tax invoice", "Counter 3", "Customer copy", "Thank you for your visit", "Goods once sold are exchanged within the time below", "Keep this bill",
                     *(f"{name} ₹{price}.00" for name, price in items), total_line, "Exchange within 7 days", "Prices include tax", "Paid at counter", "Signature not required",
                     "Open on all days", "Ask at the counter for help", "Visit again"]
            total = lines.index(total_line) + 1
            asks = [(f"What is the total on bill {n}?", total_line.split()[1], total), (f"How much was the milk large on bill {n}?", f"₹{items[10][1]}.00", 19), (f"Within how many days can I exchange things from bill {n}?", "7 days", total + 1)]
            extra = {"sum": "fits"}
        else:
            lines = [f"Paragraph {i}. Students of the hostel are asked to read this part with care and to keep a copy of it for the whole year of study." for i in range(1, 121)]
            for at, text in ((4, f"The hostel fee is ₹{4000 + n:,}.00 for the term"), (30, f"The mess advance is ₹{900 + n}.00"), (60, "The refund is paid within 15 days"), (90, f"A lost key costs ₹{120 + n}.00")):
                lines[at] = text
            asks = [(f"How much is the hostel fee in notice {n}?", f"₹{4000 + n:,}.00", 5), (f"How much is the mess advance in notice {n}?", f"₹{900 + n}.00", 31), (f"How long does the refund take in notice {n}?", "15 days", 61)]
            extra = {}
        questions = [{"goal": goal, "expected": {"kind": "answer", "value": value, "lines": [f"p1.{at}"]}} for goal, value, at in asks]
        questions.append({"goal": f"Who signed paper {n}?", "expected": {"kind": "abstain"}})
        papers.append({"id": f"{kind}-{n}", "kind": kind, "language": "en", "capture": "typed", "lines": lines, "questions": questions, **extra})
    return papers


def cost(calls, prices, cached):
    total = {"read": 0.0, "label": 0.0, "answer": 0.0, "check": 0.0}
    for kind, name, used_in, used_out, held in calls:
        fresh, low, out = prices[name]
        held = held if cached else 0
        total[kind] += ((used_in - held) * fresh + held * low + used_out * out) * GST / 10_000  # paise
    return total


def main():
    suite = args.repo / "packages/fixtures/agents/dev/papers.json"
    papers = json.loads(suite.read_text(encoding="utf-8"))["papers"] if args.papers == "short" else long_papers(args.papers)
    with tempfile.TemporaryDirectory() as folder:
        if args.papers != "short":
            suite = Path(folder) / "suite.json"
            suite.write_text(json.dumps({"split": "development", "papers": papers}, ensure_ascii=False), encoding="utf-8")
        model = StandIn(papers)
        server, port = gateway(model, folder)
        out = Path(folder) / "recorded.json"
        done = subprocess.run(["node", str(args.repo / "scripts/score-agent.ts"), "--live", str(suite), f"http://127.0.0.1:{port}", str(out)], capture_output=True, text=True, timeout=300)
        server.should_exit = True
        if done.returncode:
            sys.exit(done.stderr[-2000:])
        score = json.loads(done.stdout)
    questions = sum(len(p["questions"]) for p in papers)
    result = {"papers": len(papers), "questions": questions, "calls": len(model.calls), "answered_right": score["correct"], "kept_quiet": score["abstained"],
              "calls_by_kind": {k: sum(c[0] == k for c in model.calls) for k in KINDS},
              "tokens_in_out_cached": {k: [sum(c[i] for c in model.calls if c[0] == k) for i in (2, 3, 4)] for k in KINDS}}
    once = sum(c[0] == "read" for c in model.calls) < questions * (1 if args.papers != "notice" else 2)  # read once, or again for each question
    for name, prices in PRICES.items():
        for cached in (False, True):
            parts = cost(model.calls, prices, cached)
            reading, asking = parts["read"] + parts["label"], parts["answer"] + parts["check"]
            result[f"{name}{', cached beginnings' if cached else ''}, paise"] = {
                "one paper": round(reading / len(papers), 2) if once else 0, "one question": round((asking if once else reading + asking) / questions, 2),
                "one paper with 1 question": round((reading / len(papers) if once else reading / questions) + asking / questions, 2),
                "one paper with 4 questions": round((reading / len(papers) if once else 4 * reading / questions) + 4 * asking / questions, 2),
            }
    if args.check:
        # What the gateway of that day booked: its own fixed prices, and every call rounded up to a whole paisa.
        booked = sum(-(-(c[2] * (5 if c[0] in ("check", "label") else 24) + c[3] * (0 if c[0] in ("check", "label") else 83)) // 10_000) for c in model.calls)
        result["booked_as_on_31_december_paise"] = booked
        result["booked_per_question_paise"] = round(booked / questions, 2)
        result["measured_live_per_question_paise"] = round(1223 / 80, 2)
    print(json.dumps(result, indent=None if args.json else 2, ensure_ascii=False))


if __name__ == "__main__":
    main()

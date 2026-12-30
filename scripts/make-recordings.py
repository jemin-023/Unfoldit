"""Makes the public recordings, only when somebody types this command on this PC.

  make-recordings.py plan                                  counts everything and sends nothing
  make-recordings.py samples                               three public lines in a few voices, to choose from
  make-recordings.py lines                                 every line that is still missing, in the chosen voices
  make-recordings.py lines --again ENTRY [--again ENTRY]   makes these once more, also when an attempt was unclear or the line was marked wrong

Run it with scripts/recordings.ps1. What it makes stays in services/api/made until the user approves it on the page of scripts/listen.mjs.
"""

import argparse
import hashlib
import json
import re
import sys
from collections.abc import Callable
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
API = REPO / "services" / "api"
sys.path.insert(0, str(API))

from app.sarvam import CEILING, UNIT, Busy, Clip, Ledger, OverBudget, Refused, Sarvam, Unclear, buy  # noqa: E402

SPEECH = REPO / "packages" / "fixtures" / "speech"
VOICES = {
    "en": ["aparna_en_edtech", "simran_en_narration", "shubh_en_narration", "shubh_en_numbers"],
    "hi": ["aparna_hi_customer", "simran_hi_narration", "shubh_hi_customer", "ratan_hi_documentary"],
}
SAMPLE_LINES = ["du-2026-12-15.10", "du-2026-12-15.15", "ons-tus-2024.2024-11-21.note"]


def read(path: Path, otherwise):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else otherwise


def write(path: Path, value) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    new = path.with_suffix(".new")
    new.write_text(json.dumps(value, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    new.replace(path)


def key_from(env: Path) -> str:
    found = re.search(r"^SARVAM_API_KEY=[ \t]*[\"']?([^\s\"']+)", env.read_text(encoding="utf-8-sig") if env.exists() else "", re.M)
    if not found:
        raise Refused(f"No key. Type it into {env} yourself, after SARVAM_API_KEY=")
    return found[1]


def allowed(api: Path) -> None:
    """Both answers of the user have to be written down before the first call, samples included."""
    said = read(api / "spend" / "before-first-call.json", {})
    for name in ("amendment", "retention"):
        if said.get(name, {}).get("answer") != "yes" or not said[name].get("words") or not said[name].get("on"):
            raise Refused(f"The user's answer about '{name}' is not recorded yet. Nothing was sent.")


class Work:
    def __init__(self, api: Path = API, speech: Path = SPEECH, say: Callable[[str], None] = print):
        self.api, self.speech, self.say = api, speech, say
        self.made_file = api / "made" / "made.json"
        self.entries = read(speech / "public-script.json", {})["entries"]

    def made(self) -> dict:
        return read(self.made_file, {})

    def clip_name(self, clip: Clip) -> str:
        return hashlib.sha256(json.dumps(clip.body(), sort_keys=True).encode()).hexdigest()

    def good(self, name: str) -> bool:
        m = self.made().get(name)
        path = self.api / "made" / m["file"] if m else None
        return bool(path and path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == m["sound"])

    def samples(self) -> list[tuple[str, Clip]]:
        by = {e["id"]: e for e in self.entries}
        return [(f"sample.{voice}.{line}", Clip(by[f"{line}.{language}"]["spoken"], language, voice)) for language, voices in VOICES.items() for voice in voices for line in SAMPLE_LINES]

    def lines(self) -> list[tuple[str, Clip]]:
        """Each different text once per language. Entries with the same words share the sound, never the approval."""
        chosen = read(self.api / "made" / "voices.json", {})
        if set(chosen) != {"en", "hi"}:
            raise Refused("No voice is chosen yet. Choose one per language on the page first.")
        seen, out = set(), []
        for e in self.entries:
            if (e["language"], e["spoken"]) not in seen:
                seen.add((e["language"], e["spoken"]))
                out.append((e["id"], Clip(e["spoken"], e["language"], chosen[e["language"]])))
        return out

    def missing(self, wanted: list[tuple[str, Clip]], again: set[str], ledger: Ledger) -> list[tuple[str, Clip]]:
        unknown = again - {n for n, _ in wanted}
        if unknown:
            raise Refused(f"Not a line of its own: {', '.join(sorted(unknown))}. Use the entry that was made first with these words.")
        unclear = ledger.unclear() - again
        stuck = [n for n, c in wanted if n in unclear and not self.good(self.clip_name(c))]
        if stuck:
            raise Unclear(f"It is not known whether Sarvam made these, so they may already be paid for: {', '.join(stuck)}. To pay for them again, add --again and the name.")
        return [(n, c) for n, c in wanted if n in again or not self.good(self.clip_name(c))]

    def run(self, what: str, again: set[str], sarvam: Callable[[], Sarvam], **options) -> int:
        with Ledger(self.api / "spend" / "ledger.jsonl", recordings_exist=bool(self.made() or read(self.speech / "recordings.json", {}).get("recordings"))) as ledger:
            wanted = self.samples() if what == "samples" else self.lines()
            todo = self.missing(wanted, again, ledger)
            cost = sum(c.cost() for _, c in todo)
            self.say(f"{len(todo)} of {len(wanted)} to make: {sum(len(c.text) for _, c in todo)} characters, ₹{cost / UNIT:.2f} with GST. Counted so far: ₹{ledger.spent() / UNIT:.2f} of ₹{CEILING}.")
            if ledger.spent() + cost > ledger.ceiling:
                raise OverBudget("Together this would go over the ceiling. Nothing was sent.")
            if not todo:
                return 0
            allowed(self.api)
            client = sarvam()
            for name, clip in todo:
                sound = buy(client, ledger, name, clip, **options)
                digest = hashlib.sha256(sound).hexdigest()
                path = self.api / "made" / f"{digest[:32]}.mp3"
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(sound)
                write(self.made_file, {**self.made(), self.clip_name(clip): {"file": path.name, "sound": digest, "entry": name, "language": clip.language, "text": clip.text, "speaker": clip.speaker, "model": clip.model, "pace": clip.pace}})
                self.say(f"  made {name}, {len(clip.text)} characters, ₹{ledger.spent() / UNIT:.2f} counted")
            return len(todo)


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("what", choices=["plan", "samples", "lines"])
    p.add_argument("--again", action="append", default=[])
    a = p.parse_args()
    work = Work()
    if a.what == "plan":
        different = {(e["language"], e["spoken"]) for e in work.entries}
        samples = sum(c.cost() for _, c in work.samples())
        lines = sum(Clip(t, language, "any").cost() for language, t in different)
        print(f"{len(work.entries)} entries, {len(different)} different texts. Samples: ₹{samples / UNIT:.2f}. Lines: ₹{lines / UNIT:.2f}. With GST. Ceiling: ₹{CEILING}. Nothing was sent.")
        return 0
    try:
        work.run(a.what, set(a.again), lambda: Sarvam(key_from(API / ".env")))
    except (Refused, OverBudget, Unclear, Busy) as e:
        print(f"Stopped: {e}\nWhat was made before is kept.")
        return 1
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

"""Small test of the UnfoldIt method on ONE real case. This is a script, not the app.

Input:  an official notice (PDF). Nothing about later notices is given to it.
Steps:  read the scan -> open two official issuer pages -> open every link whose
        title or file name suggests a changed date -> OCR each page image ->
        keep notices with the same programme, phase and session -> order by issue
        date -> run the refund rule rows for the user's date, on both branches.
Honest limits: the issuer pages and the refund rule rows were set by hand, and
the script was written by someone who already knew the DU chain.

Usage: python check_notice.py notice.pdf 2026-12-18 work_dir
"""
import sys, re, json, html, time, subprocess, datetime as dt, urllib.request, urllib.parse
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import fitz

ISSUER_PAGES = ["https://admission.uod.ac.in/", "https://admission.uod.ac.in/?Ph.D.-Admissions"]
OFFICIAL = ("du.ac.in", "uod.ac.in")
# DU refund notification, 1 June 2026, Ph.D. clauses. Typed and checked by hand.
RULES = [(0, 100, "on or before the last date"), (15, 50, "within 15 days after it"), (10**6, 0, "later than 15 days")]
MONTHS = "January February March April May June July August September October November December".split()
DAYS = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split()
HERE = Path(__file__).parent

def get(url):
    url = urllib.parse.quote(html.unescape(url), safe=":/?&=%.()+,~-_")
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "notice-check-test/0.1"}), timeout=12) as r:
        return r.read()

def links(page, body):
    for href, text in re.findall(r'<a [^>]*?href="([^"]+)"[^>]*>(.*?)</a>', body, re.S | re.I):
        yield urllib.parse.urljoin(page, href), re.sub(r"\s+", " ", re.sub("<[^>]+>", " ", html.unescape(text))).strip()

def ocr(pngs, out):
    subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(HERE / "ocr.ps1"), str(out), *map(str, pngs)], check=True)
    return json.loads(Path(out).read_text(encoding="utf-8-sig"))

def file_date(url):
    m = re.search(r"/(\d{2})-?(\d{2})-?(20\d\d)", url)
    try: return dt.date(int(m[3]), int(m[2]), int(m[1])).isoformat() if m else None
    except ValueError: return None

def facts(text):
    t = re.sub(r"\s+", " ", text).replace("()", "0")  # OCR often reads 0 as ()
    f = {"programme": "Ph.D." if re.search(r"ph\.? ?d", t, re.I) else None}
    m = re.search(r"phase[\s\-(]*(II|I|1|2)\b", t, re.I); f["phase"] = {"1": "I", "2": "II"}.get(m[1], m[1].upper()) if m else None
    m = re.search(r"(20\d\d) ?[-–] ?(\d\d)\b", t); f["session"] = f"{m[1]}-{m[2]}" if m else None
    m = re.search(r"\b(\d{1,2})[. ]{1,2}(\d{1,2})[. ]{1,2}(20\d\d)", t); f["issued"] = dt.date(int(m[3]), int(m[2]), int(m[1])).isoformat() if m else None
    m = re.search(r"extended (?:from [\w ,]+? )?(?:till|until|to|upto|up to) (?:[\d:]+ ?[ap]m,? )?(?:(%s),? *)?(%s) *(\d{1,2}), *(20\d\d)" % ("|".join(DAYS), "|".join(MONTHS)), t, re.I)
    f["last_date"] = f["weekday_ok"] = None
    if m:
        d = dt.date(int(m[4]), MONTHS.index(m[2].title()) + 1, int(m[3])); f["last_date"] = d.isoformat()
        f["weekday_ok"] = (DAYS[d.weekday()].lower() == m[1].lower()) if m[1] else None
    f["scope"] = "some departments, not named" if re.search(r"for (a )?few departments", t, re.I) else "all"
    f["about"] = ("fee payment" if re.search(r"payment of fee|fees? payment", t, re.I) else "registration" if re.search(r"registration|last date to apply", t, re.I)
                  else "completing admission" if re.search(r"last date of (completion of )?admission", t, re.I) else None)
    return f

def refund(last, day):
    late = (day - last).days
    return next((pct, why) for limit, pct, why in RULES if late <= limit)

def main(pdf, day, work):
    t0 = time.time(); work = Path(work); work.mkdir(parents=True, exist_ok=True); day = dt.date.fromisoformat(day)
    unread, found = [], {}
    def render(i, url, p):
        d = fitz.open(p); png = work / f"p{i}.png"; z = min(200 / 72, 2400 / max(d[0].rect.width, d[0].rect.height)); d[0].get_pixmap(matrix=fitz.Matrix(z, z), alpha=False).save(png)
        return png.resolve(), [url, len(d[0].get_text().strip()), png.name]
    first = render("0", "YOUR COPY", pdf)
    me = facts(ocr([first[0]], (work / "o_mine.json").resolve())[first[1][2]])
    mine_issued = me["issued"]
    if mine_issued and me["scope"] != "all":  # a partial notice needs the general date that came before it
        mine_issued = (dt.date.fromisoformat(mine_issued) - dt.timedelta(days=45)).isoformat()
    with ThreadPoolExecutor(8) as ex:
        for page, body in zip(ISSUER_PAGES, ex.map(get, ISSUER_PAGES)):
            for url, title in links(page, body.decode("utf-8", "replace")):
                if any(urllib.parse.urlparse(url).netloc.endswith(o) for o in OFFICIAL) and url.lower().endswith(".pdf") \
                   and re.search(r"exten|last.?date|revis|resched|corrig|supersed", url + " " + title, re.I):
                    found.setdefault(url, title)
        # skip files whose own name dates them before your copy
        skipped = [u for u in found if file_date(u) and mine_issued and file_date(u) < mine_issued]
        for u in skipped: del found[u]
        def grab(item):
            i, url = item
            try: (work / f"c{i}.pdf").write_bytes(get(url)); return url, work / f"c{i}.pdf"
            except Exception as e: unread.append([url, type(e).__name__]); return url, None
        docs = [d for d in ex.map(grab, enumerate(found)) if d[1]]
    pngs, info = [first[0]], [first[1]]
    for i, (url, p) in enumerate(docs, 1):
        try:
            a, b = render(i, url, p); pngs.append(a); info.append(b)
        except Exception as e: unread.append([url, type(e).__name__])
    text = {}
    chunks = [pngs[i::3] for i in range(3)]
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda c: ocr(c[1], (work / f"o{c[0]}.json").resolve()) if c[1] else {}, enumerate(chunks)): text.update(r)
    rows = [{"source": u, "text_layer_chars": n, **facts(text.get(k, ""))} for u, n, k in info]
    mine = rows[0]
    same = [r for r in rows if r["last_date"] and r["issued"] and all(r[k] == mine[k] for k in ("programme", "phase", "session", "about"))]
    for r in rows[1:]:
        if not r["last_date"] or not r["issued"]: unread.append([r["source"], "date not read by this script"])
    chain = {}
    for r in same: chain.setdefault((r["issued"], r["last_date"]), r)
    chain = [chain[k] for k in sorted(chain)]
    newer = [r for r in chain if r["issued"] > mine["issued"]]
    general = next((r for r in reversed(chain) if r["scope"] == "all"), None)
    partial = [r for r in chain if r["scope"] != "all" and (not general or r["issued"] > general["issued"])]
    branches = {}
    if mine["about"] == "completing admission":  # the refund rules use this date only
        for name, r in (("department not extended", general), ("department extended", partial[-1] if partial else None)):
            if r: branches[name] = [r["last_date"], *refund(dt.date.fromisoformat(r["last_date"]), day)]
    out = {"run": dt.datetime.now().isoformat(timespec="seconds"), "seconds": round(time.time() - t0, 1), "your_copy": mine,
           "status": f"replaced {len(newer)} time(s)" if newer else "no later notice on the pages checked",
           "chain": chain, "refund_if_withdrawn_on": day.isoformat(), "refund": branches,
           "pages_checked": ISSUER_PAGES, "links_opened": len(info) - 1, "links_skipped_as_older": len(skipped), "could_not_read": unread}
    print(json.dumps(out, indent=1, ensure_ascii=False))

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8"); main(*sys.argv[1:4])

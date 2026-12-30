"""A trial of reading Gujarati from pictures, on a PC, with made-up pages. It asks one question: is reading good enough to begin the real work?

python scripts/gujarati-ocr.py     needs Pillow, tesseract with the languages eng and guj, and the fonts of Noto Sans Gujarati and Lohit Gujarati

The phone has no reader for Gujarati, and this one is not in the app. Made-up pages are easier than real scans, so a good result here opens nothing.
Prints a table of characters read wrong and of lines whose every figure is right. Nothing is written.
"""

import os
import random
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

# Made up for this trial. The figures are what matters in a notice.
LINES = [
    "પ્રવેશ પાછો ખેંચવાની છેલ્લી તારીખ ૧૮ ડિસેમ્બર ૨૦૨૬ છે.", "હોસ્ટેલ ફી ₹૧૦,૨૫૦ છે અને તે પરત મળતી નથી.", "અરજી સાથે બે ફોટા અને ઓળખપત્રની નકલ જોડો.", "૧૫ દિવસ પહેલાં અરજી કરનારને ૯૦% ફી પાછી મળશે.",
    "પરીક્ષા 24-03-2027 ના રોજ સવારે 10:30 વાગ્યે શરૂ થશે.", "કાર્યાલય સોમવારથી શુક્રવાર સુધી ખુલ્લું રહે છે.", "મોડી અરજી માટે દંડ ₹૫૦૦ ભરવો પડશે.", "આ સૂચના ફક્ત પ્રથમ વર્ષના વિદ્યાર્થીઓને લાગુ પડે છે.",
    "ફોર્મ જમા કરાવવાની રસીદ સાચવી રાખો.", "૩૧ જાન્યુઆરી ૨૦૨૭ પછી કોઈ અરજી સ્વીકારાશે નહીં.", "પુસ્તકાલયનું લેણું બાકી હોય તો ૫૦% રકમ કપાશે.", "વધુ માહિતી માટે વિભાગની કચેરીનો સંપર્ક કરો.",
]
FONTS = {"Noto Sans": "/usr/share/fonts/truetype/noto/NotoSansGujarati-Regular.ttf", "Lohit": "/usr/share/fonts/truetype/lohit-gujarati/Lohit-Gujarati.ttf"}
WAYS = ("clean", "tilted", "soft", "small", "noisy")
FIGURE = re.compile(r"[\d૦-૯]+(?:[,.:/-][\d૦-૯]+)*%?")


def page(font: str, way: str) -> Image.Image:
    size = 18 if way == "small" else 30
    im = Image.new("L", (size * 36, int(size * 2.2) * len(LINES) + 80), 250)
    draw, f = ImageDraw.Draw(im), ImageFont.truetype(font, size, layout_engine=ImageFont.Layout.RAQM)
    for n, line in enumerate(LINES):
        draw.text((40, 40 + n * int(size * 2.2)), line, font=f, fill=25)
    if way == "tilted":
        im = im.rotate(1.5, expand=True, fillcolor=250, resample=Image.Resampling.BICUBIC)
    if way in ("soft", "noisy"):
        im = im.filter(ImageFilter.GaussianBlur(1.6))
    if way == "noisy":
        rng = random.Random(12)
        px = im.load()
        for _ in range(im.width * im.height // 12):
            x, y = rng.randrange(im.width), rng.randrange(im.height)
            px[x, y] = max(0, min(255, px[x, y] + rng.randint(-90, 60)))
    return im


def distance(a: str, b: str) -> int:
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return row[-1]


def trial(job: tuple[str, str]) -> tuple[str, str, float, int, int]:
    name, way = job
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "page.png"
        page(FONTS[name], way).save(path)
        out = subprocess.run(["tesseract", str(path), "-", "-l", "guj+eng", "--psm", "6"], check=True, capture_output=True, text=True, env={**os.environ, "OMP_THREAD_LIMIT": "1"}).stdout
    got = [re.sub(r"\s+", " ", x).strip() for x in out.splitlines() if x.strip()]
    wrong = sum(min((distance(want, g) for g in got), default=len(want)) for want in LINES)
    with_figure = [x for x in LINES if FIGURE.search(x)]
    right = sum(FIGURE.findall(x) == FIGURE.findall(min(got, key=lambda g, x=x: distance(x, g), default="")) for x in with_figure)
    return name, way, 100 * wrong / sum(map(len, LINES)), right, len(with_figure)


def main() -> int:
    from PIL import features

    if not features.check("raqm"):
        print("This Pillow cannot join Gujarati letters (no raqm), so its pages would be wrong.", file=sys.stderr)
        return 2
    print("| Font | Page | Characters wrong | Lines whose figures are all right |\n|---|---|---|---|")
    with ThreadPoolExecutor(4) as pool:
        for name, way, wrong, right, of in pool.map(trial, [(f, w) for f in FONTS for w in WAYS]):
            print(f"| {name} | {way} | {wrong:.1f}% | {right} of {of} |")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

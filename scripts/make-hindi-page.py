# Makes the made-up Hindi test page (PNG and one-page PDF) from the system Noto Sans Devanagari font.
# The answer is known: the date 20 दिसंबर 2026 and the amount ₹ 4,500. Run: python3 scripts/make-hindi-page.py
import json, os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', 'packages', 'fixtures', 'reading', 'papers')
FONT = '/usr/share/fonts/noto/NotoSansDevanagari-Regular.ttf'
BOLD = '/usr/share/fonts/noto/NotoSansDevanagari-Bold.ttf'
LINES = [
    ('title', 'सूचना: परीक्षा शुल्क जमा करना'),
    ('body', 'सभी विद्यार्थियों को सूचित किया जाता है कि'),
    ('body', 'परीक्षा शुल्क जमा करने की अंतिम तिथि 20 दिसंबर 2026 है।'),
    ('body', 'परीक्षा शुल्क की राशि ₹ 4,500 है।'),
    ('body', 'अंतिम तिथि के बाद शुल्क जमा नहीं किया जाएगा।'),
    ('body', 'यह एक बनावटी सूचना है, जो केवल जाँच के लिए बनाई गई है।'),
]
W, H = 2000, 2800
img = Image.new('RGB', (W, H), 'white')
d = ImageDraw.Draw(img)
y = 220
for kind, text in LINES:
    f = ImageFont.truetype(BOLD if kind == 'title' else FONT, 84 if kind == 'title' else 64)
    d.text((140, y), text, font=f, fill='black')
    y += 190 if kind == 'title' else 150
img.save(os.path.join(OUT, 'hindi-notice.png'), optimize=True)
img.save(os.path.join(OUT, 'hindi-notice.pdf'), resolution=240)
with open(os.path.join(OUT, 'hindi-notice.expected.json'), 'w', encoding='utf-8') as f:
    json.dump({'lines': [t for _, t in LINES], 'date': '20 दिसंबर 2026', 'amount': '₹ 4,500'}, f, ensure_ascii=False, indent=2)
    f.write('\n')

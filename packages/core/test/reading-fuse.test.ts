import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  carryLines,
  fusePage,
  MIN_CONFIDENCE,
  type HiddenText,
  type PageBox,
  type PageMeasures,
  type RawLine,
  type RawPage,
  type RawWord,
  type Reading,
} from '../src/index.ts';

const EMPTY_MEASURES: PageMeasures = {
  sharpness: 1,
  glare: 0,
  dark: 0,
  textHeight: 20,
  tiles: { columns: 1, rows: 1, light: [255], ink: [0] },
};

const LINE_BOX: PageBox = [0.1, 0.1, 0.8, 0.05];

function makeWords(text: string, box: PageBox = LINE_BOX, confidence: number | null = 0.95): RawWord[] {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return [];
  const step = box[2] / parts.length;
  return parts.map((word, i) => ({
    text: word,
    box: [box[0] + i * step, box[1], step, box[3]],
    confidence,
  }));
}

function makeLine(text: string, box: PageBox = LINE_BOX, confidence: number | null = 0.95): RawLine {
  return { text, box, angle: 0, words: makeWords(text, box, confidence) };
}

function makePage(opts: {
  pageId?: string;
  reading?: number;
  latin?: Reading;
  devanagari?: Reading;
  hidden?: HiddenText;
}): RawPage {
  return {
    pageId: opts.pageId ?? 'p1',
    reading: opts.reading ?? 1,
    transform: { turn: 0, corners: null },
    width: 1000,
    height: 1400,
    latin: opts.latin ?? { state: 'done', lines: [] },
    devanagari: opts.devanagari ?? { state: 'done', lines: [] },
    hidden: opts.hidden ?? { state: 'none' },
    measures: EMPTY_MEASURES,
  };
}

const done = (lines: RawLine[]): Reading => ({ state: 'done', lines });
const both = (a: string, b: string) =>
  fusePage(makePage({ latin: done([makeLine(a)]), devanagari: done([makeLine(b)]) })).lines[0]!;

test('two readings that agree give one line', () => {
  const page = fusePage(makePage({
    latin: done([makeLine('Last date: 20 December 2026')]),
    devanagari: done([makeLine('Last date: 20 December 2026')]),
  }));
  assert.equal(page.lines.length, 1);
  assert.deepEqual(page.gaps, []);
  const one = page.lines[0]!;
  assert.equal(one.state, 'read');
  assert.equal(one.text, 'Last date: 20 December 2026');
  assert.equal(one.id, 'p1/1/1');
  assert.equal(one.number, 1);
  assert.deepEqual(one.doubts, []);
});

for (const [a, b] of [
  ['Fee 309', 'Fee 30q'],
  ['All departments', 'All selected departments'],
  ['Students may apply', 'Students must apply'],
  ['before 20 December', 'after 20 December'],
  ['unless you withdraw', 'if you withdraw'],
  ['shall not be refunded', 'shall be refunded'],
  ['at least 10', 'at most 10'],
  ['10 before 20', '20 before 10'],
] as const) {
  test(`uncertain: ${a} / ${b}`, () => {
    const l = both(a, b);
    assert.equal(l.state, 'uncertain');
    assert.equal(l.readings.length, 2);
    assert.ok(l.doubts.some((d) => d.kind === 'readings-differ'));
  });
}

test('a harmless spelling difference stays read', () => {
  const l = both('hereby notified', 'hereby notifled');
  assert.equal(l.state, 'read');
  assert.deepEqual(l.doubts, []);
});

test('a Hindi line is read although the Latin reader gives nonsense', () => {
  const page = fusePage(makePage({
    latin: done([makeLine('af@ #! 20 d!s 2026')]),
    devanagari: done([makeLine('अंतिम तिथि 20 दिसंबर 2026')]),
  }));
  assert.equal(page.lines.length, 1);
  const l = page.lines[0]!;
  assert.equal(l.text, 'अंतिम तिथि 20 दिसंबर 2026');
  assert.equal(l.state, 'read');
  assert.deepEqual(l.doubts, []);
});

test('Devanagari and Latin digits compare equal', () => {
  const l = both('अंतिम तिथि 20 दिसंबर 2026', 'अंतिम तिथि २० दिसंबर २०२६');
  assert.equal(l.state, 'read');
  assert.deepEqual(l.doubts, []);
  const mixed = both('Fee 500', 'Fee ५००');
  assert.equal(mixed.state, 'read');
  assert.deepEqual(mixed.doubts, []);
});

test('"नहीं" lost in one reading is uncertain', () => {
  const l = both('यह शुल्क वापस होगा', 'यह शुल्क वापस नहीं होगा');
  assert.equal(l.state, 'uncertain');
  assert.equal(l.readings.length, 2);
  assert.ok(l.doubts.some((d) => d.kind === 'readings-differ'));
});

test('a decisive word seen by only one reader inside a paired line makes it uncertain', () => {
  const l = both('Students apply', 'Students only apply');
  assert.equal(l.state, 'uncertain');
  assert.ok(l.doubts.some((d) => d.kind === 'readings-differ'));
});

test('a failed reader is not a conflict', () => {
  const page = fusePage(makePage({
    latin: done([makeLine('Last date: 20 December 2026')]),
    devanagari: { state: 'failed' },
  }));
  const l = page.lines[0]!;
  assert.equal(l.state, 'read');
  assert.deepEqual(l.doubts.map((d) => d.kind), ['one-reading-only']);
});

test('low confidence on a decisive word marks uncertain only when no agreeing reader is confident', () => {
  const latLow = makeLine('Fee 500', LINE_BOX, 0.95);
  latLow.words[1]!.confidence = MIN_CONFIDENCE - 0.1;
  const devLow = makeLine('Fee 500', LINE_BOX, 0.95);
  devLow.words[1]!.confidence = MIN_CONFIDENCE - 0.1;
  const bothBad = fusePage(makePage({ latin: done([latLow]), devanagari: done([devLow]) })).lines[0]!;
  assert.equal(bothBad.state, 'uncertain');
  assert.ok(bothBad.doubts.some((d) => d.kind === 'low-confidence'));

  // One reader low, the other >= MIN_CONFIDENCE with the same decisive word: stays read whichever is primary.
  const latLowOnly = makeLine('Fee 500', LINE_BOX, 0.95);
  latLowOnly.words[1]!.confidence = MIN_CONFIDENCE - 0.1;
  const devHigh = makeLine('Fee 500', LINE_BOX, 0.95);
  assert.equal(fusePage(makePage({ latin: done([latLowOnly]), devanagari: done([devHigh]) })).lines[0]!.state, 'read');

  const devLowOnly = makeLine('Fee 500', LINE_BOX, 0.95);
  devLowOnly.words[1]!.confidence = MIN_CONFIDENCE - 0.1;
  const latHigh = makeLine('Fee 500', LINE_BOX, 0.95);
  assert.equal(fusePage(makePage({ latin: done([latHigh]), devanagari: done([devLowOnly]) })).lines[0]!.state, 'read');

  const lowHarmless = makeLine('hereby notified', LINE_BOX, 0.95);
  lowHarmless.words[0]!.confidence = MIN_CONFIDENCE - 0.2;
  const lowHarmlessDev = makeLine('hereby notified', LINE_BOX, 0.95);
  lowHarmlessDev.words[0]!.confidence = MIN_CONFIDENCE - 0.2;
  const ok = fusePage(makePage({ latin: done([lowHarmless]), devanagari: done([lowHarmlessDev]) })).lines[0]!;
  assert.equal(ok.state, 'read');
  assert.deepEqual(ok.doubts, []);
});

test('all dash variants compare equal', () => {
  for (const [a, b] of [
    ['Range 10–20', 'Range 10-20'],
    ['Range 10—20', 'Range 10-20'],
    ['Range 10–20', 'Range 10—20'],
    ['Delta −5', 'Delta -5'],
  ] as const) {
    const l = both(a, b);
    assert.equal(l.state, 'read', `${a} vs ${b}`);
    assert.deepEqual(l.doubts, []);
  }
});

test('money and percent signs match spaced and attached, while missing currency differs', () => {
  for (const [a, b] of [
    ['Fee ₹10,000', 'Fee ₹ 10,000'],
    ['Rate 10%', 'Rate 10 %'],
    ['Fee Rs.500', 'Fee Rs. 500'],
  ] as const) {
    const l = both(a, b);
    assert.equal(l.state, 'read', `${a} vs ${b}`);
    assert.deepEqual(l.doubts, []);
  }
  const missing = both('Fee ₹500', 'Fee 500');
  assert.equal(missing.state, 'uncertain');
  assert.ok(missing.doubts.some((d) => d.kind === 'readings-differ'));
});

test('a line seen by only one reader when both finished is uncertain if the other could read it', () => {
  const latOnly = fusePage(makePage({ latin: done([makeLine('Fee 500')]), devanagari: done([]) })).lines[0]!;
  assert.equal(latOnly.state, 'uncertain');
  assert.deepEqual(latOnly.doubts.map((d) => d.kind), ['one-reading-only']);

  const devHindi = fusePage(makePage({ latin: done([]), devanagari: done([makeLine('अंतिम तिथि')]) })).lines[0]!;
  assert.equal(devHindi.state, 'read');
  assert.deepEqual(devHindi.doubts, []);

  const devHindiDigits = fusePage(makePage({ latin: done([]), devanagari: done([makeLine('अंतिम तिथि 20 दिसंबर 2026')]) })).lines[0]!;
  // The Latin reader skips whole Hindi lines on real pages. The doubt is noted, and only a word the Hindi reader is unsure of makes the line uncertain.
  assert.equal(devHindiDigits.state, 'read');
  assert.deepEqual(devHindiDigits.doubts.map((d) => d.kind), ['one-reading-only']);
  const unsure = makeLine('अंतिम तिथि 20 दिसंबर 2026');
  assert.equal(fusePage(makePage({ latin: done([]), devanagari: done([{ ...unsure, words: unsure.words.map((w) => ({ ...w, confidence: 0.3 })) }]) })).lines[0]!.state, 'uncertain');
});

test('hidden text never replaces a word', () => {
  const page = fusePage(makePage({
    latin: done([makeLine('It is hereby notified')]),
    devanagari: done([makeLine('It is hereby notified')]),
    hidden: { state: 'found', text: 'It is hercby notificd', spans: [{ text: 'It is hercby notificd', box: LINE_BOX }] },
  }));
  const l = page.lines[0]!;
  assert.equal(page.hidden, 'compared');
  assert.equal(l.state, 'read');
  assert.equal(l.text, 'It is hereby notified');
  assert.deepEqual(l.doubts, []);
});

test('hidden text with spans blames the right line', () => {
  const topBox: PageBox = [0.1, 0.1, 0.8, 0.05];
  const bottomBox: PageBox = [0.1, 0.3, 0.8, 0.05];
  const page = fusePage(makePage({
    latin: done([makeLine('Fee is 500', topBox), makeLine('Last date 20 December 2026', bottomBox)]),
    devanagari: done([makeLine('Fee is 500', topBox), makeLine('Last date 20 December 2026', bottomBox)]),
    hidden: {
      state: 'found',
      text: 'Fee is 500\nLast date 25 December 2026',
      spans: [
        { text: 'Fee is 500', box: topBox },
        { text: 'Last date 25 December 2026', box: bottomBox },
      ],
    },
  }));
  assert.equal(page.hidden, 'compared');
  assert.equal(page.lines[0]!.state, 'read');
  assert.deepEqual(page.lines[0]!.doubts, []);
  assert.equal(page.lines[1]!.state, 'uncertain');
  assert.ok(page.lines[1]!.doubts.some((d) => d.kind === 'hidden-text-differs'));
  assert.equal(page.lines[1]!.text, 'Last date 20 December 2026');
});

test('hidden text that says "not-available" is just text', () => {
  const page = fusePage(makePage({
    latin: done([makeLine('Notice')]),
    devanagari: done([makeLine('Notice')]),
    hidden: { state: 'found', text: 'not-available', spans: null },
  }));
  assert.equal(page.hidden, 'compared-page-only');
});

test('hidden text with another date, no places: the page is in doubt, no line is blamed', () => {
  const p = fusePage(makePage({
    latin: done([makeLine('Last date 20 December 2026')]),
    devanagari: done([makeLine('Last date 20 December 2026')]),
    hidden: { state: 'found', text: 'Last date 25 December 2026', spans: null },
  }));
  assert.equal(p.hidden, 'page-differs');
  assert.ok(p.lines.every((l) => !l.doubts.length));

  const same = fusePage(makePage({
    latin: done([makeLine('Last date 20 December 2026')]),
    devanagari: done([makeLine('Last date 20 December 2026')]),
    hidden: { state: 'found', text: '2026 December 20', spans: null },
  }));
  assert.equal(same.hidden, 'compared-page-only');
  assert.ok(same.lines.every((l) => !l.doubts.length));
});

test('two identical lines keep their own IDs after a new crop', () => {
  const topBox: PageBox = [0.1, 0.2, 0.5, 0.05];
  const botBox: PageBox = [0.1, 0.4, 0.5, 0.05];
  const old = fusePage(makePage({
    pageId: 'p1',
    reading: 1,
    latin: done([makeLine('Fee is 500', topBox), makeLine('Fee is 500', botBox)]),
    devanagari: done([makeLine('Fee is 500', topBox), makeLine('Fee is 500', botBox)]),
  }));
  const now = fusePage(makePage({
    pageId: 'p1',
    reading: 2,
    latin: done([makeLine('Fee is 500', [0.1, 0.205, 0.5, 0.05]), makeLine('Fee is 500', [0.1, 0.395, 0.5, 0.05])]),
    devanagari: done([makeLine('Fee is 500', [0.1, 0.205, 0.5, 0.05]), makeLine('Fee is 500', [0.1, 0.395, 0.5, 0.05])]),
  }));
  const first = old.lines[0]!.id, second = old.lines[1]!.id;
  const map = carryLines(old, now);
  assert.equal(map.get(first), now.lines[0]!.id);
  assert.equal(map.get(second), now.lines[1]!.id);
  assert.notEqual(map.get(first), map.get(second));
});

test('carryLines never maps one new line twice', () => {
  const boxA: PageBox = [0.1, 0.2, 0.5, 0.05];
  const boxB: PageBox = [0.1, 0.22, 0.5, 0.05];
  const old = fusePage(makePage({
    pageId: 'p1',
    reading: 1,
    latin: done([makeLine('Fee is 500', boxA), makeLine('Fee is 500', boxB)]),
    devanagari: done([makeLine('Fee is 500', boxA), makeLine('Fee is 500', boxB)]),
  }));
  const now = fusePage(makePage({
    pageId: 'p1',
    reading: 2,
    latin: done([makeLine('Fee is 500', [0.1, 0.205, 0.5, 0.05])]),
    devanagari: done([makeLine('Fee is 500', [0.1, 0.205, 0.5, 0.05])]),
  }));
  const map = carryLines(old, now);
  assert.equal(map.size, 1);
  assert.equal(new Set(map.values()).size, map.size);
});

test('an empty page has no lines, never an empty line that was "read"', () => {
  const empty = makePage({ latin: done([makeLine('   ')]), devanagari: done([]) });
  assert.deepEqual(fusePage(empty).lines, []);
});

test('the rupee sign that only the Hindi reader knows is no disagreement, and another number still is', () => {
  const read = (lat: string, dev: string) => fusePage(makePage({ latin: done([makeLine(lat)]), devanagari: done([makeLine(dev)]) })).lines[0]!;
  assert.equal(read('Late fee: 7500 per day.', 'Late fee: ₹500 per day.').text, 'Late fee: ₹500 per day.');
  assert.equal(read('Late fee: 7500 per day.', 'Late fee: ₹500 per day.').state, 'read');
  assert.equal(read('a deposit of 10,000, except', 'a deposit of ₹10,000, except').state, 'read');
  assert.equal(read('Late fee: 7600 per day.', 'Late fee: ₹500 per day.').state, 'uncertain');
});

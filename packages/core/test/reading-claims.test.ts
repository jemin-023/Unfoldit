import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  carryClaims,
  layout,
  linkable,
  markMissing,
  readClaims,
  sentenceBounds,
  type PageBox,
  type PageMeasures,
  type RawWord,
  type ReadClaim,
  type ReadLine,
  type ReadPage,
} from '../src/index.ts';

const paperMeasures = (): PageMeasures => ({
  sharpness: 1,
  glare: 0,
  dark: 0,
  textHeight: 20,
  tiles: { columns: 2, rows: 2, light: [0.9, 0.9, 0.9, 0.9], ink: [0.02, 0.02, 0.02, 0.02] },
});

function makeWords(text: string, box: PageBox): RawWord[] {
  const parts = text.split(/\s+/).filter(Boolean);
  const step = parts.length > 0 ? box[2] / parts.length : 0;
  return parts.map((t, i) => ({ text: t, box: [box[0] + i * step, box[1], step, box[3]], confidence: 0.95 }));
}

function makeLine(pageId: string, number: number, text: string, box: PageBox = [0.1, 0.2, 0.8, 0.04], opts: Partial<ReadLine> = {}): ReadLine {
  return {
    id: `${pageId}/1/${number}`,
    number,
    box,
    words: opts.words ?? makeWords(text, box),
    source: opts.source ?? 'page',
    state: opts.state ?? 'read',
    text: opts.text !== undefined ? opts.text : text,
    doubts: opts.doubts ?? [],
    readings: opts.readings ?? [{ from: 'latin', text }],
  };
}

const makePage = (pageId: string, lines: ReadLine[]): ReadPage => ({ pageId, reading: 1, lines, gaps: [], hidden: 'none' });

function claimsOf(text: string, opts: { lineTouches?: 'right' | 'left'; wordTouches?: 'left' | 'right' } = {}): ReadClaim[] {
  const box: PageBox = opts.lineTouches === 'right'
    ? [0.1, 0.2, 0.9, 0.04]
    : opts.lineTouches === 'left'
      ? [0, 0.2, 0.8, 0.04]
      : opts.wordTouches === 'left'
        ? [0, 0.2, 0.5, 0.04]
        : opts.wordTouches === 'right'
          ? [0.5, 0.2, 0.5, 0.04]
          : [0.1, 0.2, 0.7, 0.04];
  const words = makeWords(text, box);
  // Keep the first word whole on a right-cut line so only the line edge touches.
  if (opts.lineTouches === 'right' && words[0]) {
    words[0] = { ...words[0], box: [0.1, 0.2, 0.08, 0.04] };
  }
  const p = markMissing(makePage('p1', [makeLine('p1', 1, text, box, { words })]), paperMeasures());
  return readClaims(layout([p]), [p]);
}

const labelOf = (f: ReadClaim['label']): string | null => (f.state === 'known' ? f.value : null);
const valueOf = (c: ReadClaim) => (c.value.state === 'known' ? c.value.value : null);
const dates = (text: string) => claimsOf(text).filter((c) => c.kind === 'date' && c.value.state === 'known').map((c) => (c.value.state === 'known' && c.value.value.type === 'date' ? c.value.value.value : ''));
const date = (text: string) => claimsOf(text).find((c) => c.kind === 'date')!;
const range = (text: string) => {
  const c = claimsOf(text).find((x) => x.kind === 'range')!;
  assert.equal(c.value.state, 'known');
  assert.equal(c.value.value.type, 'range');
  return c.value.value;
};
const number = (text: string) => {
  const c = claimsOf(text).find((x) => x.value.state === 'known' && x.value.value.type === 'number')!;
  assert.equal(c.value.state, 'known');
  assert.equal(c.value.value.type, 'number');
  return c.value.value;
};

test('UK02: a whole 62% on a cut line has a value, unread group, and is not linkable', () => {
  const c = claimsOf('62% for staff management', { lineTouches: 'right' })[0]!;
  assert.deepEqual(valueOf(c), { type: 'number', value: '62', unit: 'percent' });
  assert.equal(c.group.state, 'unread');
  assert.equal(linkable(c), false);
});

test('a number that touches the edge itself is unread', () => {
  const c = claimsOf('2% for staff', { wordTouches: 'left' })[0]!;
  assert.equal(c.value.state, 'unread');
  assert.equal(linkable(c), false);
});

test('range forms: up to, less than, to, dash, between', () => {
  assert.deepEqual(range('up to 10 days'), { type: 'range', lower: null, upper: { value: '10', inclusive: true }, unit: 'days' });
  assert.equal(range('less than 10 days').upper!.inclusive, false);
  assert.deepEqual(range('5 to 10 days'), { type: 'range', lower: { value: '5', inclusive: null }, upper: { value: '10', inclusive: null }, unit: 'days' });
  assert.deepEqual(range('5–10%'), { type: 'range', lower: { value: '5', inclusive: null }, upper: { value: '10', inclusive: null }, unit: 'percent' });
  assert.deepEqual(range('between 5 and 10'), { type: 'range', lower: { value: '5', inclusive: null }, upper: { value: '10', inclusive: null }, unit: null });
});

test('an uncertain line gives disputed value when doubt covers claim, keeps value otherwise', () => {
  const l1 = makeLine('p1', 1, 'Fee is 500', [0.1, 0.2, 0.6, 0.04], {
    state: 'uncertain',
    doubts: [{ kind: 'readings-differ', at: null }],
  });
  const p1 = makePage('p1', [l1]);
  assert.equal(readClaims(layout([p1]), [p1])[0]!.value.state, 'disputed');

  const box: PageBox = [0.1, 0.2, 0.6, 0.04];
  const words = makeWords('Fee was 500', box);
  const l2 = makeLine('p1', 1, 'Fee was 500', box, {
    words,
    state: 'uncertain',
    doubts: [{ kind: 'readings-differ', at: words[1]!.box }],
  });
  const p2 = makePage('p1', [l2]);
  const c = readClaims(layout([p2]), [p2])[0]!;
  assert.deepEqual(valueOf(c), { type: 'number', value: '500', unit: null });
  assert.deepEqual(c.doubts, ['readings-differ']);
  assert.equal(linkable(c), false);
});

test('two equal claims on two equal pages stay apart when the pages change places', () => {
  const pA = makePage('pA', [makeLine('pA', 1, 'Fee is ₹500')]);
  const pB = makePage('pB', [makeLine('pB', 1, 'Fee is ₹500')]);
  const before = readClaims(layout([pA, pB]), [pA, pB]);

  const pA2: ReadPage = { ...makePage('pA', [makeLine('pA', 1, 'Fee is ₹500')]), reading: 2, lines: [{ ...pA.lines[0]!, id: 'pA/2/1' }] };
  const pB2: ReadPage = { ...makePage('pB', [makeLine('pB', 1, 'Fee is ₹500')]), reading: 2, lines: [{ ...pB.lines[0]!, id: 'pB/2/1' }] };
  const nowRaw = readClaims(layout([pB2, pA2]), [pB2, pA2]);
  const carried = carryClaims(before, nowRaw, new Map([['pA/1/1', 'pA/2/1'], ['pB/1/1', 'pB/2/1']]));
  assert.deepEqual(new Set(carried.map((c) => c.occurrence)), new Set(before.map((c) => c.occurrence)));
  assert.notEqual(carried[0]!.occurrence, carried[1]!.occurrence);
});

test('EU01: an unread amount is unread, not zero and not missing', () => {
  const p = makePage('p1', [
    makeLine('p1', 1, 'Prepaid amount ▨', [0.1, 0.2, 0.5, 0.04]),
    makeLine('p1', 2, 'Signature ▨', [0.1, 0.3, 0.5, 0.04]),
  ]);
  const claims = readClaims(layout([p]), [p]);
  const prepaid = claims.find((c) => c.kind === 'money')!;
  assert.equal(prepaid.value.state, 'unread');
  assert.equal(claims.filter((c) => c.kind === 'money').length, 1);
});

test('dates: DU 15 December, Hindi date, numeric formats, two-way disputed, impossible, missing year', () => {
  assert.deepEqual(dates('…further extended till Sunday, December 20, 2026.'), ['2026-12-20']);
  assert.deepEqual(dates('अंतिम तिथि २० दिसंबर २०२६'), ['2026-12-20']);
  assert.deepEqual(dates('20.12.2026'), ['2026-12-20']);
  assert.deepEqual(dates('20-12-2026'), ['2026-12-20']);
  assert.deepEqual(dates('20/12/2026'), ['2026-12-20']);
  assert.equal(date('03/04/2026').value.state, 'disputed');
  assert.equal(date('31 February 2026').value.state, 'disputed');
  assert.equal(date('20 December').value.state, 'absent');
});

test('a date split over a line break is one claim with two lines', () => {
  const p = makePage('p1', [
    makeLine('p1', 1, 'Last date is 20 December', [0.1, 0.20, 0.6, 0.03]),
    makeLine('p1', 2, '2026 for all students.', [0.1, 0.24, 0.6, 0.03]),
  ]);
  const c = readClaims(layout([p]), [p]).find((x) => x.kind === 'date')!;
  assert.deepEqual(valueOf(c), { type: 'date', value: '2026-12-20' });
  assert.deepEqual(c.lines, ['p1/1/1', 'p1/1/2']);
});

test('money handles Indian formats, lakh/crore exact decimal math, and excludes non-claim numbers', () => {
  assert.deepEqual(number('Rs. 1,00,000'), { type: 'number', value: '100000', unit: 'rupees' });
  assert.deepEqual(number('₹1,00,000'), { type: 'number', value: '100000', unit: 'rupees' });
  assert.deepEqual(number('₹ 10,000'), { type: 'number', value: '10000', unit: 'rupees' });
  assert.deepEqual(number('₹1.5 lakh'), { type: 'number', value: '150000', unit: 'rupees' });
  assert.deepEqual(number('2.5 करोड़ रुपये'), { type: 'number', value: '25000000', unit: 'rupees' });

  const noisy = claimsOf('Clause 2.1, page 3 of 5, PIN 110007, mail a@b.com, Tel: 011-27667890, Ref DU/2026/45.');
  assert.ok(noisy.every((c) => c.kind === 'identifier'));
});

test('no unit is invented, IN01 has no issuer, and empty text has no claims', () => {
  assert.equal(number('The figure was 62').unit, null);
  const claims = claimsOf('DU Notice: Fee is Rs. 500 for students in 2026.');
  assert.ok(claims.every((c) => !('issuer' in c)));
  assert.deepEqual(claimsOf('No numbers here at all.'), []);
});

test('linkable requires known value, label, group, period, unit when applicable, page source and no doubts', () => {
  const full = claimsOf('Fee: ₹500 for students in 2026.')[0]!;
  assert.equal(linkable(full), true);
  assert.equal(linkable({ ...full, source: 'user' }), false);
  assert.equal(linkable({ ...full, doubts: ['one-reading-only'] }), false);
  assert.equal(linkable({ ...full, period: { state: 'absent' } }), false);
});

test('40 pages of 60 lines are read quickly', () => {
  const tags = ['alpha', 'beta', 'gamma', 'delta'];
  const pages: ReadPage[] = Array.from({ length: 40 }, (_, pi) =>
    makePage(`p${pi}`, Array.from({ length: 60 }, (_, li) =>
      makeLine(`p${pi}`, li + 1, `Batch ${tags[pi % 4]} fee is Rs. ${100 + li} for students by 20 December 2026.`, [0.1, 0.02 + li * 0.015, 0.8, 0.012]),
    )),
  );
  const start = Date.now();
  const claims = readClaims(layout(pages), pages);
  assert.ok(claims.length > 0);
  assert.ok(Date.now() - start < 3000);
});

test('two-way date with punctuation gives one disputed date and no counts', () => {
  for (const text of [
    'applies within 5 to 10 days of 03/04/2026.',
    'applies within 5 to 10 days of (03/04/2026)',
    'applies within 5 to 10 days of 03/04/2026,',
  ]) {
    const claims = claimsOf(text);
    const d = claims.filter((c) => c.kind === 'date');
    assert.equal(d.length, 1, text);
    assert.equal(d[0]!.raw, '03/04/2026', text);
    assert.equal(d[0]!.value.state, 'disputed', text);
    assert.equal(claims.filter((c) => c.kind === 'count').length, 0, text);
  }
});

test('DU notice extracts full extended label and clean group across Ph.D. and line breaks', () => {
  const full = 'In this context, it is hereby notified that the last date of completion of admissions to Ph.D. Programmes (Phase I) for few departments has been further extended till Sunday, December 20, 2026.';
  const [s0, s1] = sentenceBounds(full, full.indexOf('December'), full.length - 1);
  assert.equal(full.slice(s0, s1), full.slice(0, -1));

  const p = makePage('p1', [
    makeLine('p1', 1, 'In this context, it is hereby notified that the last date of completion of admissions to Ph.D.', [0.1, 0.20, 0.8, 0.03]),
    makeLine('p1', 2, 'Programmes (Phase I) for few departments has been further extended till Sunday, December 20,', [0.1, 0.24, 0.8, 0.03]),
    makeLine('p1', 3, '2026.', [0.1, 0.28, 0.2, 0.03]),
  ]);
  const c = readClaims(layout([p]), [p]).find((x) => x.kind === 'date')!;
  assert.deepEqual(valueOf(c), { type: 'date', value: '2026-12-20' });
  assert.equal(c.label.state === 'known' ? c.label.value : null, 'last date of completion of admissions to Ph.D. Programmes (Phase I)');
  assert.equal(c.group.state === 'known' ? c.group.value : null, 'few departments');
});

test('labels are never guessed from unrelated preceding words', () => {
  const penalty = claimsOf('A penalty of 1.5 lakh rupees applies within 5 to 10 days of 03/04/2026.');
  const money = penalty.find((c) => c.kind === 'money')!;
  const rng = penalty.find((c) => c.kind === 'range')!;
  assert.equal(money.label.state === 'known' ? money.label.value : null, 'penalty');
  assert.equal(rng.label.state, 'absent');

  const sec = claimsOf('Section 4.2 applies to 62% of supervisors in 2024.').find((c) => c.kind === 'percent')!;
  assert.equal(sec.label.state, 'absent');
  assert.equal(sec.group.state === 'known' ? sec.group.value : null, 'supervisors');
  assert.equal(linkable(sec), false);

  const call = claimsOf('Call 9876543210 or pay Rs. 1,00,000 by 31 February 2026.');
  assert.equal(call.find((c) => c.kind === 'money')!.label.state, 'absent');

  const hi = claimsOf('शुल्क ₹५०० अंतिम तिथि २० दिसंबर २०२६');
  assert.equal(labelOf(hi.find((c) => c.kind === 'money')!.label), 'शुल्क');
  assert.equal(labelOf(hi.find((c) => c.kind === 'date')!.label), 'अंतिम तिथि');

  const ref = claimsOf('Ref. No. Admission Br. /Notice/2026/ 15.12.2026').find((c) => c.kind === 'date')!;
  assert.equal(ref.label.state, 'absent');
});

test('property: 200 non-frame sentences always yield absent labels, and known labels satisfy invariants', () => {
  const verbs = ['applies', 'submit', 'review', 'send', 'contact', 'check', 'process', 'deliver', 'record', 'pay'];
  const preps = ['within', 'after', 'before', 'by', 'from', 'around', 'nearly', 'about', 'for', 'to'];
  const vals = ['₹500', '10%', '20 days', '15.12.2026', '5 to 10 days'];
  const tails = ['today.', 'promptly.', 'online.', 'in person.', 'if needed.'];
  for (let i = 0; i < 200; i += 1) {
    const v = verbs[i % verbs.length]!;
    const p = preps[Math.floor(i / 2) % preps.length]!;
    const val = vals[i % vals.length]!;
    const t = tails[Math.floor(i / 5) % tails.length]!;
    const sent = `Kindly ${v} your form ${p} ${val} ${t}`;
    for (const c of claimsOf(sent)) {
      assert.equal(c.label.state, 'absent', sent);
    }
  }

  const samples = [
    'Fee: ₹500 for students in 2026.',
    'Last date: 20 December 2026',
    'अंतिम तिथि २० दिसंबर २०२६',
    'शुल्क ₹५०० अंतिम तिथि २० दिसंबर २०२६',
    'A penalty of 1.5 lakh rupees applies within 5 to 10 days of 03/04/2026.',
    'In this context, it is hereby notified that the last date of completion of admissions to Ph.D. Programmes (Phase I) for few departments has been further extended till Sunday, December 20, 2026.',
  ];
  for (const s of samples) {
    const cs = claimsOf(s);
    for (const c of cs) {
      if (c.label.state !== 'known') continue;
      assert.ok(s.includes(c.label.value), `${c.label.value} not verbatim in ${s}`);
      assert.ok(!/[\d\u0966-\u096F]/.test(c.label.value.replace(/\([^)]*\)/g, '')), `digit outside brackets in ${c.label.value}`);
      for (const other of cs) {
        if (other !== c) assert.ok(!c.label.value.includes(other.raw), `${c.label.value} overlaps ${other.raw}`);
      }
    }
  }
});

test('direct label before value works in English and Hindi', () => {
  assert.equal(labelOf(claimsOf('Fee: ₹500')[0]!.label), 'Fee');
  const enDate = claimsOf('Last date: 20 December 2026')[0]!;
  assert.equal(enDate.label.state === 'known' ? enDate.label.value : null, 'Last date');
  const hiDate = claimsOf('अंतिम तिथि २० दिसंबर २०२६')[0]!;
  assert.equal(hiDate.label.state === 'known' ? hiDate.label.value : null, 'अंतिम तिथि');
  const hiFee = claimsOf('शुल्क ₹५००')[0]!;
  assert.equal(hiFee.label.state === 'known' ? hiFee.label.value : null, 'शुल्क');
});

test('Indian postcode after place name is excluded and unit words like km stay as written', () => {
  assert.deepEqual(claimsOf('Delhi 110007'), []);
  assert.deepEqual(claimsOf('Delhi-110007'), []);
  assert.deepEqual(valueOf(claimsOf('up to 10 km')[0]!), {
    type: 'range',
    lower: null,
    upper: { value: '10', inclusive: true },
    unit: 'km',
  });
});

test('40 pages of 60 identical body fee lines keep their claims in the body', () => {
  const pages: ReadPage[] = Array.from({ length: 40 }, (_, pi) =>
    makePage(`p${pi}`, Array.from({ length: 60 }, (_, li) =>
      makeLine(`p${pi}`, li + 1, 'Fee: ₹500 for students in 2026.', [0.1, 0.14 + li * 0.012, 0.8, 0.01]),
    )),
  );
  const blocks = layout(pages);
  assert.equal(blocks.filter((b) => b.kind === 'page-furniture').length, 0);
  const claims = readClaims(blocks, pages);
  assert.equal(claims.filter((c) => c.kind === 'money').length, 40 * 60);
});

test('a figure that is limited, negated, an alternative or a rate is never a plain figure', () => {
  assert.equal(claimsOf('The fee is not ₹500.')[0]!.value.state, 'unavailable');
  assert.deepEqual(claimsOf('The fee is either ₹500 or ₹600.').map((c) => c.value.state), ['unavailable', 'unavailable']);
  assert.equal(claimsOf('Approximately 10% of applicants were rejected.')[0]!.value.state, 'unavailable');
  assert.equal(claimsOf('The penalty is 2% of the unpaid amount for each month.')[0]!.value.state, 'unavailable');
  assert.deepEqual(valueOf(claimsOf('Late fee: ₹100 per day.')[0]!), { type: 'number', value: '100', unit: 'rupees per day' });
  assert.deepEqual(valueOf(claimsOf('Fee is up to ₹900')[0]!), { type: 'range', lower: null, upper: { value: '900', inclusive: true }, unit: 'rupees' });
});

test('realistic notice lines: whole labels, a number before a full stop, no ordinal or year as a count', () => {
  const due = claimsOf('Due date: 31 December 2026')[0]!;
  assert.equal(labelOf(due.label), 'Due date');
  assert.equal(claimsOf('Pay 100.').filter((c) => c.kind === 'count').length, 1);
  assert.equal(claimsOf('Pay by the 5th of each month in 2026.').length, 0);
  const g = claimsOf('For students: ₹500')[0]!;
  assert.equal(g.group.state === 'known' ? g.group.value : null, 'students');
  const two = claimsOf('Students must pay ₹500 in 2026 and ₹600 in 2027.');
  assert.deepEqual(two.map((c) => (c.period.state === 'known' ? c.period.value : null)), ['2026', '2027']);
  const kindly = claimsOf('Kindly pay your form from 5 to 10 days promptly.')[0]!;
  assert.equal(kindly.label.state, 'absent');
});

test('a long text with no full stop is read in linear time and never gets a label from far away', () => {
  const pages: ReadPage[] = Array.from({ length: 40 }, (_, pi) =>
    makePage(`p${pi}`, Array.from({ length: 60 }, (_, li) =>
      makeLine(`p${pi}`, li + 1, `the fee for students is ₹${li + 100} and falls due by 20 December 2026 at the latest`, [0.1, 0.02 + li * 0.015, 0.8, 0.012]))),
  );
  const t = Date.now();
  const claims = readClaims(layout(pages), pages);
  assert.ok(claims.length > 2000);
  assert.ok(Date.now() - t < 3000);
});

test('"<NP> of <value>" after a/an/the labels deposit without verbs or extra words', () => {
  const c = claimsOf('The tenant must pay a deposit of ₹10,000, except where the lease is shorter than three months.').find((x) => x.kind === 'money')!;
  assert.equal(labelOf(c.label), 'deposit');
  assert.equal(claimsOf('The tenant must pay a refundable extra long security annual holding deposit of ₹10,000.').find((x) => x.kind === 'money')!.label.state, 'absent');
  assert.equal(claimsOf('The tenant must pay a deposit that is due of ₹10,000.').find((x) => x.kind === 'money')!.label.state, 'absent');
});

test('leading clause before comma and "the" leaves the label as rent', () => {
  const c = claimsOf('Subject to clause 14, the rent shall be ₹8,500 per month.').find((x) => x.kind === 'money')!;
  assert.equal(labelOf(c.label), 'rent');
});

test('Hindi lead label up to 6 words ending in तिथि/तारीख/शुल्क/राशि is read verbatim', () => {
  const c = claimsOf('प्रवेश की अंतिम तिथि २० दिसंबर २०२६ है।').find((x) => x.kind === 'date')!;
  assert.equal(labelOf(c.label), 'प्रवेश की अंतिम तिथि');
  assert.equal(claimsOf('प्रवेश २०२६ की अंतिम तिथि २० दिसंबर २०२६ है।').find((x) => x.kind === 'date')!.label.state, 'absent');
  assert.equal(claimsOf('शुल्क देना होगा अंतिम तिथि २० दिसंबर २०२६ है।').find((x) => x.kind === 'date')!.label.state, 'absent');
});

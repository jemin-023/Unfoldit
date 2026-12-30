import assert from 'node:assert/strict';
import { test } from 'node:test';
import { explainBlock, layout, readClaims, type Explained, type ReadLine, type ReadPage } from '@unfoldit/core';
import { sayExplanation } from '../src/i18n/explain.ts';

const numbersIn = (s: string): string[] => [...s.matchAll(/\d+(?:[,./-]\d+)*/g)].map((m) => m[0]!);
const quotedText = (s: string): string => [...s.matchAll(/“([^”]*)”/g)].map((m) => m[1]!).join(' ');

const makePage = (pageId: string, texts: string[]): ReadPage => ({
  pageId,
  reading: 1,
  gaps: [],
  hidden: 'none',
  lines: texts.map((text, i): ReadLine => ({
    id: `${pageId}/1/${i + 1}`,
    number: i + 1,
    box: [0.1, 0.1 + i * 0.06, 0.8, 0.04],
    words: [],
    source: 'page',
    state: 'read',
    text,
    doubts: [],
    readings: [],
  })),
});

const explainText = (text: string): Explained => {
  const page = makePage('p1', [text]);
  const blocks = layout([page]);
  const claims = readClaims(blocks, [page]);
  const block = blocks.find((b) => b.kind !== 'page-furniture')!;
  const exp = explainBlock(block, blocks, claims, [page]);
  assert.equal(exp.state, 'explained', `expected explained for: ${text}, got ${exp.state === 'not-explained' ? exp.why : ''}`);
  return exp;
};

/** 20 fixed sentences covering prohibitions, permissions, obligations, deadlines, amounts, conditions and exceptions. */
const MUST_NOT_SENTENCES = [
  'Students must not share passwords.',
  'Applicants shall not submit duplicate forms.',
  'Candidates cannot withdraw after 18 December 2026.',
  'Members may not transfer their card to another person.',
  'Staff must not collect cash fees.',
  'Visitors do not enter the laboratory alone.',
  'Borrowers must not delay repayment beyond 30 days.',
  'Tenants shall not sublet the room without consent.',
  'Users cannot edit records after 5 January 2027.',
  'Students must not use phones inside the hall.',
  'Applicants shall not alter the original certificate.',
  'Members cannot claim a refund after 10 days.',
  'छात्रों को पासवर्ड साझा नहीं करना चाहिए।',
  'आवेदकों को एक से अधिक फॉर्म जमा नहीं करना चाहिए।',
  'उम्मीदवारों को 18 दिसंबर 2026 के बाद बदलाव नहीं चाहिए।',
  'सदस्यों का कार्ड दूसरे व्यक्ति को देना वर्जित है।',
  'कार्यालय में नकद शुल्क लेना मना है।',
  'बिना अनुमति के कमरे में प्रवेश निषिद्ध है।',
  'परीक्षा कक्ष में फोन का उपयोग नहीं होगा।',
  'मूल प्रमाणपत्र में बदलाव नहीं होगा।',
];

test('must-not sentences keep not/नहीं and never read as their opposite in both languages', () => {
  for (const sentence of MUST_NOT_SENTENCES) {
    const exp = explainText(sentence);
    assert.ok(exp.parts.some((p) => p.move === 'must-not'), `expected must-not for: ${sentence}`);
    for (const lang of ['en', 'hi'] as const) {
      const said = sayExplanation(lang, exp);
      assert.ok(said.length > 0);
      const allText = said.map((s) => s.text).join(' ');
      if (lang === 'en') {
        assert.match(allText, /Not allowed: |Rule: .*(?:\bnot\b|\bno\b|\bnon-|नहीं|वर्जित|मना)/, sentence);
      } else {
        assert.match(allText, /नहीं|वर्जित|मना/, sentence);
      }
      // Every number and date in the sentence occurs inside a quote.
      const q = quotedText(allText);
      for (const n of numbersIn(allText)) {
        assert.ok(q.includes(n), `${lang}: number ${n} missing from quotes in ${allText}`);
      }
      // The paper's own words remain in their own language inside quotes.
      for (const p of exp.parts) assert.ok(q.includes(p.what.trim()), `${lang}: lost quote for ${sentence}`);
    }
  }
});

test('every limit is said right beside the rule it belongs to, with merged source lines', () => {
  const exp: Explained = {
    state: 'explained',
    block: 'b1',
    parts: [
      { move: 'must', who: 'Students', what: 'pay Rs 500 by 18 December 2026', claims: [], lines: ['p1/1/1'] },
      { move: 'must-not', who: 'Applicants', what: 'leave the gate open', claims: [], lines: ['p1/1/3'] },
    ],
    limits: [
      { kind: 'exception', words: 'except scholarship holders', lines: ['p1/1/2'], of: [0] },
      { kind: 'condition', words: 'when the office is closed', lines: ['p2/1/1'], of: [1] },
    ],
    missing: [],
  };

  for (const lang of ['en', 'hi'] as const) {
    const out = sayExplanation(lang, exp);
    assert.equal(out.length, 2);
    // First rule carries its exception and line p1/1/2 right beside it.
    assert.ok(out[0]!.text.includes('Students: pay Rs 500 by 18 December 2026'));
    assert.ok(out[0]!.text.includes('except scholarship holders'));
    assert.deepEqual(out[0]!.lines, ['p1/1/1', 'p1/1/2']);
    // Second rule is must-not and carries its condition and line p2/1/1 right beside it.
    assert.ok(out[1]!.text.includes('Applicants: leave the gate open'));
    assert.ok(out[1]!.text.includes('when the office is closed'));
    assert.deepEqual(out[1]!.lines, ['p1/1/3', 'p2/1/1']);
    assert.match(out[1]!.text, lang === 'en' ? /\bNot allowed\b/ : /नहीं/);

    // Every number occurs inside a quote.
    for (const item of out) {
      const q = quotedText(item.text);
      for (const n of numbersIn(item.text)) {
        assert.ok(q.includes(n), `${lang}: ${n} not in quote: ${item.text}`);
      }
    }
  }
});

test('limits with out-of-range targets are still kept, and missing who is noted', () => {
  const exp: Explained = {
    state: 'explained',
    block: 'b2',
    parts: [
      { move: 'may', who: null, what: 'submit before 25 November 2026', claims: [], lines: ['p1/1/1'] },
    ],
    limits: [
      { kind: 'exception', words: 'unless notified otherwise', lines: ['p1/1/4'], of: [9] },
    ],
    missing: ['who'],
  };
  for (const lang of ['en', 'hi'] as const) {
    const out = sayExplanation(lang, exp);
    assert.equal(out.length, 2);
    assert.ok(out[0]!.text.includes('submit before 25 November 2026'));
    assert.match(out[0]!.text, lang === 'en' ? /does not say who/i : /नहीं बताता कि यह किस पर लागू/);
    assert.ok(out[1]!.text.includes('unless notified otherwise'));
    assert.deepEqual(out[1]!.lines, ['p1/1/4']);
  }
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  checkPages,
  coverageOf,
  layout,
  readClaims,
  type Gap,
  type PageBox,
  type ReadLine,
  type ReadPage,
} from '../src/index.ts';

function line(pageId: string, number: number, text: string | null, box: PageBox = [0.1, 0.2, 0.8, 0.03], opts: Partial<ReadLine> = {}): ReadLine {
  const state = opts.state ?? (text === null ? 'unread' : 'read');
  return {
    id: `${pageId}/1/${number}`,
    number,
    box,
    words: opts.words ?? [],
    source: 'page',
    state,
    text,
    doubts: opts.doubts ?? [],
    readings: text !== null ? [{ from: 'latin', text }] : [],
  };
}

const page = (pageId: string, lines: ReadLine[], opts: { gaps?: Gap[]; hidden?: ReadPage['hidden'] } = {}): ReadPage => ({
  pageId,
  reading: 1,
  lines,
  gaps: opts.gaps ?? [],
  hidden: opts.hidden ?? 'none',
});

const run = (pages: ReadPage[]) => {
  const blocks = layout(pages);
  const claims = readClaims(blocks, pages);
  return { blocks, claims, findings: checkPages(pages, blocks, claims) };
};

test('weekday check matches English and Hindi dates without changing the date', () => {
  const okEn = run([page('p1', [line('p1', 1, 'Last date is Sunday, December 20, 2026.')])]);
  assert.equal(okEn.findings.filter((f) => f.kind === 'weekday-mismatch').length, 0);

  const badEn = run([page('p1', [line('p1', 1, 'Last date is Monday, December 20, 2026.')])]);
  const mmEn = badEn.findings.find((f) => f.kind === 'weekday-mismatch')!;
  assert.equal(mmEn.date, '2026-12-20');
  assert.equal(mmEn.written, 'Monday');
  assert.equal(mmEn.actual, 'Sunday');
  // Date itself is never altered by the weekday.
  const dClaim = badEn.claims.find((c) => c.kind === 'date')!;
  assert.equal(dClaim.value.state === 'known' && dClaim.value.value.type === 'date' ? dClaim.value.value.value : null, '2026-12-20');

  const okHi = run([page('p1', [line('p1', 1, 'अंतिम तिथि 20 दिसंबर 2026 को रविवार')])]);
  assert.equal(okHi.findings.filter((f) => f.kind === 'weekday-mismatch').length, 0);

  const badHi = run([page('p1', [line('p1', 1, 'अंतिम तिथि सोमवार, 20 दिसंबर 2026')])]);
  const mmHi = badHi.findings.find((f) => f.kind === 'weekday-mismatch')!;
  assert.equal(mmHi.date, '2026-12-20');
  assert.equal(mmHi.actual, 'Sunday');
});

test('missing annex is reported once and heading satisfies it without self-reference', () => {
  const missing = run([page('p1', [line('p1', 1, 'Please see Annexure B and as per Annexure B.', [0.1, 0.2, 0.8, 0.03])])]);
  const am = missing.findings.filter((f) => f.kind === 'annex-missing');
  assert.equal(am.length, 1);
  assert.match(am[0]!.name, /Annexure B/i);

  const present = run([
    page('p1', [line('p1', 1, 'Please see Annexure B.', [0.1, 0.2, 0.8, 0.03])]),
    page('p2', [line('p2', 1, 'Annexure B', [0.1, 0.1, 0.3, 0.05])]),
  ]);
  assert.equal(present.findings.filter((f) => f.kind === 'annex-missing').length, 0);

  const hiMissing = run([page('p1', [line('p1', 1, 'कृपया परिशिष्ट 2 देखें।', [0.1, 0.2, 0.8, 0.03])])]);
  assert.equal(hiMissing.findings.filter((f) => f.kind === 'annex-missing').length, 1);
});

test('page-missing names missing printed page and page-order suggests order without mutating input', () => {
  const gapped = run([
    page('pA', [line('pA', 1, 'Page 3 of 5', [0.1, 0.9, 0.3, 0.03])]),
    page('pB', [line('pB', 1, 'Page 5 of 5', [0.1, 0.9, 0.3, 0.03])]),
  ]);
  assert.ok(gapped.findings.some((f) => f.kind === 'page-missing' && f.expected === 4 && f.total === 5));

  const pages = [
    page('p2', [line('p2', 1, '- 2 -', [0.4, 0.9, 0.2, 0.03])]),
    page('p1', [line('p1', 1, 'पृष्ठ 1', [0.4, 0.9, 0.2, 0.03])]),
    page('p3', [line('p3', 1, '3/3', [0.4, 0.9, 0.2, 0.03])]),
  ];
  const out = run(pages);
  assert.ok(out.findings.some((f) => f.kind === 'page-order' && f.order.join(',') === 'p1,p2,p3'));
  assert.deepEqual(pages.map((p) => p.pageId), ['p2', 'p1', 'p3']);
});

test('repeated pages are named unless printed page numbers differ', () => {
  const body = 'The university hereby notifies all registered candidates that final applications must be submitted along with supporting identity records before the deadline.';
  const dup = run([
    page('p1', [line('p1', 1, body)]),
    page('p2', [line('p2', 1, body)]),
  ]);
  assert.ok(dup.findings.some((f) => f.kind === 'page-repeated' && f.pages.join(',') === 'p1,p2'));

  const diffNums = run([
    page('p1', [line('p1', 1, 'Page 1 of 2', [0.1, 0.9, 0.3, 0.03]), line('p1', 2, body)]),
    page('p2', [line('p2', 1, 'Page 2 of 2', [0.1, 0.9, 0.3, 0.03]), line('p2', 2, body)]),
  ]);
  assert.equal(diffNums.findings.filter((f) => f.kind === 'page-repeated').length, 0);
});

test('hidden text findings cover blamed lines, page-differs, and single not-compared finding', () => {
  const res = run([
    page('p1', [line('p1', 1, 'Date 20 December 2026', [0.1, 0.2, 0.7, 0.03], { state: 'uncertain', doubts: [{ kind: 'hidden-text-differs', at: null }] })], { hidden: 'compared' }),
    page('p2', [line('p2', 1, 'Fee 500')], { hidden: 'page-differs' }),
    page('p3', [line('p3', 1, 'Notice')], { hidden: 'not-available' }),
    page('p4', [line('p4', 1, 'Notice')], { hidden: 'not-available' }),
  ]);
  assert.ok(res.findings.some((f) => f.kind === 'hidden-text-differs' && f.pageId === 'p1' && f.lines?.length === 1));
  assert.ok(res.findings.some((f) => f.kind === 'hidden-text-differs' && f.pageId === 'p2' && f.lines === null));
  assert.equal(res.findings.filter((f) => f.kind === 'hidden-text-not-compared').length, 1);
});

test('coverage counts material unread/uncertain lines, unknown-neighbour gaps, and blank scans as seen 0', () => {
  const blank = page('p0', []);
  assert.equal(coverageOf([blank], layout([blank])).seen, 0);

  const p = page(
    'p1',
    [
      line('p1', 1, null, [0.1, 0.2, 0.5, 0.03], {
        state: 'unread',
        words: [{ text: '₹500', box: [0.1, 0.2, 0.2, 0.03], confidence: 0.2 }],
      }),
      line('p1', 2, 'unless waived', [0.1, 0.3, 0.5, 0.03], { state: 'uncertain' }),
      line('p1', 3, 'Thank you', [0.1, 0.5, 0.5, 0.03]),
    ],
    { gaps: [{ box: [0.1, 0.8, 0.4, 0.08], why: 'covered' }] },
  );
  const cov = coverageOf([p], layout([p]));
  assert.equal(cov.seen, 1);
  assert.equal(cov.uncertain, 1);
  assert.equal(cov.unread, 1);
  assert.equal(cov.gaps, 1);
  assert.equal(cov.material, 3);
  assert.deepEqual(cov.pages, [{ pageId: 'p1', unread: 1 }]);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  judgePage,
  markMissing,
  nextStep,
  PAGE_LIMITS,
  type PageBox,
  type PageMeasures,
  type RawWord,
  type ReadLine,
  type ReadPage,
} from '../src/index.ts';

const paperTiles = (columns = 4, rows = 4) => ({
  columns,
  rows,
  light: Array.from({ length: columns * rows }, () => 0.9),
  ink: Array.from({ length: columns * rows }, () => 0.02),
});

const measures = (over: Partial<PageMeasures> = {}): PageMeasures => ({
  sharpness: PAGE_LIMITS.minSharpness,
  glare: PAGE_LIMITS.maxGlare,
  dark: PAGE_LIMITS.maxDark,
  textHeight: PAGE_LIMITS.minTextHeight,
  tiles: paperTiles(),
  ...over,
});

function word(text: string, box: PageBox): RawWord {
  return { text, box, confidence: 0.95 };
}

function line(number: number, text: string, box: PageBox, words?: RawWord[]): ReadLine {
  const parts = text.split(/\s+/).filter(Boolean);
  const step = parts.length > 0 ? box[2] / parts.length : 0;
  return {
    id: `p1/1/${number}`,
    number,
    box,
    words: words ?? parts.map((t, i) => word(t, [box[0] + i * step, box[1], step, box[3]])),
    source: 'page',
    state: 'read',
    text,
    doubts: [],
    readings: [{ from: 'latin', text }],
  };
}

const pageOf = (lines: ReadLine[]): ReadPage => ({
  pageId: 'p1',
  reading: 1,
  lines,
  gaps: [],
  hidden: 'none',
});

const goodPage = () => pageOf([line(1, 'Last date 20 December 2026', [0.1, 0.2, 0.7, 0.05])]);

test('clean page at every limit is accepted', () => {
  const v = judgePage(measures(), goodPage());
  assert.deepEqual(v, { problems: [], where: null });
  assert.equal(nextStep(v, 0, 'camera'), 'accept');
  assert.equal(nextStep(v, 0, 'file'), 'accept');
});

test('sharpness limit: below is blurred, at limit is clean', () => {
  assert.deepEqual(judgePage(measures({ sharpness: PAGE_LIMITS.minSharpness - 0.01 }), goodPage()).problems, ['blurred']);
  assert.deepEqual(judgePage(measures({ sharpness: PAGE_LIMITS.minSharpness }), goodPage()).problems, []);
});

test('glare limit: above is glare, at limit is clean', () => {
  assert.deepEqual(judgePage(measures({ glare: PAGE_LIMITS.maxGlare + 0.01 }), goodPage()).problems, ['glare']);
  assert.deepEqual(judgePage(measures({ glare: PAGE_LIMITS.maxGlare }), goodPage()).problems, []);
});

test('dark limit: above is too-dark, at limit is clean', () => {
  assert.deepEqual(judgePage(measures({ dark: PAGE_LIMITS.maxDark + 0.01 }), goodPage()).problems, ['too-dark']);
  assert.deepEqual(judgePage(measures({ dark: PAGE_LIMITS.maxDark }), goodPage()).problems, []);
});

test('textHeight limit: below is text-too-small, at limit and null are clean', () => {
  assert.deepEqual(judgePage(measures({ textHeight: PAGE_LIMITS.minTextHeight - 0.1 }), goodPage()).problems, ['text-too-small']);
  assert.deepEqual(judgePage(measures({ textHeight: PAGE_LIMITS.minTextHeight }), goodPage()).problems, []);
  assert.deepEqual(judgePage(measures({ textHeight: null }), goodPage()).problems, []);
});

test('edge tolerance: just inside is clean, just touching is cut-off', () => {
  const inside = pageOf([line(1, '62%', [PAGE_LIMITS.edgeMargin + 0.001, 0.2, 0.1, 0.05])]);
  assert.deepEqual(judgePage(measures(), markMissing(inside, measures())).problems, []);

  const touching = pageOf([line(1, '62%', [PAGE_LIMITS.edgeMargin, 0.2, 0.1, 0.05])]);
  const marked = markMissing(touching, measures());
  assert.equal(marked.lines[0]!.state, 'unread');
  assert.ok(judgePage(measures(), marked).problems.includes('cut-off'));
});

test('cut edge rule: digit at edge is unread, whole number on cut line stays uncertain with text', () => {
  // 1. "62%" touching the right edge.
  const rightCut = pageOf([line(1, '62%', [0.9, 0.2, 0.1, 0.05])]);
  const m1 = markMissing(rightCut, measures());
  assert.equal(m1.lines[0]!.state, 'unread');
  assert.equal(m1.lines[0]!.text, null);
  assert.equal(m1.lines[0]!.words[0]!.text, '62%');
  assert.ok(m1.lines[0]!.doubts.some((d) => d.kind === 'cut-off'));
  assert.ok(m1.gaps.some((g) => g.why === 'edge'));

  // 2. "2%" touching the left edge (a leading digit may be lost).
  const leftCut = pageOf([line(1, '2%', [0, 0.2, 0.08, 0.05])]);
  const m2 = markMissing(leftCut, measures());
  assert.equal(m2.lines[0]!.state, 'unread');
  assert.equal(m2.lines[0]!.text, null);
  assert.equal(m2.lines[0]!.words[0]!.text, '2%');
  assert.ok(m2.gaps.some((g) => g.why === 'edge'));

  // 3. "for staff management 62%" with "for" cut on the left edge, "62%" whole.
  const cutLine = pageOf([line(1, 'for staff management 62%', [0, 0.2, 0.6, 0.05], [
    word('for', [0, 0.2, 0.08, 0.05]),
    word('staff', [0.1, 0.2, 0.12, 0.05]),
    word('management', [0.24, 0.2, 0.22, 0.05]),
    word('62%', [0.48, 0.2, 0.1, 0.05]),
  ])]);
  const m3 = markMissing(cutLine, measures());
  assert.equal(m3.lines[0]!.state, 'uncertain');
  assert.equal(m3.lines[0]!.text, 'for staff management 62%');
  assert.deepEqual(m3.lines[0]!.doubts, [{ kind: 'cut-off', at: [0, 0.2, 0.08, 0.05] }]);
  assert.ok(m3.gaps.some((g) => g.why === 'edge'));

  // 4. Line box touches edge with word boxes absent.
  const noWordBoxes = pageOf([line(1, 'Notice', [0, 0.3, 0.2, 0.05], [])]);
  const m4 = markMissing(noWordBoxes, measures());
  assert.equal(m4.lines[0]!.state, 'uncertain');
  assert.equal(m4.lines[0]!.text, 'Notice');
  assert.ok(m4.gaps.some((g) => g.why === 'edge'));

  // Input must never be mutated.
  assert.equal(rightCut.lines[0]!.state, 'read');
  assert.equal(rightCut.lines[0]!.doubts.length, 0);
  assert.equal(rightCut.gaps.length, 0);
});

test('a dark block with no words gives a covered gap; normal margin, paragraph space and dark letters do not', () => {
  const tiles = paperTiles(4, 4);
  // Dark 2x1 block in row 2, cols 1..2 (below coverMaxLight, no OCR words).
  tiles.light[2 * 4 + 1] = 0.2;
  tiles.light[2 * 4 + 2] = 0.25;
  const p = pageOf([line(1, 'Heading', [0.1, 0.05, 0.4, 0.05])]);
  const marked = markMissing(p, measures({ tiles }));
  const covered = marked.gaps.filter((g) => g.why === 'covered');
  assert.equal(covered.length, 1);
  assert.deepEqual(covered[0]!.box, [0.25, 0.5, 0.5, 0.25]);
  assert.ok(judgePage(measures({ tiles }), marked).problems.includes('covered'));

  // Normal bright margin and space between paragraphs are not gaps.
  const twoParas = pageOf([
    line(1, 'First paragraph', [0.1, 0.1, 0.6, 0.04]),
    line(2, 'Second paragraph', [0.1, 0.3, 0.6, 0.04]),
  ]);
  assert.deepEqual(markMissing(twoParas, measures()).gaps, []);

  // Dark letters on bright paper (high ink, high light) are not a covered gap.
  const letterTiles = paperTiles(4, 4);
  letterTiles.ink[1] = 0.8;
  letterTiles.ink[2] = 0.8;
  const withLetters = markMissing(p, measures({ tiles: letterTiles }));
  assert.deepEqual(withLetters.gaps, []);
});

test('an empty block inside a paragraph between lines gives a covered gap', () => {
  const p = pageOf([
    line(1, 'Full top line of the paragraph', [0.1, 0.1, 0.8, 0.03]),
    line(2, 'left right', [0.1, 0.14, 0.8, 0.03], [word('left', [0.1, 0.14, 0.15, 0.03]), word('right', [0.7, 0.14, 0.2, 0.03])]),
    line(3, 'left right', [0.1, 0.18, 0.8, 0.03], [word('left', [0.1, 0.18, 0.15, 0.03]), word('right', [0.7, 0.18, 0.2, 0.03])]),
    line(4, 'Full bottom line of the paragraph', [0.1, 0.22, 0.8, 0.03]),
  ]);
  const marked = markMissing(p, measures());
  assert.equal(marked.gaps.filter((g) => g.why === 'covered').length, 1);
  assert.ok(judgePage(measures(), marked).problems.includes('covered'));
});

test('no-text is never accepted and nextStep follows retry limits', () => {
  const empty = judgePage(measures(), pageOf([]));
  assert.deepEqual(empty.problems, ['no-text']);
  assert.equal(nextStep(empty, 0, 'camera'), 'retake');
  assert.equal(nextStep(empty, 1, 'camera'), 'retake');
  assert.equal(nextStep(empty, 2, 'camera'), 'manual-entry');
  assert.equal(nextStep(empty, 0, 'file'), 'manual-entry');

  const blurred = judgePage(measures({ sharpness: 0.1 }), goodPage());
  assert.equal(nextStep(blurred, 0, 'camera'), 'retake');
  assert.equal(nextStep(blurred, 1, 'camera'), 'retake');
  assert.equal(nextStep(blurred, 2, 'camera'), 'manual-entry');
  assert.equal(nextStep(blurred, 0, 'file'), 'manual-entry');
});

test('crop outline: a crop through a number makes it unread; a crop clear of text changes nothing', () => {
  const p = pageOf([line(1, 'Fee 500', [0.2, 0.2, 0.4, 0.05], [word('Fee', [0.2, 0.2, 0.12, 0.05]), word('500', [0.45, 0.2, 0.15, 0.05])])]);
  const clear = markMissing(p, measures(), { turn: 0, corners: [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]] });
  assert.equal(clear.lines[0]!.state, 'read');
  assert.deepEqual(clear.lines[0]!.doubts, []);
  assert.deepEqual(clear.gaps, []);

  // Right crop edge at x = 0.5 cuts straight through "500" (0.45..0.60).
  const cropped = markMissing(p, measures(), { turn: 0, corners: [[0.1, 0.1], [0.5, 0.1], [0.5, 0.9], [0.1, 0.9]] });
  assert.equal(cropped.lines[0]!.state, 'unread');
  assert.equal(cropped.lines[0]!.text, null);
  assert.ok(cropped.lines[0]!.doubts.some((d) => d.kind === 'cut-off'));
  assert.ok(cropped.gaps.some((g) => g.why === 'edge'));
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { layout, type Gap, type PageBox, type RawWord, type ReadLine, type ReadPage } from '../src/index.ts';

function wordsOf(text: string, box: PageBox): RawWord[] {
  const parts = text.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return [];
  const step = box[2] / parts.length;
  return parts.map((t, i) => ({ text: t, box: [box[0] + i * step, box[1], step, box[3]], confidence: 0.95 }));
}

function line(
  pageId: string,
  number: number,
  text: string | null,
  box: PageBox,
  opts: { state?: ReadLine['state']; words?: RawWord[] } = {},
): ReadLine {
  const state = opts.state ?? (text === null ? 'unread' : 'read');
  return {
    id: `${pageId}/1/${number}`,
    number,
    box,
    words: opts.words ?? (text !== null ? wordsOf(text, box) : []),
    source: 'page',
    state,
    text,
    doubts: [],
    readings: text !== null ? [{ from: 'latin', text }] : [],
  };
}

const page = (pageId: string, lines: ReadLine[], gaps: Gap[] = []): ReadPage => ({
  pageId,
  reading: 1,
  lines,
  gaps,
  hidden: 'none',
});

test('two columns are read column by column, not across', () => {
  const p = page('p1', [
    // Intentionally shuffled input order.
    line('p1', 4, 'Right column line two', [0.55, 0.24, 0.35, 0.03]),
    line('p1', 1, 'Left column line one', [0.08, 0.20, 0.35, 0.03]),
    line('p1', 5, 'Right column line three.', [0.55, 0.28, 0.35, 0.03]),
    line('p1', 2, 'Left column line two', [0.08, 0.24, 0.35, 0.03]),
    line('p1', 3, 'Left column line three.', [0.08, 0.28, 0.35, 0.03]),
    line('p1', 6, 'Right column line one', [0.55, 0.20, 0.35, 0.03]),
  ]);
  const blocks = layout([p]);
  const text = blocks.map((b) => b.text).join(' | ');
  assert.ok(text.indexOf('Left column line one') < text.indexOf('Left column line two'));
  assert.ok(text.indexOf('Left column line two') < text.indexOf('Left column line three.'));
  assert.ok(text.indexOf('Left column line three.') < text.indexOf('Right column line one'));
  assert.ok(text.indexOf('Right column line one') < text.indexOf('Right column line two'));
  assert.ok(text.indexOf('Right column line two') < text.indexOf('Right column line three.'));
});

test('a paragraph over a page break is one block with stable id', () => {
  const p1 = page('p1', [line('p1', 1, 'Students must submit the completed form', [0.1, 0.85, 0.8, 0.03])]);
  const p2 = page('p2', [line('p2', 1, 'before the deadline announced below.', [0.1, 0.10, 0.8, 0.03])]);
  const blocks = layout([p1, p2]);
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0]!.id, 'p1/1/1#paragraph');
  assert.deepEqual(blocks[0]!.lines, ['p1/1/1', 'p2/1/1']);
  assert.equal(blocks[0]!.text, 'Students must submit the completed form before the deadline announced below.');
});

test('a table gives each cell its header, including rows split from word boxes', () => {
  const p = page('p1', [
    line('p1', 1, 'Item Fee', [0.1, 0.20, 0.6, 0.03], {
      words: [{ text: 'Item', box: [0.1, 0.20, 0.12, 0.03], confidence: 0.95 }, { text: 'Fee', box: [0.55, 0.20, 0.1, 0.03], confidence: 0.95 }],
    }),
    line('p1', 2, 'Tuition 500', [0.1, 0.25, 0.6, 0.03], {
      words: [{ text: 'Tuition', box: [0.1, 0.25, 0.15, 0.03], confidence: 0.95 }, { text: '500', box: [0.55, 0.25, 0.1, 0.03], confidence: 0.95 }],
    }),
    line('p1', 3, 'Library 200', [0.1, 0.30, 0.6, 0.03], {
      words: [{ text: 'Library', box: [0.1, 0.30, 0.15, 0.03], confidence: 0.95 }, { text: '200', box: [0.55, 0.30, 0.1, 0.03], confidence: 0.95 }],
    }),
  ]);
  const blocks = layout([p]);
  assert.equal(blocks.length, 1);
  const tbl = blocks[0]!.table!;
  assert.equal(blocks[0]!.kind, 'table');
  assert.equal(tbl.state, 'read');
  assert.deepEqual(tbl.header, ['Item', 'Fee']);
  assert.equal(tbl.cells.find((c) => c.row === 1 && c.column === 0)?.text, 'Tuition');
  assert.equal(tbl.cells.find((c) => c.row === 1 && c.column === 1)?.text, '500');
  assert.equal(tbl.cells.find((c) => c.row === 2 && c.column === 1)?.text, '200');
});

test('a shifted table row gives misaligned and offers no cell values', () => {
  const p = page('p1', [
    line('p1', 1, 'Item', [0.1, 0.20, 0.15, 0.03]),
    line('p1', 2, 'Jan', [0.4, 0.20, 0.15, 0.03]),
    line('p1', 3, 'Feb', [0.7, 0.20, 0.15, 0.03]),
    line('p1', 4, 'Rent', [0.1, 0.25, 0.15, 0.03]),
    line('p1', 5, '100', [0.4, 0.25, 0.15, 0.03]),
    line('p1', 6, '120', [0.7, 0.25, 0.15, 0.03]),
    // Shifted cell straddling columns 0 and 1.
    line('p1', 7, 'Water', [0.22, 0.30, 0.30, 0.03]),
    line('p1', 8, '60', [0.7, 0.30, 0.15, 0.03]),
  ]);
  const tbl = layout([p])[0]!.table!;
  assert.equal(tbl.state, 'misaligned');
  assert.equal(tbl.header, null);
  assert.ok(tbl.cells.every((c) => c.text === null));
});

test('a footnote mark finds its note, also on the next page', () => {
  const p1 = page('p1', [
    line('p1', 1, 'Late fees apply after the deadline*.', [0.1, 0.2, 0.8, 0.03]),
    line('p1', 2, 'See the annex for exemptions[1].', [0.1, 0.25, 0.8, 0.03]),
  ]);
  const p2 = page('p2', [
    line('p2', 1, '* Waived for first-year applicants.', [0.1, 0.8, 0.8, 0.03]),
    line('p2', 2, '1. Applies to evening batches only.', [0.1, 0.85, 0.8, 0.03]),
  ]);
  const blocks = layout([p1, p2]);
  const notes = blocks.filter((b) => b.kind === 'footnote');
  assert.deepEqual(notes.map((n) => n.mark), ['*', '1']);
});

test('a header repeated on three pages is furniture, but a line repeated once is not', () => {
  const three = [
    page('p1', [line('p1', 1, 'University Circular', [0.1, 0.05, 0.5, 0.03]), line('p1', 2, 'Body line one.', [0.1, 0.2, 0.5, 0.03])]),
    page('p2', [line('p2', 1, 'University Circular', [0.1, 0.05, 0.5, 0.03]), line('p2', 2, 'Body line two.', [0.1, 0.2, 0.5, 0.03])]),
    page('p3', [line('p3', 1, 'University Circular', [0.1, 0.05, 0.5, 0.03]), line('p3', 2, 'Body line three.', [0.1, 0.2, 0.5, 0.03])]),
  ];
  assert.equal(layout(three).filter((b) => b.kind === 'page-furniture').length, 3);

  const two = [
    page('p1', [line('p1', 1, 'Repeated once', [0.1, 0.05, 0.5, 0.03]), line('p1', 2, 'Body one.', [0.1, 0.2, 0.5, 0.03])]),
    page('p2', [line('p2', 1, 'Repeated once', [0.1, 0.05, 0.5, 0.03]), line('p2', 2, 'Body two.', [0.1, 0.2, 0.5, 0.03])]),
  ];
  assert.equal(layout(two).filter((b) => b.kind === 'page-furniture').length, 0);
});

test('an unread line, an uncertain line, and a Gap inside a paragraph stay visible', () => {
  const pUnread = page('p1', [
    line('p1', 1, 'The fee is', [0.1, 0.10, 0.5, 0.03]),
    line('p1', 2, null, [0.1, 0.14, 0.5, 0.03], { state: 'unread' }),
    line('p1', 3, 'payable by Monday.', [0.1, 0.18, 0.5, 0.03]),
  ]);
  const bUnread = layout([pUnread]);
  assert.equal(bUnread.length, 1);
  assert.ok(bUnread[0]!.text.includes('▨'));

  const pGap = page(
    'p2',
    [
      line('p2', 1, 'The fee is', [0.1, 0.10, 0.5, 0.03]),
      line('p2', 2, 'payable by Monday.', [0.1, 0.18, 0.5, 0.03]),
    ],
    [{ box: [0.1, 0.13, 0.5, 0.05], why: 'covered' }],
  );
  const bGap = layout([pGap]);
  assert.equal(bGap.length, 1);
  assert.ok(bGap[0]!.text.includes('▨'));

  const pUnc = page('p3', [line('p3', 1, 'Fee maybe 500.', [0.1, 0.10, 0.5, 0.03], { state: 'uncertain' })]);
  assert.equal(layout([pUnc])[0]!.text, 'Fee maybe 500.');
});

test('output order does not depend on input order of page.lines', () => {
  const a = line('p1', 1, 'First line', [0.1, 0.10, 0.5, 0.03]);
  const b = line('p1', 2, 'second line.', [0.1, 0.14, 0.5, 0.03]);
  assert.deepEqual(layout([page('p1', [a, b])]), layout([page('p1', [b, a])]));
});

test('a large vertical gap inside one column starts a new block even without closing punctuation', () => {
  const p = page('p1', [
    line('p1', 1, 'First part without a stop', [0.1, 0.20, 0.6, 0.03]),
    line('p1', 2, 'Second part far below', [0.1, 0.35, 0.6, 0.03]),
  ]);
  const blocks = layout([p]);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0]!.text, 'First part without a stop');
  assert.equal(blocks[1]!.text, 'Second part far below');
});

test('page-furniture only matches short lines in top or bottom 12%', () => {
  const longHeader = 'This repeated header line has well over twelve words in the notice today';
  const pages = [0, 1, 2].map((i) =>
    page(`p${i}`, [
      line(`p${i}`, 1, longHeader, [0.1, 0.05, 0.8, 0.03]),
      line(`p${i}`, 2, 'Repeated body line.', [0.1, 0.45, 0.5, 0.03]),
    ]),
  );
  assert.equal(layout(pages).filter((b) => b.kind === 'page-furniture').length, 0);
});

test('a long first row is not taken for a header', () => {
  const mk = (n: number, a: string, b: string, y: number) => line('p1', n, `${a} ${b}`, [0.1, y, 0.6, 0.03], {
    words: [{ text: a, box: [0.1, y, 0.2, 0.03], confidence: 0.95 }, { text: b, box: [0.6, y, 0.1, 0.03], confidence: 0.95 }],
  });
  const p = page('p1', [
    mk(1, 'Kindly_read_all_of_this_before_you_pay', 'now', 0.2),
    mk(2, 'Tuition', '500', 0.25),
    mk(3, 'Library', '200', 0.3),
  ]);
  const long = { ...p.lines[0]!, words: [{ text: 'Kindly read all of this before you pay', box: [0.1, 0.2, 0.3, 0.03] as const, confidence: 0.95 }, p.lines[0]!.words[1]!] };
  const tbl = layout([page('p1', [long, p.lines[1]!, p.lines[2]!])])[0]!.table;
  assert.ok(tbl === null || tbl.header === null);
});

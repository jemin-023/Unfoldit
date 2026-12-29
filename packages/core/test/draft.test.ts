import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_DRAFT, readDraft, type Draft } from '../src/index.ts';

const read = (text: string): Draft => { const d = readDraft(text, 'r1'); assert.equal(d.kind, 'read'); return d as Draft; };
const list = (text: string) => read(text).uses.map((u) => [u.expectedText, u.value, u.operation]);
const sentences = (text: string) => { const d = read(text); return d.statements.map((s) => text.slice(s.start, s.end)); };

test('the same number is read however it is written', () => {
  for (const t of ['62%', '62.0 per cent', 'sixty-two percent', '६२%', 'Sixty two per cent', '62 percent', '६२ प्रतिशत']) assert.equal(read(`Supervisors gave ${t} here.`).uses[0]?.value, '62', t);
  assert.deepEqual(list('They paid ₹1,250 and £142 for 31 minutes.').map((x) => x[1]), ['1250', '142', '31']);
});
test('positions point at the original text', () => {
  const text = '  “One” – supervisors gave ६२% and the rest 51.5 per cent.';
  for (const u of read(text).uses) assert.equal(text.slice(u.start, u.end), u.expectedText);
  assert.deepEqual(read(text).uses.map((u) => u.expectedText), ['६२%', '51.5 per cent']);
});
test('two numbers in one sentence are two uses of one statement', () => {
  const d = read('ONS reported 62% for supervisors and 62% overall [1].');
  assert.equal(d.uses.length, 2);
  assert.equal(new Set(d.uses.map((u) => u.statementId)).size, 1);
  assert.equal(new Set(d.uses.map((u) => u.id)).size, 2);
});
test('dates, labels, ages, times and citation marks are not uses', () => {
  assert.deepEqual(list('On 12 February 2024, Figure 6 and Table 2 [1] covered people aged 15 and over, 16 to 24 year olds, at 15:30 in Q3 of Phase 1.'), []);
  assert.deepEqual(list('1. First point\n2. Second point'), []);
  assert.deepEqual(list('Two surveys asked three questions.'), []);
});
test('the author\'s own limit is a comparison with a threshold', () => {
  const d = read('Supervisors gave 62%. That is below our 64% cutoff.');
  const c = d.uses[1]!;
  assert.deepEqual([c.operation, c.threshold, c.value, c.expectedText, c.comparator?.side, c.upstream], ['compares', '64', null, 'below our 64% cutoff', 'below', ['u1']]);
  assert.equal(read('It beats the target of 40%.').uses[0]?.threshold, '40');
});
test('a majority is a use without a number', () => {
  const d = read('Supervisors gave 62%. That is a majority.');
  assert.deepEqual([d.uses[1]!.operation, d.uses[1]!.value, d.uses[1]!.upstream], ['majority', null, ['u1']]);
  assert.equal(read('Fewer than half of renters agreed.').uses[0]?.comparator?.side, 'below');
  assert.deepEqual(list('It is the most important result.'), []);
  assert.deepEqual(list('Most rural residents agreed.').length, 1);
});
test('a quotation keeps its words and is marked as a quotation', () => {
  const text = 'The October release said “supervisors stated that 62% of time was \'very important\'” [1].';
  assert.deepEqual(list(text), [['62%', '62', 'quotes-edition']]);
  assert.deepEqual(list('Time was “very important” for 62% of it.'), [['62%', '62', 'states']]);
});
test('a number on its own is a fragment, and "currently" is noticed', () => {
  assert.deepEqual(list('First line here.\n\n62%\n\nNext line here.'), [['62%', '62', 'fragment']]);
  assert.deepEqual(list('Currently, 62% of people are online.'), [['62%', '62', 'says-current']]);
});
test('references are matched to their lines and are not read as text', () => {
  const d = read('A gave 62% [1]. B gave 54% [2].\n\nReferences\n[1] ONS, Time use, 2024, 40% response.\n[2] Fenwick, 2024.');
  assert.deepEqual(d.references.map((r) => [r.marker, r.text]), [['1', 'ONS, Time use, 2024, 40% response.'], ['2', 'Fenwick, 2024.']]);
  assert.equal(d.uses.length, 2);
  assert.equal(read('Notes\n[1] ONS, 2024.\n\nThen supervisors gave 62%.').uses.length, 1, 'writing after a list of references is still read');
});
test('sentences end where they should', () => {
  assert.deepEqual(sentences('Dr. Rao gave 3.5 points. It was 62%.[1] Then it ended.'), ['Dr. Rao gave 3.5 points.', 'It was 62%.[1]', 'Then it ended.']);
  assert.deepEqual(sentences('A line that\nwraps on. Next!'), ['A line that\nwraps on.', 'Next!']);
  assert.deepEqual(sentences('यह ६२% है। दूसरा वाक्य।'), ['यह ६२% है।', 'दूसरा वाक्य।']);
});
test('wording that changes a number is noticed', () => {
  const doubts = (t: string) => read(t).notes.map((n) => n.doubts.length > 0);
  assert.deepEqual(doubts('It was nearly 62% for renters.'), [true]);
  assert.deepEqual(doubts('It rose by 4 points to 62% for renters.'), [true, false]);
  assert.deepEqual(doubts('It was between 55% and 62%.').length, 2);
  assert.deepEqual(doubts('It went from 58% to 62%.'), [false, false]);
});
test('empty, long and binary input each have their own result', () => {
  assert.deepEqual([read('').uses, read('').statements], [[], []]);
  assert.equal(read('x'.repeat(MAX_DRAFT)).uses.length, 0);
  assert.deepEqual(readDraft('x'.repeat(MAX_DRAFT + 1), 'r'), { kind: 'refused', reason: 'too-long' });
  assert.deepEqual(readDraft('PK\u0003\u0004', 'r'), { kind: 'refused', reason: 'unsupported-input' });
  assert.deepEqual(readDraft(null, 'r'), { kind: 'refused', reason: 'unsupported-input' });
});

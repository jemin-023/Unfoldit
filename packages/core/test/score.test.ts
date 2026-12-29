import assert from 'node:assert/strict';
import { test } from 'node:test';
import { numbersInMark, report, scoreDraft, type Label, type Link, type Mark } from '../src/index.ts';
import { developmentDrafts } from '../../fixtures/src/index.ts';
import { claimIs, earlier, link, read } from './sources.ts';

const text = 'ONS reported 62% for supervisors and 62% overall. That is a majority.';
const mark = (words: string, label: Label, claim?: string, from = 0): Mark => { const start = text.indexOf(words, from); return { start, end: start + words.length, text: words, label, supportSets: claim ? [[claimIs(claim)]] : [] }; };
const marks = [mark('62%', 'clear', 'ons:supervisors'), mark('62% overall', 'clear', 'ons:overall', 20), mark('a majority', 'unclear')];
const auto = (useId: string, claim: string): Link => ({ useId, supportSets: [[{ claimId: claimIs(claim), evidenceVersionId: 'e', reference: null }]], status: 'automatic', pass: 1, reasons: ['r'], candidates: [] });
const unsure = (useId: string, status: Link['status'] = 'not-sure'): Link => ({ useId, supportSets: [], status, pass: 3, reasons: ['r'], candidates: [] });
const verdicts = (links: Link[], m = marks) => { const s = scoreDraft(read(text), links, m); return [...s.marked.map((x) => x.verdict), ...s.extra.map((e) => e.reason)]; };

test('right links score as right', () => assert.deepEqual(verdicts([auto('u1', 'ons:supervisors'), auto('u2', 'ons:overall'), unsure('u3')]), ['correct', 'correct', 'not-sure']));
test('two swapped claims from one source are two wrong links', () => assert.deepEqual(verdicts([auto('u1', 'ons:overall'), auto('u2', 'ons:supervisors'), unsure('u3')]), ['wrong', 'wrong', 'not-sure']));
test('a use the linker left out is missing, not forgotten', () => {
  assert.deepEqual(verdicts([auto('u1', 'ons:supervisors'), unsure('u3')]), ['correct', 'missing', 'not-sure']);
  const refused = scoreDraft({ kind: 'refused', reason: 'too-long' }, [], marks);
  assert.deepEqual([refused.refused, refused.marked.map((m) => m.verdict)], ['too-long', ['missing', 'missing', 'missing']]);
});
test('an automatic link on text nobody marked is wrong', () => assert.deepEqual(verdicts([auto('u1', 'ons:supervisors'), auto('u2', 'ons:overall'), unsure('u3')], [marks[0]!, marks[2]!]), ['correct', 'not-sure', 'unmarked']));
test('a duplicate is wrong', () => {
  assert.deepEqual(verdicts([auto('u1', 'ons:supervisors'), auto('u1', 'ons:supervisors'), auto('u2', 'ons:overall'), unsure('u3')]), ['correct', 'correct', 'not-sure', 'duplicate']);
});
test('an automatic link on an unclear or "no link" use is wrong', () => assert.deepEqual(verdicts([auto('u1', 'ons:supervisors'), auto('u2', 'ons:overall'), auto('u3', 'ons:overall')], [marks[0]!, { ...marks[1]!, label: 'no-link', supportSets: [] }, marks[2]!]), ['correct', 'wrong', 'wrong']));
test('one extra support that was not accepted makes the link wrong', () => {
  const two = { ...auto('u1', 'ons:supervisors'), supportSets: [...auto('u1', 'ons:supervisors').supportSets, ...auto('u1', 'ons:overall').supportSets] };
  assert.equal(verdicts([two])[0], 'wrong');
  assert.equal(verdicts([two], [{ ...marks[0]!, supportSets: [[claimIs('ons:supervisors')], [claimIs('ons:overall')]] }])[0], 'correct');
  assert.equal(verdicts([auto('u1', 'ons:supervisors')], [{ ...marks[0]!, supportSets: [[claimIs('ons:supervisors'), claimIs('ons:overall')]] }])[0], 'wrong', 'both sources were needed together');
});
test('a mark is matched by its number and place, or by half its words', () => {
  assert.equal(verdicts([auto('u1', 'ons:supervisors')], [{ ...marks[0]!, start: marks[0]!.start - 9, text: 'reported 62%' }])[0], 'correct');
  const s = 'It gave 62% for supervisors, and it is a clear majority.', d = read(s), at = (w: string, label: Label): Mark => ({ start: s.indexOf(w), end: s.indexOf(w) + w.length, text: w, label, supportSets: [] });
  const l = d.uses.map((u) => unsure(u.id));
  assert.equal(scoreDraft(d, l, [at('is a clear majority', 'unclear')]).marked[0]!.verdict, 'not-sure');
  assert.equal(scoreDraft(d, l, [at('it is', 'unclear')]).marked[0]!.verdict, 'missing');
  assert.throws(() => scoreDraft(d, l, [{ ...at('62%', 'clear'), text: '62% and 51%' }]), RangeError);
});
test('numbers in a mark', () => {
  assert.deepEqual(numbersInMark('₹1,250.50 a month'), [{ at: 1, value: '1250.5' }]);
  assert.deepEqual(numbersInMark('६२%'), [{ at: 0, value: '62' }]);
  assert.equal(numbersInMark('sixty-two percent').length, 1);
  assert.equal(numbersInMark('one in five').length, 1);
  assert.equal(numbersInMark('62% and 51%').length, 2);
  assert.equal(numbersInMark('most of them').length, 0);
});
test('the bar uses the real count and never rounds up', () => {
  const rows = (label: Label, verdict: 'correct' | 'not-sure' | 'no-link' | 'missing', n: number) => Array.from({ length: n }, () => ({ mark: { ...marks[0]!, label }, useId: null, verdict, said: [] }));
  const eight = (list: ReturnType<typeof rows>) => Array.from({ length: 8 }, (_, i) => ({ marked: i === 0 ? list : [], extra: [], refused: null }));
  const run = (right: number, wrongNo: number, clear: number, group = 0, other = 0) => report(eight([...rows('clear', 'correct', right), ...rows('clear', 'no-link', wrongNo), ...rows('clear', 'missing', clear - right - wrongNo), ...rows('no-link', 'no-link', 12), ...rows('group-missing', 'missing', group), ...rows('group-missing', 'not-sure', 4 - group), ...rows('unclear', 'no-link', other), ...rows('unclear', 'not-sure', 4 - other)]));
  assert.equal(run(14, 2, 20).passed, true);
  assert.equal(run(13, 2, 20).passed, false);
  assert.equal(run(14, 3, 20).passed, false);
  assert.equal(run(16, 0, 23).passed, false, '69.56% is not 70%');
  assert.equal(run(20, 0, 20, 1).passed, false, 'a dismissed missing group fails');
  assert.equal(run(20, 0, 20, 0, 1).passed, true);
  assert.equal(run(20, 0, 20, 0, 2).passed, false);
  assert.equal(report(eight(rows('clear', 'correct', 20))).enough, false);
});
test('the scorer runs on every development draft', () => {
  for (const d of developmentDrafts()) { const r = link(d.text, d.asOf ? { evidence: earlier } : {}); assert.equal(scoreDraft(r.draft, r.links, d.marks).marked.length, d.marks.length); }
});

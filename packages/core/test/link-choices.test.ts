import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentChoice, linkDraft, linkWithChoices, readDraft, type Draft, type Link, type LinkChoice } from '../src/index.ts';
import { claims, evidence } from './sources.ts';

const SUP = 'ons-tus-2024/staff-management/supervisors', ALL = 'ons-tus-2024/staff-management/overall';
const version = (claimId: string) => evidence.filter((e) => e.claimId === claimId).at(-1)!.id;
const yes = (claimId: string): LinkChoice => ({ choice: 'confirm', claimId, evidenceVersionId: version(claimId) });
const no = (claimId: string): LinkChoice => ({ choice: 'reject', claimId, evidenceVersionId: version(claimId) });
const reset: LinkChoice = { choice: 'reset' };
const read = (text: string) => { const d = readDraft(text, 'r'); assert.equal(d.kind, 'read'); return d as Draft; };
const links = (d: Draft, choices: Record<string, LinkChoice[]> = {}) => linkWithChoices(d, claims, evidence, new Map(Object.entries(choices)));
const claimOf = (l: Link) => l.supportSets[0]?.[0]?.claimId ?? null;

const lone = read('62%'), u = lone.uses[0]!.id;
const auto = read('The Office for National Statistics found that supervisors rated 65% of staff management time as very important in February 2024.');

test('without decisions it is exactly the frozen linker', () => {
  for (const d of [lone, auto]) assert.deepEqual(links(d), linkDraft(d, claims, evidence, []));
});
test('Yes A, Yes B, No B, Reset', () => {
  assert.equal(claimOf(links(lone, { [u]: [yes(SUP)] })[0]!), SUP);
  const b = links(lone, { [u]: [yes(SUP), yes(ALL)] })[0]!;
  assert.deepEqual([b.status, b.supportSets.length, claimOf(b)], ['confirmed', 1, ALL]);
  const none = links(lone, { [u]: [yes(SUP), yes(ALL), no(ALL)] })[0]!;
  assert.deepEqual([none.status, none.supportSets, none.candidates.includes(ALL)], ['not-sure', [], false]);
  assert.deepEqual(currentChoice([yes(SUP), yes(ALL), no(ALL)]), { confirmed: null, rejected: [{ claimId: ALL, evidenceVersionId: version(ALL) }], byHand: true });
  const clear = links(lone, { [u]: [yes(SUP), yes(ALL), no(ALL), reset] })[0]!;
  assert.deepEqual([clear.status, clear.candidates.includes(ALL)], ['not-sure', true]);
});
test('Yes then No on the same figure is No', () => assert.equal(links(lone, { [u]: [yes(ALL), no(ALL)] })[0]!.status, 'not-sure'));
test('an automatic match can be reset, and does not come back by itself', () => {
  const id = auto.uses[0]!.id;
  assert.equal(links(auto)[0]!.status, 'automatic');
  const l = links(auto, { [id]: [reset] })[0]!;
  assert.deepEqual([l.status, l.supportSets, l.candidates], ['not-sure', [], [SUP]]);
  assert.equal(links(auto, { [id]: [no(SUP)] })[0]!.status, 'rejected');
  assert.equal(links(auto, { [id]: [reset, yes(SUP)] })[0]!.status, 'confirmed');
  // The earlier yes is over, and the linker's own opinion does not bring A back either.
  assert.equal(links(auto, { [id]: [yes(SUP), yes(ALL), no(ALL)] })[0]!.status, 'not-sure');
});
test('repeated sentences are decided one by one', () => {
  const d = read('Staff rated 62% as very important.\n\nStaff rated 62% as very important.'), [a, b] = d.uses;
  assert.equal(d.uses.length, 2);
  const one = links(d, { [a!.id]: [yes(ALL)] });
  assert.deepEqual(one.map((l) => l.status === 'confirmed'), [true, false]);
  const other = links(d, { [a!.id]: [yes(ALL)], [b!.id]: [yes(SUP)] });
  assert.deepEqual(other.map(claimOf), [ALL, SUP]);
  const second = links(d, { [a!.id]: [yes(ALL)], [b!.id]: [no(ALL)] });
  assert.deepEqual([second[0]!.status, second[1]!.status === 'confirmed', second[1]!.candidates.includes(ALL)], ['confirmed', false, false]);
});
test('a comparison follows its own copy, and opens again when its figure is reset', () => {
  const text = 'Supervisors rated 65% of staff management time as very important, according to the Office for National Statistics. That is above our 60% cutoff.', d = read(text), [figure, limit] = d.uses;
  assert.deepEqual(links(d).map((l) => l.status), ['automatic', 'automatic']);
  assert.deepEqual(links(d, { [figure!.id]: [reset] }).map((l) => l.status), ['not-sure', 'not-sure']);
  assert.ok(limit!.upstream.includes(figure!.id));
  const twice = read(`${text}\n\n${text}`), first = twice.uses[0]!.id;
  const l = links(twice, { [first]: [no(SUP)] });
  assert.deepEqual(l.map((x) => x.status === 'automatic'), [false, false, true, true]);
});
test('a claim with the version of another claim is not a decision', () => {
  const wrong: LinkChoice = { choice: 'confirm', claimId: SUP, evidenceVersionId: version(ALL) };
  assert.deepEqual(links(lone, { [u]: [wrong] }), links(lone));
});

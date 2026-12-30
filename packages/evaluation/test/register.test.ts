import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { PROTOCOL, registerProblems, related, sheets, split, type Case, type Family, type Register } from '../src/index.ts';

const types = PROTOCOL.studies['whole-case'].size.types;
/** 120 families, made up. `issuer(i)` decides who is related. */
const families = (issuer: (i: number) => string): Family[] => Array.from({ length: 120 }, (_, i) => ({ id: `f${i}`, type: types[i % 4]!, issuer: issuer(i), template: `t${i}`, source: `s${i}` }));
test('relatives are found over several steps, whatever the spelling', () => {
  const x = [{ id: 1, issuer: 'DU', template: 'a', source: 'p' }, { id: 2, issuer: 'UGC', template: 'a', source: 'q' }, { id: 3, issuer: 'X', template: 'b', source: 'q ' }, { id: 4, issuer: ' du', template: 'c', source: 'r' }, { id: 5, issuer: 'Y', template: 'd', source: 'z' }];
  assert.deepEqual(related(x).map((g) => g.map((y) => y.id)), [[1, 2, 3, 4], [5]]);
});
test('the split keeps relatives together, 10 and 20 of each type, and is the same every time', () => {
  const all = families((i) => `issuer-${Math.floor(i / 4)}`), s = split(all)!; assert.deepEqual([s.development.length, s.unseen.length], [40, 80]);
  for (const t of types) assert.equal(all.filter((f) => f.type === t && s.unseen.includes(f.id)).length, 20);
  const of = (ids: string[]) => new Set(all.filter((f) => ids.includes(f.id)).map((f) => f.issuer)); for (const i of of(s.development)) assert.ok(!of(s.unseen).has(i)); assert.deepEqual(split([...all]), s);
});
test('where no honest split exists, it says so and does not bend the rule', () => {
  assert.equal(split(families(() => 'one issuer')), null); assert.equal(split(families((i) => (i < 60 ? 'a' : 'b'))), null); assert.equal(split(families((i) => `i${i}`).slice(1)), null);
});
const unseen = (id: string, issuer: string): Case => ({ id, study: 'whole-case', state: 'unseen', issuer, template: `t-${id}`, source: `s-${id}` }), reg = (cases: Case[], holdout: Register['holdout'] = null): Register => ({ schema: 1, cases, holdout });
test('a case that was debugged, and every relative of it, cannot be unseen', () => {
  assert.deepEqual(registerProblems(reg([unseen('a', 'x'), unseen('b', 'y')])), []);
  assert.deepEqual(registerProblems(reg([{ ...unseen('a', 'x'), debugged: 'a wrong link, 2 January' }])), ['a: was used to fix something, so it is development data']);
  assert.deepEqual(registerProblems(reg([{ ...unseen('a', 'x'), state: 'development' }, unseen('b', 'x'), unseen('c', 'y')])), ['b: is related to a development case']);
  assert.match(registerProblems(reg([{ id: 'a', study: null, state: 'unseen' }]))[0]!, /names its issuer/); assert.match(registerProblems(reg([unseen('a', 'x'), unseen('a', 'x')]))[0]!, /twice/);
  assert.equal(registerProblems(reg([], { on: '2027-01-01', keeper: ' ', files: ['not a digest'] })).length, 2);
});
test('the 24 cases of the archive are development data, and no holdout exists yet', () => {
  const r = JSON.parse(readFileSync(join(import.meta.dirname, '../register.json'), 'utf8')) as Register, archive = readFileSync(join(import.meta.dirname, '../../../reports/UnfoldIt_Global_Lab/Cases.jsonl'), 'utf8').trim().split('\n').map((l) => (JSON.parse(l) as { id: string }).id);
  assert.equal(archive.length, 24); assert.deepEqual(r.cases.filter((c) => archive.includes(c.id)).map((c) => [c.id, c.state]), archive.map((id) => [id, 'development'])); assert.deepEqual(registerProblems(r), []);
});
test('sheets: every tool stands in every place equally often, and the letter tells nothing', () => {
  const items = Array.from({ length: 80 }, (_, i) => ({ id: `f${i}`, type: types[i % 4]!, language: 'en' })), { runs, letters, grades } = sheets('whole-case', items) as Record<string, Record<string, unknown>[]>;
  assert.deepEqual([runs!.length, letters!.length, grades!.length], [240, 240, 240]);
  for (const t of ['unfoldit', 'spreadsheet', 'assistant']) { for (const o of [1, 2, 3]) { const n = runs!.filter((r) => r['tool'] === t && r['order'] === o).length; assert.ok(n === 26 || n === 27, `${t} ${o}: ${n}`); } for (const l of ['A', 'B', 'C']) { const n = letters!.filter((r) => r['tool'] === t && r['letter'] === l).length; assert.ok(n > 15 && n < 38, `${t} ${l}: ${n}`); } }
  assert.ok(grades!.every((g) => !('tool' in g)), 'a grade sheet does not name the tool'); assert.deepEqual(sheets('whole-case', items), { runs, letters, grades });
  assert.equal(sheets('linking', items.slice(0, 24))['runs']!.length, 432); assert.equal(sheets('broken-chains', items.slice(0, 24))['runs']!.length, 72); assert.throws(() => sheets('scope', [{ id: 'a' }, { id: 'a' }]));
});

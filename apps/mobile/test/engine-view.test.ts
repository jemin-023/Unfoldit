import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { RulePack } from '@unfoldit/core';
import { duView, loadSources, onsView, pasteView, type DuInput, type NoticeFile } from '../src/diagnostics/engine-view.ts';

const root = new URL('../../../packages/fixtures/', import.meta.url);
const json = (f: string) => JSON.parse(readFileSync(new URL(`records/${f}.json`, root), 'utf8'));
const notices = json('du-notices') as NoticeFile, rules = json('du-rules') as RulePack, sources = loadSources(json('ons-claims'), json('source-pool'));
const du = (more: Partial<DuInput>) => duView(notices, rules, { date: '2026-12-18', coverage: 'not-answered', department: '', moved: false, history: [], ...more });

test('the DU card shows what the phone check expects', () => {
  assert.equal(du({}).headline, '50% or 100%');
  assert.match(du({}).question!, /official list/);
  assert.equal(du({ department: 'History' }).headline, '50% or 100%');
  assert.match(du({ department: 'History' }).notes[0]!, /name alone/);
  assert.equal(du({ coverage: 'dont-know', history: [{ fact: 'officialCoverage', reply: 'dont-know' }] }).headline, '50% or 100%');
  assert.equal(du({ coverage: 'yes' }).headline, '100%');
  assert.equal(du({ coverage: 'no' }).headline, '50%');
  assert.deepEqual([du({ date: '2026-12-22' }).headline, du({ date: '2026-12-22' }).question], ['50%', null]);
  assert.deepEqual([du({ date: '2027-01-05' }).headline, du({ date: '2027-01-05' }).question], ['0%', null]);
  assert.equal(du({ date: '2027-01-05', moved: true }).headline, '0% or 50%');
  assert.ok(du({ date: '2027-01-05', moved: true }).question);
  assert.equal(du({ date: '2027-01-05' }).headline, '0%', 'turning it off gives the first answer again');
  assert.equal(du({}).notices.length, 3);
});
test('an impossible date shows a message and no result', () => {
  for (const date of ['', '2026-02-31', '18/12/2026']) { const v = du({ date }); assert.deepEqual([v.headline, v.question], [null, null]); assert.match(v.message, /not a real date/); }
});
test('the ONS card runs the whole path', () => {
  const demo = json('ons-demo').text as string;
  assert.equal(demo, readFileSync(new URL('drafts/development/correction.txt', root), 'utf8').replaceAll('\r\n', '\n'));
  const v = onsView(sources, demo);
  assert.equal(v.summary, '2 changes, 1 with new evidence, 2 kept, 1 question, 1 untouched');
  assert.deepEqual(v.effects.flatMap((r) => r.claim ?? []), ['“62%” becomes “65%”', '“below” becomes “above”']);
  assert.equal(v.links.filter((r) => r.state === 'Linked').length, 5);
  assert.ok([...v.links, ...v.effects].every((r) => r.reason.length > 10));
});
test('pasted text gives rows or a clear message', () => {
  assert.match(pasteView(sources, '  ').message!, /first/);
  assert.match(pasteView(sources, 'Nothing to count here.').message!, /No figure/);
  assert.match(pasteView(sources, 'x'.repeat(20_001)).message!, /too long/);
  assert.match(pasteView(sources, 'a\u0000b').message!, /plain text/);
  const v = pasteView(sources, '62% of supervisors called staff management very important, the Civic Work Panel says. 62% agreed.\n\nBread prices rose 9% in bakeries.');
  assert.deepEqual(v.rows.map((r) => r.state), ['Linked', 'Not sure', 'No link. Not in these sources']);
});
test('an unsure figure is offered, and yes, no and the next one all work', () => {
  const text = '62% of supervisors called staff management very important. That is below our 64% cutoff.';
  const first = pasteView(sources, text), offer = first.rows[0]!.suggestion!;
  assert.deepEqual([first.rows[0]!.state, first.rows[1]!.suggestion], ['Not sure', null]);
  assert.match(offer.words, /^62%: supervisors\. .*Civic Work Panel 2024$/);
  assert.deepEqual(pasteView(sources, text, [offer.yes]).rows.map((r) => r.state), ['Linked, confirmed by you', 'Linked'], 'the comparison follows the figure');
  const second = pasteView(sources, text, [offer.no]).rows[0]!.suggestion;
  assert.notEqual(second?.words, offer.words);
  let decisions = [offer.no], next = second;
  for (let i = 0; i < 10 && next; i++) { decisions = [...decisions, next.no]; next = pasteView(sources, text, decisions).rows[0]!.suggestion; }
  assert.equal(next, null, 'after every "No" it stops asking');
  assert.equal(pasteView(sources, text, decisions).rows[0]!.state, 'Not sure');
  assert.ok(pasteView(sources, 'Bread prices rose 9% in bakeries.').rows.every((r) => !r.suggestion), 'nothing is offered for "no link"');
});
test('pasted text is never logged or stored by this screen', () => {
  for (const f of ['engine.tsx', 'engine-view.ts']) assert.doesNotMatch(readFileSync(new URL(`../src/diagnostics/${f}`, import.meta.url), 'utf8'), /console\.|SecureStore|SQLite|fetch\(|writePlainFile/);
});

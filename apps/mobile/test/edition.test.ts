import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readRelease } from '@unfoldit/core';
import later from '@unfoldit/fixtures/records/later-year.json' with { type: 'json' };
import { newTextCase, textOf } from '../src/case/build.ts';
import { sayReason } from '../src/i18n/reasons.ts';
import { LATER, actions, draft, edition, publisher, worldOf } from './world.ts';

async function after(change: Parameters<typeof edition>[0], text = LATER) {
  const p = publisher('public-1', [edition(change)]), w = await worldOf(p);
  await w.vault.createCase(newTextCase('c', 'text', 'check', 'c', 'c', text)); await w.vault.watch('c', 'idas-2024', 'exact', { corrections: true, releases: true });
  assert.deepEqual(await w.updates.check(), { ok: true, added: 1 }); await w.updates.review(w.vault);
  return w.get('c');
}
test('a new edition flags only what says "currently", and changes no word', async () => {
  const c = await after(later.sameMethod);
  assert.deepEqual(actions(c), ['keep', 'flag-current']); assert.match(draft(c).effects[1]!.reason, /2026 is out: 65%/);
  assert.equal(textOf(c.documents), LATER); assert.equal(draft(c).attention, true); assert.deepEqual(c.reviews.map((r) => r.state).sort(), ['none', 'open']);
  // The figure of 2024 is still the right one for 2024.
  assert.ok(draft(c).effects.every((e) => e.to === null)); assert.equal(c.links.every((l) => l.supportSets.flat().every((s) => s.claimId.startsWith('idas-2024/'))), true);
});
test('another method, or one nobody checked, blocks a trend and says so beside the flag', async () => {
  const c = await after(later.changedMethod);
  assert.deepEqual(actions(c), ['keep', 'flag-current']); assert.match(draft(c).effects[1]!.reason, /65%\.\nDo not call this a rise or a fall\. The 2026 survey asked by phone/);
  assert.match(sayReason('hi', draft(c).effects[1]!.reason)!, /बढ़त.*asked by phone/); assert.doesNotMatch(sayReason('hi', draft(c).effects[1]!.reason)!, /Do not/);
  assert.match(draft(await after({ comparable: null })).effects[1]!.reason, /Do not call this a rise or a fall\. Nobody has checked/);
});
test('a text that speaks only about its own year gets no new version', async () => {
  const c = await after(later.sameMethod, LATER.replace(' Currently, 62% of people in India use the internet [1].', ''));
  assert.deepEqual([c.revision, c.events[0]!.outcome], [1, 'irrelevant']);
});
test('a new edition that is incomplete is refused', () => {
  const good = edition(), bad = (f: (c: Record<string, unknown>) => void) => { const r = JSON.parse(JSON.stringify(good)) as { change: Record<string, unknown> }; f(r.change); return readRelease(JSON.stringify(r)); };
  assert.ok(readRelease(JSON.stringify(good))); assert.ok(bad((c) => { c['comparable'] = null; }));
  for (const f of [(c) => { delete c['period']; }, (c) => { c['extra'] = 1; }, (c) => { c['claimId'] = 'homelink-2024/home-internet/rural'; }, (c) => { c['comparable'] = false; }, (c) => { c['value'] = '65%'; }, (c) => { c['period'] = { label: '2026', year: 2026, month: 13 }; }] as ((c: Record<string, unknown>) => void)[]) assert.equal(bad(f), null, String(f));
});

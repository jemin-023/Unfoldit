import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PUBLIC_BUNDLE } from '@unfoldit/core';
import { StoreError } from '@unfoldit/store';
import { acceptChange, declineChange, newTextCase } from '../src/case/build.ts';
import { IDAS, LATER, corrected, draft, publisher, worldOf } from './world.ts';

const own = (id: string, text = LATER) => newTextCase(id, 'text', 'check', id, id, text), day = (n: number) => `2026-05-${String(n).padStart(2, '0')}`;
async function ready(count: number, broken = {}) {
  const p = publisher('public-1', Array.from({ length: count }, (_, i) => corrected(IDAS, String(70 + i), day(i + 1)))), w = await worldOf(p, broken);
  await w.vault.createCase(own('a')); await w.vault.watch('a', 'idas-2024', 'exact');
  return { ...w, p, keys: async () => (await w.vault.alerts()).flatMap((g) => g.events.map((e) => e.key)) };
}
test('the update, its result and its alert are saved together or not at all', async () => {
  const broken: { failOn?: RegExp } = {}, w = await ready(1, broken); await w.updates.check();
  broken.failOn = /INSERT INTO alert/; await assert.rejects(w.updates.review(w.vault)); delete broken.failOn;
  assert.deepEqual([(await w.get('a')).revision, (await w.get('a')).events, await w.keys(), await w.vault.evaluated(PUBLIC_BUNDLE)], [1, [], [], null]);
  await w.updates.review(w.vault); assert.deepEqual([(await w.keys()).length, (await w.vault.evaluated(PUBLIC_BUNDLE))?.seq], [1, 1]);
});
test('cut off after four of ten: four are complete, and the next unlock does the other six once', async () => {
  const w = await ready(10), real = w.vault.applyEvent.bind(w.vault); let n = 0; await w.updates.check();
  w.vault.applyEvent = async (...a) => { if (n++ === 4) throw new StoreError('closed'); return real(...a); };
  await w.updates.review(w.vault); assert.deepEqual([(await w.get('a')).events.length, (await w.keys()).length, await w.vault.evaluated(PUBLIC_BUNDLE)], [4, 4, null]);
  w.vault.applyEvent = real; await w.updates.review(w.vault);
  const c = await w.get('a'), keys = await w.keys(); assert.deepEqual([c.events.length, c.revision, keys.length, new Set(keys).size, (await w.vault.evaluated(PUBLIC_BUNDLE))?.seq], [10, 11, 10, 10, 10]);
  await w.updates.check(); await w.updates.review(w.vault); assert.deepEqual([(await w.get('a')).revision, (await w.keys()).length], [11, 10], 'the same list again adds nothing');
});
test('a correction that is taken back: both in order, one row, and the last one counts', async () => {
  const w = await ready(1); await w.p.add(corrected(IDAS, '62', '2026-06-01')); await w.updates.check(); await w.updates.review(w.vault);
  const c = await w.get('a'), groups = await w.vault.alerts();
  assert.deepEqual([c.events.map((e) => e.outcome), (await w.vault.history('a')).length, groups.length], [['reviewed', 'reviewed'], 3, 1]);
  assert.ok(draft(c).effects.every((e) => e.action !== 'change'), 'the text already has the figure that counts now');
  await w.vault.seen('a'); assert.deepEqual(await w.vault.alerts(), []);
});
test('a figure the user accepted is asked about again when it is corrected again', async () => {
  const w = await ready(1); await w.updates.check(); await w.updates.review(w.vault);
  let c = await w.get('a'); const seen = draft(c).effects[0]!, made = acceptChange(c, seen); assert.ok(made.ok); await w.vault.saveText('a', c.revision, made.change); await w.vault.seen('a');
  await w.p.add(corrected(IDAS, '75', '2026-06-01')); await w.updates.check(); await w.updates.review(w.vault); c = await w.get('a');
  assert.deepEqual([draft(c).effects[0]!.from, draft(c).effects[0]!.to, (await w.vault.alerts()).length], ['70%', '75%', 1]); assert.ok(c.reviews.some((r) => r.eventId.endsWith('2026-06-01') && r.state === 'open' && r.passageId.includes(':states')));
});
test('only the paper that uses the source hears of it, and nobody outside can tell which phone has it', async () => {
  const a = await ready(1), b = await worldOf(publisher('public-1', [corrected(IDAS, '70', day(1))]));
  await b.vault.createCase(own('b', 'Hostel fees of ₹500 are due on 5 January 2027.')); await b.vault.watch('b', 'idas-2024', 'approximate'); await a.vault.createCase(own('quiet'));
  for (const w of [a, b]) { await w.updates.check(); await w.updates.review(w.vault); }
  assert.deepEqual([(await a.vault.alerts()).map((g) => g.caseId), await b.vault.alerts()], [['a'], []]);
  assert.equal((await a.get('quiet')).events[0]!.outcome, 'reviewed', 'without a watch it is taken in, only not announced');
  assert.ok(a.asked.length); assert.deepEqual(a.asked, b.asked);
});
test('a change the user declined is not asked again', async () => {
  const w = await ready(1); await w.updates.check(); await w.updates.review(w.vault); await w.vault.seen('a');
  for (;;) { const c = await w.get('a'), e = draft(c).effects.find((x) => x.offer && c.reviews.some((r) => r.state === 'open' && r.passageId === x.useId)), d = e && declineChange(c, e); if (!d) break; assert.ok((await w.vault.declineEdit('a', c.revision, d.edit, d.change)).ok); }
  const { revision } = await w.get('a'); await w.updates.check(); await w.updates.review(w.vault); assert.deepEqual([(await w.get('a')).revision, await w.vault.alerts()], [revision, []]);
});
test('a paused paper does not hold back the progress of the others', async () => {
  const w = await ready(2); await w.vault.pauseWatch('a', 'idas-2024'); await w.updates.check(); await w.updates.review(w.vault);
  assert.deepEqual([(await w.vault.evaluated(PUBLIC_BUNDLE))?.seq, (await w.get('a')).events.length], [2, 0]);
});

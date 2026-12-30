/** Updates that the publisher no longer offers: what is left is taken, the hole is noted, and nothing is made up about it. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Connection, PUBLIC_STEPS, gapsOf, migrate, received } from '@unfoldit/store';
import { nodeRaw } from '../../../packages/store/test/node-db.ts';
import { newTextCase, onsText } from '../src/case/build.ts';
import { SUP, corrected, publisher, worldOf } from './world.ts';

const day = (n: number) => `2026-12-${String(n).padStart(2, '0')}`, own = (id: string) => newTextCase(id, 'text', 'check', id, id, onsText);
async function setup(have = 2, all = 7) {
  const p = publisher('public-1'); for (let n = 1; n <= have; n++) await p.add(corrected(SUP, String(60 + n), day(n)));
  const w = await worldOf(p); await w.vault.createCase(own('a')); await w.vault.createCase(own('b')); await w.vault.watch('a', 'ons-tus-2024', 'exact');
  if (have) { assert.ok((await w.updates.check()).ok); await w.updates.review(w.vault); }
  for (let n = have + 1; n <= all; n++) await p.add(corrected(SUP, String(60 + n), day(n)));
  w.clock.set('2026-12-30T11:00:00Z');
  return { p, w, seqs: async () => (await received(w.pub, 'public-1')).map((e) => e.seq) };
}
test('it takes what is left, notes the hole, and says so on every watch from before', async () => {
  const { p, w, seqs } = await setup(); p.offer.first = 6;
  assert.deepEqual(await w.updates.check(), { ok: true, added: 2 }); assert.deepEqual(await seqs(), [1, 2, 6, 7]);
  assert.deepEqual((await gapsOf(w.pub, 'public-1')).map((g) => [g.from, g.to]), [[3, 5]]); assert.equal((await w.updates.state()).seq, 7);
  await w.updates.review(w.vault); assert.equal((await w.get('a')).events.length, 4);
  const missed = () => w.updates.missed(w.vault), one = { caseId: 'a', source: 'ons-tus-2024', from: 3, to: 5 };
  assert.deepEqual(await missed(), [one]); await w.updates.check(); assert.deepEqual(await missed(), [one], 'it does not go away by itself');
  w.clock.set('2026-12-30T12:00:00Z'); await w.vault.watch('b', 'ons-tus-2024', 'exact'); assert.deepEqual(await missed(), [one], 'a watch from after the hole');
  await w.vault.readMissed('a', 'ons-tus-2024', 'public-1', 5); assert.deepEqual(await missed(), []);
  // The list goes on, and then there is a second hole.
  await p.add(corrected(SUP, '68', day(8))); assert.deepEqual(await w.updates.check(), { ok: true, added: 1 }); assert.deepEqual(await missed(), []);
  for (const n of [9, 10, 11]) await p.add(corrected(SUP, String(60 + n), day(n)));
  p.offer.first = 11; w.clock.set('2026-12-30T13:00:00Z'); assert.deepEqual(await w.updates.check(), { ok: true, added: 1 });
  assert.deepEqual((await missed()).map((m) => [m.caseId, m.from, m.to]), [['a', 9, 10], ['b', 9, 10]]);
  await w.vault.stopWatch('a', 'ons-tus-2024'); await w.vault.deleteCase('b'); assert.deepEqual(await missed(), []);
});
test('nothing is lost when the phone has what is gone, or when nothing at all is offered', async () => {
  const a = await setup(); a.p.offer.first = 3; assert.ok((await a.w.updates.check()).ok); assert.deepEqual([await a.seqs(), await gapsOf(a.w.pub, 'public-1')], [[1, 2, 3, 4, 5, 6, 7], []]);
  a.p.offer.first = 6; assert.deepEqual(await a.w.updates.check(), { ok: true, added: 0 });
  const b = await setup(); b.p.offer.first = 8; assert.deepEqual(await b.w.updates.check(), { ok: true, added: 0 }); assert.deepEqual([(await b.w.updates.state()).seq, (await gapsOf(b.w.pub, 'public-1')).map((g) => [g.from, g.to])], [7, [[3, 7]]]);
  const c = await setup(0); c.p.offer.first = 6; assert.deepEqual(await c.w.updates.check(), { ok: true, added: 2 }); assert.deepEqual(await c.seqs(), [6, 7]);
});
test('a list that does not fit is refused whole', async () => {
  for (const [first, over, problem] of [[3, { base: 'a'.repeat(64) }, 'chain'], [2, { base: 'a'.repeat(64) }, 'chain'], [6, { base: 'a'.repeat(64) }, 'chain'], [6, { chain: 'a'.repeat(64) }, 'chain'], [6, { first: 9 }, 'schema'], [6, { first: 5 }, 'unavailable']] as const) {
    const { p, w, seqs } = await setup(); p.offer.first = first; p.offer.over = over;
    assert.deepEqual(await w.updates.check(), { ok: false, problem }, JSON.stringify(over)); assert.deepEqual([await seqs(), await gapsOf(w.pub, 'public-1'), (await w.updates.state()).seq], [[1, 2], [], 2]);
  }
  const { p, w, seqs } = await setup(); p.offer.first = 5; const get = p.get;
  const hole = async (path: string) => { const t = await get(path); if (!/events\?/.test(path)) return t; const x = JSON.parse(t) as { events: { seq: number }[] }; return JSON.stringify({ ...x, events: x.events.filter((e) => e.seq !== 6) }); };
  assert.deepEqual(await w.updates.receive('public-1', hole), { ok: false, problem: 'gap' }); assert.deepEqual(await seqs(), [1, 2]);
});
test('a public database from before keeps its updates', async () => {
  const pub = new Connection(nodeRaw()); await migrate(pub, PUBLIC_STEPS.slice(0, 3));
  await pub.run("INSERT INTO feed_cursor (bundle, seq, checked_at) VALUES ('public-1', 1, 'x')"); await migrate(pub, PUBLIC_STEPS);
  assert.deepEqual([Object.values((await pub.all('PRAGMA user_version'))[0]!)[0], await gapsOf(pub, 'public-1'), (await pub.all<{ seq: number }>('SELECT seq FROM feed_cursor'))[0]!.seq], [4, [], 1]);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cursor, manifestOf, received, withdrawnKeys } from '@unfoldit/store';
import { packagedGet, type Get } from '../src/updates-core.ts';
import { DIRECTORY, signed, world } from './world.ts';

/** Nothing was kept, the last good check stays, and the failure is noted. */
async function refused(w: Awaited<ReturnType<typeof world>>, get: Get, problem: string, seq = 0) {
  const before = await cursor(w.pub, 'public-1');
  assert.deepEqual(await w.updates.receive('public-1', get), { ok: false, problem });
  const c = await cursor(w.pub, 'public-1');
  assert.deepEqual([c.seq, c.checkedAt, c.problem, (await received(w.pub, 'public-1')).length], [seq, before.checkedAt, problem, seq], problem);
}
test('SYS03: what is unsigned, changed, taken back or incomplete is refused whole', async () => {
  const w = await world(), change = (f: (body: { text: string; signature: string; key: string }) => object): Get => async (p) => { const t = await signed(packagedGet)(p); return p.endsWith('/manifest') ? JSON.stringify(f(JSON.parse(t))) : t; };
  await refused(w, async (p) => packagedGet(p), 'unavailable'); // the right files from the network, but no signed list
  await refused(w, change((b) => ({ ...b, signature: 'x' })), 'signature'); await refused(w, change((b) => ({ ...b, text: b.text.replace('"seq":1', '"seq":2') })), 'signature'); await refused(w, signed(packagedGet, { key: 'k7' }), 'signature');
  await refused(w, signed(packagedGet, { over: { chain: 'a'.repeat(64) } }), 'chain'); await refused(w, signed(packagedGet, { over: { seq: 2 } }), 'gap'); await refused(w, signed(packagedGet, { over: { directory: 'b'.repeat(64) } }), 'digest');
  await refused(w, signed(packagedGet, { over: { expires: '2026-12-30T09:30:00Z' } }), 'expired'); await refused(w, signed(packagedGet, { directory: { ...DIRECTORY, extra: 1 } }), 'schema');
  assert.equal((await w.updates.check()).ok, true);
  await refused(w, signed(packagedGet, { over: { seq: 0 } }), 'rollback', 1); await refused(w, signed(packagedGet, { over: { made: '2026-12-29T09:00:00Z' } }), 'rollback', 1);
});
test('a withdrawn key never counts again', async () => {
  const w = await world();
  assert.equal((await w.updates.receive('public-1', signed(packagedGet, { key: 'k2', over: { revokedKeys: ['k1'] } }))).ok, true);
  assert.deepEqual(await withdrawnKeys(w.pub), ['k1']);
  await refused(w, signed(packagedGet), 'signature', 1);
});
test('a line that breaks before the release keeps nothing; the next try gets it all', async () => {
  const w = await world();
  await refused(w, async (p) => { if (p.includes('/releases/')) throw new Error('gone'); return signed(packagedGet)(p); }, 'unavailable');
  assert.equal(await manifestOf(w.pub, 'public-1'), null);
  assert.deepEqual(await w.updates.check(), { ok: true, added: 1 }); assert.equal((await w.updates.listing())!.directory.sources.length, 3);
});
test('the demo inside the app needs no network and no signature', async () => {
  const w = await world(async () => { throw new Error('airplane mode'); });
  assert.deepEqual(await w.updates.receive('demo-1', packagedGet), { ok: true, added: 3 }); assert.deepEqual(w.asked, []);
  // Later the cable is back: the list goes on from what is there.
  assert.deepEqual(await w.updates.receive('demo-1', signed(packagedGet)), { ok: true, added: 0 });
});

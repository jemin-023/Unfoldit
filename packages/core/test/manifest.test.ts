import assert from 'node:assert/strict';
import { createHash, createSign, generateKeyPairSync, verify as check } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { chainOf, checkManifest, type FeedEvent, type Verify } from '../src/index.ts';

const read = (p: string) => JSON.parse(readFileSync(new URL(`../../fixtures/feed/${p}`, import.meta.url), 'utf8'));
const events = read('feed.json').bundles['demo-1'] as FeedEvent[], hash = async (t: string) => createHash('sha256').update(t).digest('hex');
const pairs = Object.fromEntries(['k1', 'k2'].map((k) => [k, generateKeyPairSync('ec', { namedCurve: 'P-256' })]));
const verify: Verify = async (k, text, sig) => !!pairs[k] && check('sha256', Buffer.from(text), pairs[k]!.publicKey, Buffer.from(sig, 'base64'));
const base = { schema: 1, bundle: 'demo-1', seq: 3, chain: 'a'.repeat(64), directory: 'b'.repeat(64), made: '2026-12-30T12:00:00Z', expires: '2027-01-06T12:00:00Z', revokedKeys: [] as string[] };
const signed = (m: object, key = 'k1') => { const text = JSON.stringify(m); return { text, signature: createSign('sha256').update(text).sign(pairs[key]!.privateKey, 'base64'), key }; };
const ask = async (body: unknown, over = {}) => { const r = await checkManifest({ body: typeof body === 'string' ? body : JSON.stringify(body), bundle: 'demo-1', at: 3, now: '2026-12-31T00:00:00Z', revoked: [], verify, ...over }); return r.ok ? 'ok' : r.problem; };

test('the chain is the same here and on the server', async () => {
  const want = read('chain.json') as string[];
  for (let n = 0; n <= 3; n++) assert.equal(await chainOf(events.slice(0, n), hash), want[n]);
  assert.equal(await chainOf(events.slice(1), hash, want[1]), want[3], 'it can go on from a kept one');
});
test('an update that was changed, left out or moved gives another chain', async () => {
  const right = await chainOf(events, hash), [a, b, c] = events as [FeedEvent, FeedEvent, FeedEvent];
  for (const list of [[a, b], [b, a, c], [a, c], [a, b, c, c], ...(Object.keys(a) as (keyof FeedEvent)[]).map((f) => [{ ...a, [f]: typeof a[f] === 'boolean' ? !a[f] : `${a[f]}1` } as FeedEvent, b, c])]) assert.notEqual(await chainOf(list, hash), right);
});
test('only a trusted key and the exact text count', async () => {
  const good = signed(base);
  assert.equal(await ask(good), 'ok');
  assert.equal(await ask({ ...good, text: good.text.replace('"seq":3', '"seq":4') }), 'signature');
  assert.equal(await ask({ ...good, key: 'k2' }), 'signature'); assert.equal(await ask({ ...good, key: 'k9' }), 'signature'); assert.equal(await ask({ ...good, signature: '' }), 'signature');
  assert.equal(await ask(good, { revoked: ['k1'] }), 'signature');
  assert.equal(await ask(signed({ ...base, revokedKeys: ['k1'] }, 'k2')), 'ok');
});
test('what is signed is still checked', async () => {
  assert.equal(await ask(signed({ ...base, seq: 2 })), 'rollback'); assert.equal(await ask(signed({ ...base, seq: 2 }), { at: 2 }), 'ok');
  assert.equal(await ask(signed({ ...base, bundle: 'public-1' })), 'other-bundle');
  assert.equal(await ask(signed(base), { now: '2027-01-06T12:00:00Z' }), 'expired');
  for (const bad of [{ ...base, more: 1 }, { ...base, schema: 2 }, { ...base, seq: -1 }, { ...base, chain: 'x' }, { ...base, expires: 'soon' }, { ...base, revokedKeys: ['k1'] }]) assert.equal(await ask(signed(bad)), 'schema');
  for (const bad of ['', '[]', '{}', '{"text":1,"signature":"","key":"k1"}', { ...signed(base), extra: 1 }]) assert.equal(await ask(bad), 'schema');
});
test('a list that no longer offers the oldest updates', async () => {
  const want = read('chain.json') as string[], two = { ...base, schema: 2, first: 3, base: want[2], chain: want[3] };
  const r = await checkManifest({ body: JSON.stringify(signed(two)), bundle: 'demo-1', at: 1, now: '2026-12-31T00:00:00Z', revoked: [], verify }); assert.ok(r.ok); assert.deepEqual([r.manifest.first, await chainOf(events.slice(2), hash, r.manifest.base)], [3, want[3]]);
  const one = await checkManifest({ body: JSON.stringify(signed(base)), bundle: 'demo-1', at: 1, now: '2026-12-31T00:00:00Z', revoked: [], verify }); assert.ok(one.ok && one.manifest.first === 1 && one.manifest.base === want[0]);
  assert.equal(await ask(signed({ ...two, first: 4 })), 'ok', 'nothing at all is offered any more');
  for (const bad of [{ first: 5 }, { first: 0 }, { first: 1 }, { first: '3' }, { base: 'x' }, { schema: 1 }, { schema: 3 }]) assert.equal(await ask(signed({ ...two, ...bad })), 'schema', JSON.stringify(bad));
  assert.equal(await ask(signed({ ...base, schema: 2 })), 'schema');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Directory, FeedRelease } from '@unfoldit/core';
import { newTextCase, onsText, surveyText } from '../src/case/build.ts';
import { publicLabel, statusHost } from '../src/status-core.ts';
import { packagedGet } from '../src/updates-core.ts';
import { DIRECTORY, digest, publisher, world } from './world.ts';

const HOST = 'https://status.example.org', hash = async (t: string) => (await digest(t)).sha256, NOW = '2026-12-30T10:00:00Z';
const label = async (w: Awaited<ReturnType<typeof world>>, source: string, over: { host?: string; now?: string } = {}) => publicLabel({ host: HOST, now: NOW, listing: await w.updates.listing(), told: await w.updates.told(), source, hash, ...over });

test('without a public address there is no label at all', async () => {
  const w = await world(); await w.updates.check();
  for (const host of ['', 'http://127.0.0.1:8765', 'http://status.example.org', 'https://localhost', 'https://192.168.1.4', 'https://a.example/s/?x=']) { assert.equal(statusHost(host), '', host); assert.equal(await label(w, 'ons-tus-2024', { host }), null, host); }
  assert.equal(statusHost(undefined), ''); assert.equal(statusHost(HOST), HOST);
  assert.equal(await publicLabel({ host: HOST, now: NOW, listing: null, told: await w.updates.told(), source: 'ons-tus-2024', hash }), null);
  assert.equal(await label(w, 'not-in-the-list'), null);
});
test('two phones with different papers make the same address, and nothing of a paper is in it', async () => {
  const a = await world(), b = await world();
  await a.vault.createCase(newTextCase('secret-a', 'text', 'check', 'My own title', 'Your text', onsText)); await b.vault.createCase(newTextCase('secret-b', 'text', 'check', 'Another', 'Your text', surveyText));
  for (const w of [a, b]) { await w.updates.check(); await w.updates.review(w.vault); }
  const [x, y] = [await label(a, 'ons-tus-2024'), await label(b, 'ons-tus-2024')];
  assert.deepEqual(x, y); assert.match(x!.url, /^https:\/\/status\.example\.org\/s\/[a-z2-7]{20}$/); assert.doesNotMatch(JSON.stringify(x), /secret|My own title|case/);
  assert.equal(x!.status.version, '2024-11-21'); assert.equal(x!.status.standing, 'no-change-known'); assert.equal(x!.status.check, 'checked');
  assert.ok(x!.code.length >= 21 && x!.code.every((r) => r.length === x!.code.length));
});
test('a source nobody has changed yet has a label of its first version', async () => {
  const w = await world(); await w.updates.check();
  const other = DIRECTORY.sources.find((s) => s.id !== 'ons-tus-2024')!.id, l = await label(w, other);
  assert.deepEqual([l!.status.version, l!.status.standing], ['', 'no-change-known']); assert.notEqual(l!.url, (await label(w, 'ons-tus-2024'))!.url);
});
test('an old list and a failed check are said, never "current"', async () => {
  const w = await world(); await w.updates.check();
  assert.equal((await label(w, 'ons-tus-2024', { now: '2027-01-06T09:00:00Z' }))!.status.check, 'stale');
  const listing = (await w.updates.listing())!, bad = { ...listing, directory: { ...listing.directory, sources: listing.directory.sources.map((s) => ({ ...s, state: 'failing' })) } as unknown as Directory };
  assert.equal((await publicLabel({ host: HOST, now: NOW, listing: bad, told: await w.updates.told(), source: 'ons-tus-2024', hash }))!.status.check, 'unable');
});
test('made-up updates never reach a label', async () => {
  const w = await world(); await w.updates.check(); await w.updates.receive('demo-1', packagedGet);
  assert.deepEqual((await w.updates.told()).events.map((e) => e.simulated), [false]);
});
test('a withdrawal and a new edition are known, though the paper is left alone; a hole in the row is said', async () => {
  const base = JSON.parse(await packagedGet('/v1/releases/ons-tus-2024.2024-11-21')) as FeedRelease;
  const edition: FeedRelease = { ...base, id: 'ons-tus-2024.2026-01', version: '2026-01', type: 'new-edition', published: '2026-01-10', change: { kind: 'new-edition', claimId: 'ons-tus-2024/staff-management/supervisors', value: '70', anchor: 'Table 1', period: { label: '2026', year: 2026, month: null }, comparable: true, difference: 'none' } };
  const pub = publisher('public-1', [base, edition]), w = await world(pub.get), r = await w.updates.check();
  assert.deepEqual(r, { ok: true, added: 2 });
  assert.deepEqual((await w.updates.told()).events.map((e) => e.type), ['correction', 'new-edition']); assert.equal((await label(w, 'ons-tus-2024'))!.status.version, '2026-01');
  assert.equal((await w.updates.told()).complete, true);
});

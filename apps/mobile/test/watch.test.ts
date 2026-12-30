import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Directory } from '@unfoldit/core';
import { newTextCase, onsText } from '../src/case/build.ts';
import { watchView, type Listing } from '../src/watch.ts';
import { DIRECTORY, world } from './world.ts';

const NOW = '2026-12-30T10:00:00Z', listing: Listing = { directory: DIRECTORY as unknown as Directory, expires: '2027-01-06T09:00:00Z' };
const own = (id: string, text: string) => newTextCase(id, 'text', 'check', id, 'Your text', text);
async function saved(text: string) { const w = await world(); await w.vault.createCase(own('c', text)); return { ...w, view: async (l: Listing | null = listing) => watchView(await w.get('c'), await w.vault.watches('c'), l, NOW) }; }

test('saving starts nothing; a tap does; stopping ends it; deleting the case takes it away', async () => {
  const w = await saved(onsText);
  assert.deepEqual([await w.vault.watches('c'), (await w.view()).map((i) => i.kind)], [[], ['offer']]);
  await w.vault.watch('c', 'ons-tus-2024', 'exact');
  const on = (await w.view())[0]!; assert.ok(on.kind === 'watching' && on.state === 'checked' && on.lastGood === '2026-12-30T08:00:00Z');
  await w.vault.stopWatch('c', 'ons-tus-2024'); assert.deepEqual((await w.view()).map((i) => i.kind), ['offer']);
  await w.vault.watch('c', 'ons-tus-2024', 'exact'); await w.vault.deleteCase('c'); assert.deepEqual(await w.vault.watches('c'), []);
});
test('an unknown paper says so, and no list yet is another thing', async () => {
  const w = await saved('Hostel fees of ₹500 are due on 5 January 2027.');
  assert.deepEqual([await w.view(), await w.view(null)], [[{ kind: 'unavailable' }], [{ kind: 'no-list' }]]);
});
test('a guess is a guess, and "not this one" is not asked again', async () => {
  const w = await saved('Notice\nAdmission Branch\nThe last date is 20 December 2026.');
  const [offer] = await w.view(); assert.ok(offer?.kind === 'offer' && offer.coverage === 'approximate' && offer.source === 'du-admissions');
  await w.vault.stopWatch('c', 'du-admissions'); assert.deepEqual(await w.view(), [{ kind: 'unavailable' }]);
});
test('two that fit: nothing is chosen for the user', async () => {
  const s = DIRECTORY.sources[0]!, two = [2023, 2025].map((y) => ({ ...s, id: `harbour-${y}`, title: `Harbour Survey ${y}`, publisher: 'Harbour Institute', names: ['Harbour Reading Survey'], identifiers: [], url: `https://harbour.example/${y}`, period: String(y) }));
  const w = await saved('From the Harbour Reading Survey: 57% visited a library.'), l = { ...listing, directory: { ...DIRECTORY, sources: two } as unknown as Directory };
  assert.deepEqual(await w.view(l), [{ kind: 'choose', options: [{ source: 'harbour-2023', title: 'Harbour Survey 2023' }, { source: 'harbour-2025', title: 'Harbour Survey 2025' }] }]);
  await w.vault.watch('c', 'harbour-2025', 'approximate'); assert.deepEqual((await w.view(l)).map((i) => i.kind), ['watching']);
});
test('a source the list no longer has, and a list that ran out', async () => {
  const w = await saved(onsText); await w.vault.watch('c', 'old-source', 'exact'); await w.vault.watch('c', 'ons-tus-2024', 'exact');
  const states = async (l: Listing) => (await w.view(l)).map((i) => (i.kind === 'watching' ? i.state : i.kind)).sort();
  assert.deepEqual([await states(listing), await states({ ...listing, expires: NOW })], [['checked', 'unavailable'], ['stale', 'stale']]);
});
test('the public database has no place for a watch', async () => {
  const w = await saved(onsText); await w.vault.watch('c', 'ons-tus-2024', 'exact');
  assert.deepEqual((await w.pub.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")).map((r) => r.name), ['feed_cursor', 'feed_event', 'feed_gap', 'feed_manifest', 'release', 'withdrawn_key']);
});

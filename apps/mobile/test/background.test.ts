import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { cursor, received } from '@unfoldit/store';
import { isAsleep, isDue, takeWaiting, type Box } from '../src/background.ts';
import { newTextCase } from '../src/case/build.ts';
import { IDAS, LATER, corrected, publisher, worldOf } from './world.ts';

/** What the Kotlin worker leaves: every answer it got for one list. */
async function filled(p: ReturnType<typeof publisher>, bundle = 'public-1') {
  const w = await worldOf(p); await w.updates.receive(bundle); const box: Record<string, string> = {}; for (const path of w.asked) box[path] = await p.get(path); return box;
}
const boxOf = (first: Record<string, string> | null): Box & { left: () => unknown } => { let now = first; return { read: async () => now, clear: async () => { now = null; }, left: () => now }; };
const two = () => publisher('public-1', [corrected(IDAS, '63', '2026-05-01'), corrected(IDAS, '64', '2026-06-01')]);

test('a good inbox gives what the network would have given, without a request, also while the vault is locked', async () => {
  const p = two(), box = boxOf(await filled(p)), w = await worldOf(p), net = await worldOf(p); await w.vault.createCase(newTextCase('c', 'text', 'check', 'c', 'c', LATER));
  assert.deepEqual(await takeWaiting(w.updates, box, 'public-1'), { ok: true, added: 2 }); await net.updates.check();
  assert.deepEqual([w.asked, box.left(), (await w.get('c')).events], [[], null, []]);
  assert.deepEqual(await received(w.pub, 'public-1'), await received(net.pub, 'public-1')); assert.deepEqual(await cursor(w.pub, 'public-1'), await cursor(net.pub, 'public-1'));
  await w.updates.review(w.vault); assert.equal((await w.get('c')).events.length, 2);
  assert.equal(await takeWaiting(w.updates, box, 'public-1'), null);
});
test('a bad inbox is cleared, nothing of it is kept, and the normal check follows', async () => {
  const p = two(), good = await filled(p), manifest = '/v1/bundles/public-1/manifest', release = Object.keys(good).find((k) => k.includes('releases'))!, body = JSON.parse(good[manifest]!) as { text: string; signature: string };
  const cases: [string, Record<string, string>, string | null][] = [
    ['damaged', { ...good, [manifest]: '{' }, null], ['half written', Object.fromEntries(Object.entries(good).slice(0, 2)), null],
    ['wrong signature', { ...good, [manifest]: JSON.stringify({ ...body, signature: 'no' }) }, 'signature'], ['changed release', { ...good, [release]: good[release]!.replace('Changed.', 'changed.') }, 'digest'],
  ];
  for (const [name, answers, said] of cases) {
    const w = await worldOf(p), box = boxOf(answers), log: string[] = [], source = { takeInbox: w.updates.takeInbox.bind(w.updates), receive: async (b: string) => { const at = await cursor(w.pub, b); assert.deepEqual([at.seq, at.problem], [0, said], name); log.push(b); return w.updates.receive(b); } };
    assert.deepEqual(await takeWaiting(source, box, 'public-1'), { ok: true, added: 2 }, name); assert.deepEqual([log, box.left()], [['public-1'], null], name);
  }
});
test('an inbox that ran out, or is older than what the phone has, changes nothing', async () => {
  const p = two(), old = await filled(p), w = await worldOf(p); w.clock.set('2027-01-07T10:00:00Z');
  assert.deepEqual(await w.updates.takeInbox('public-1', async () => old), { ok: false, problem: 'expired' }); assert.equal((await cursor(w.pub, 'public-1')).failedAt, null);
  w.clock.set('2026-12-30T10:00:00Z'); await p.add(corrected(IDAS, '65', '2026-07-01')); await w.updates.check();
  assert.deepEqual(await w.updates.takeInbox('public-1', async () => old), { ok: false, problem: 'rollback' }); assert.deepEqual([(await cursor(w.pub, 'public-1')).seq, (await cursor(w.pub, 'public-1')).problem], [3, null]);
});
test('nothing in the native calls for checking can take a paper, a source or a key', () => {
  const kotlin = readFileSync(join(import.meta.dirname, '../modules/vault/android/src/main/java/com/unfoldit/vault/VaultModule.kt'), 'utf8'), part = kotlin.slice(kotlin.indexOf('// Checks while the app is closed'), kotlin.indexOf('/** True once after the notification'));
  assert.deepEqual([...part.matchAll(/Function\("(\w+)"\) \{(?: ([^{]*?) ->)?/g)].map((m) => `${m[1]}(${m[2] ?? ''})`), ['scheduleChecks(o: Map<String, Any?>)', 'listenTo(bundles: List<String>)', 'checks()', 'checkSoon(delaySeconds: Int)', 'readInbox(bundle: String)', 'clearInbox(bundle: String)', 'noteKept(bundle: String, seq: Int, made: String, revoked: List<String>)', 'lastLook()', 'forgetChecks()', 'noticeState()', 'askNotice(promise: Promise)', 'openAppSettings()']);
});
test('when a look is due, and when background checks seem to be stopped', () => {
  const now = new Date('2026-12-30T10:00:00Z');
  assert.deepEqual([isDue(null, now), isDue('2026-12-30T09:59:00Z', now), isDue('2026-12-30T09:59:01Z', now)], [true, true, false]);
  assert.deepEqual([isAsleep(null, now), isAsleep('2026-12-29T10:00:00Z', now), isAsleep('2026-12-29T10:00:01Z', now)], [true, true, false]);
});

test('push hints: left out without settings, and a hint only says "look now"', () => {
  const at = (p: string) => readFileSync(new URL(`../modules/vault/android/${p}`, import.meta.url), 'utf8');
  const plain = at('src/nopush/java/com/unfoldit/vault/Hints.kt'), push = at('src/push/java/com/unfoldit/vault/Hints.kt'), xml = at('src/push/service.xml');
  assert.doesNotMatch(plain, /com\.google|firebase\./);
  // Neither what is in the message nor the phone's push address is ever read.
  assert.doesNotMatch(push, /message\.|onNewToken|getToken|\.token\b/);
  for (const off of ['firebase_messaging_auto_init_enabled', 'delivery_metrics_exported_to_big_query_enabled', 'firebase_data_collection_default_enabled']) assert.match(xml, new RegExp(`${off}" android:value="false"`));
  // Checks that were on before the update to an app with push are followed at the next start.
  assert.match(at('src/main/java/com/unfoldit/vault/VaultModule.kt'), /Hints\.atStart\(context, checks\.on\)/);
  assert.match(xml, /FirebaseInitProvider" tools:node="remove"/);
  assert.match(at('build.gradle'), /if \(push\) implementation 'com\.google\.firebase:firebase-messaging:/);
});

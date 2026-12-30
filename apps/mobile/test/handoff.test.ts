import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { CivilDate, Reply } from '@unfoldit/core';
import { PAGE_IDS, page } from '../src/case/example.ts';
import { newDuCase } from '../src/case/build.ts';
import { actionOf, approvalFor, followUpContent, forChannel, newContent, followUpDeadline, followUpFor, officialContacts, reserveSend } from '../src/case/office.ts';
import { handoffNews } from '../src/case/plan.ts';
import { handOver, type Opener } from '../src/handoff.ts';
import { world } from './world.ts';

async function phone(o: { covered?: boolean; testApp?: boolean } = {}) {
  const w = await world(); let n = 0;
  const digest = async () => 'd1', sent: unknown[][] = [], open: Opener = { email: (...a) => { sent.push(['email', ...a]); return 'opened'; }, dialler: (...a) => { sent.push(['dialler', ...a]); return 'opened'; } };
  await w.vault.createDemo({ id: 's', bundle: 'demo-1', position: 0 }, [newDuCase('c', 'DU', 'check', o.covered ?? false)]);
  await w.updates.nextForDemo(w.vault, 's');
  const c = await w.get('c'), first = await newContent(c, digest);
  await w.vault.saveOffice('c', forChannel(c, first, 'email', { testApp: o.testApp ?? true, reference: 'UF-TEST01' }), 'edited');
  const state = () => w.vault.office('c');
  const approve = async () => w.vault.approve(approvalFor(`A${++n}`, await w.get('c'), (await state()).draft!));
  const go = (opener: Opener = open) => handOver(w.vault, w.updates, 'c', `h${++n}`, digest, opener);
  return { ...w, state, approve, go, sent, digest };
}

test('the address is filled in only outside the test app, and only from a line of a notice', async () => {
  const o = await phone(), c = await o.get('c');
  assert.deepEqual(officialContacts(c).map((x) => [x.kind, x.value, x.line]), [['email', 'office@admission.du.ac.in', 6], ['phone', '011-27666073', 7]]);
  const dial = async (testApp: boolean) => forChannel(c, await newContent(c, o.digest), 'dialler', { testApp, reference: 'UF-1' }).recipient;
  assert.deepEqual([await dial(true), await dial(false)], ['', '011-27666073']);
  assert.equal((await o.state()).draft!.recipient, '');
  assert.equal(forChannel(c, await newContent(c, o.digest), 'email', { testApp: false, reference: 'UF-1' }).recipient, 'office@admission.du.ac.in');
  assert.match((await o.state()).draft!.heading!, /\[UF-TEST01\]$/);
});
test('the app is opened with exactly what was approved', async () => {
  const o = await phone(); await o.approve();
  const draft = (await o.state()).draft!, r = await o.go();
  assert.ok(r.ok);
  assert.deepEqual(o.sent, [['email', draft.recipient, draft.heading, draft.text, ['du-2026-12-15']]]);
  assert.deepEqual((await o.vault.handoffs('c')).map((h) => [h.userSaid, h.reference]), [[null, 'UF-TEST01']]);
});
test('an update that waits is taken in first, and then nothing is opened', async () => {
  const o = await phone(); await o.approve();
  await o.vault.advance('s', 1); await o.updates.receive('demo-1');
  assert.deepEqual(await o.go(), { ok: false, reason: 'evidence' });
  assert.deepEqual([o.sent, await o.vault.handoffs('c')], [[], []]);
});
test('the record is made before the app is opened, and goes again when no app can take it', async () => {
  const o = await phone(); await o.approve();
  let during = 0;
  const none: Opener = { email: () => 'no-app', dialler: () => 'no-app' };
  assert.deepEqual(await o.go({ ...none, email: () => { during++; throw new Error('no'); } }), { ok: false, reason: 'no-app' });
  assert.equal(during, 1);
  await o.approve();
  assert.deepEqual(await o.go(none), { ok: false, reason: 'no-app' });
  assert.deepEqual(await o.vault.handoffs('c'), []);
});
test('a covered case never attaches the clear page by itself', async () => {
  const o = await phone({ covered: true }); await o.approve(); await o.go();
  assert.deepEqual(o.sent[0]!.at(-1), []);
});
test('the simulated send does nothing with an email draft', async () => {
  const o = await phone(); await o.approve();
  assert.deepEqual(await reserveSend(o.vault, o.updates, 'c', { id: 'op', reference: 'SIM' }, o.digest), { ok: false, reason: 'channel' });
  assert.deepEqual((await o.state()).attempts, []);
});
test('a follow-up is its own action with its own approval', async () => {
  const o = await phone(); await o.approve(); const r = await o.go(); assert.ok(r.ok);
  await o.vault.saySent('c', r.handoff.id, 'sent');
  const draft = (await o.state()).draft!, next = followUpContent(draft, r.handoff, '30 December 2026');
  assert.equal(actionOf(next), 'follow-up');
  assert.match(next.text, /UF-TEST01/); assert.match(next.text, /30 December 2026/);
  await o.vault.saveOffice('c', next, 'edited');
  assert.equal(await o.approve(), 'approved');
  const again = await o.go(); assert.ok(again.ok);
  assert.equal(again.handoff.action, 'follow-up');
});

test('the files the app can hand over are exactly the packed public notices', () => {
  const kotlin = readFileSync(join(import.meta.dirname, '../modules/vault/android/src/main/java/com/unfoldit/vault/PublicAssets.kt'), 'utf8');
  assert.deepEqual([...kotlin.matchAll(/to \("([^"]+\.pdf)" to/g)].map((m) => m[1]).sort(), readdirSync(join(import.meta.dirname, '../../../packages/fixtures/raw/du')).filter((f) => f.endsWith('.pdf')).sort());
  for (const id of PAGE_IDS) assert.ok(kotlin.includes(`"${id}" to ("${page(id, false).asset}"`), id);
});
const day = (s: string) => s as CivilDate;
test('one follow-up is offered, only after you say it was sent and while nothing answers it', async () => {
  const o = await phone(); await o.approve(); await o.go();
  const ask = async (today: string, replies: Reply[] = []) => followUpFor(await o.vault.handoffs('c'), replies, day('2027-01-04'), day(today));
  assert.equal(await ask('2027-01-01'), null, 'not said to be sent');
  const [first] = await o.vault.handoffs('c');
  await o.vault.saySent('c', first!.id, 'sent');
  assert.equal((await ask('2027-01-01'))!.first.id, first!.id);
  assert.equal(await ask('2027-01-05'), null, 'the deadline is over');
  assert.equal(await ask('2027-01-01', [{ id: 'r', caseId: 'c', about: first!.id, text: 'x', label: 'answered', addedAt: '' }]), null);
  const draft = (await o.state()).draft!;
  await o.vault.saveOffice('c', followUpContent(draft, first!, '30 December 2026'), 'action');
  assert.equal(await o.approve(), 'approved');
  assert.ok((await o.go()).ok);
  assert.equal(await ask('2027-01-01'), null, 'one follow-up only');
});
test('the home screen knows which cases wait for your word, and which rest on a paper that changed', async () => {
  const o = await phone(); await o.approve(); await o.go();
  assert.deepEqual(await handoffNews(o.vault), { waiting: [(await o.vault.handoffs('c'))[0]], stale: [] });
  await o.vault.saySent('c', (await o.vault.handoffs('c'))[0]!.id, 'sent');
  await o.updates.nextForDemo(o.vault, 's');
  assert.deepEqual(await handoffNews(o.vault), { waiting: [], stale: ['c'] });
});
test('after the last day of the plan has gone, no follow-up is measured against nothing', () => {
  const steps = [{ state: 'open' as const, official: day('2026-12-25') }, { state: 'open' as const, official: day('2027-01-04') }, { state: 'stopped' as const, official: day('2027-02-01') }];
  assert.equal(followUpDeadline(steps, day('2026-12-30')), '2027-01-04');
  assert.equal(followUpDeadline(steps, day('2027-01-05')), '2027-01-04');
  assert.equal(followUpDeadline([], day('2027-01-05')), null);
});

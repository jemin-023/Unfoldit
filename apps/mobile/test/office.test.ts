import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { OfficeContent } from '@unfoldit/core';
import { answerCoverage, changeDate, newDuCase, showClearPages } from '../src/case/build.ts';
import { approvalFor, contactLine, firstDraft, newContent, reserveSend, sampleReceipt, withFile } from '../src/case/office.ts';
import { du, world } from './world.ts';

async function office(covered = false) {
  const w = await world(); let n = 0, bytes = 'd1'; const digest = async () => bytes;
  await w.vault.createDemo({ id: 's', bundle: 'demo-1', position: 0 }, [newDuCase('c', 'DU', 'check', covered), newDuCase('d', 'DU', 'check', false)]);
  await w.updates.nextForDemo(w.vault, 's');
  const state = () => w.vault.office('c');
  await w.vault.saveOffice('c', await newContent(await w.get('c'), digest), 'edited');
  const approve = async () => w.vault.approve(approvalFor(`A${++n}`, await w.get('c'), (await state()).draft!));
  const send = () => { const id = `op${++n}`; return reserveSend(w.vault, w.updates, 'c', { id, reference: `REF-${id}` }, digest); };
  const change = async (more: Partial<OfficeContent>) => { const { generation: _, consent: __, ...now } = (await state()).draft!; await w.vault.saveOffice('c', { ...now, ...more }, 'text' in more ? 'text' : 'recipient' in more ? 'recipient' : 'attachments', 'attachments' in more); };
  return { ...w, state, approve, send, change, digest, bytes: (b: string) => { bytes = b; } };
}
const ended = async (o: Awaited<ReturnType<typeof office>>) => (await o.state()).approval!.ended;

test('the draft comes from the case, and a covered date and a covered page stay out of it', async () => {
  const o = await office(), c = await o.get('c');
  assert.match(firstDraft(c), /to 20 December 2026\. It does not name/); assert.match(contactLine(), /contact their respective departments/); assert.doesNotMatch(firstDraft(c), /18 December/);
  const k = await office(true), covered = await k.get('c'), first = (await k.state()).draft!;
  assert.doesNotMatch(first.text, /20 December|21 December/); assert.match(first.text, /cannot be read/); assert.deepEqual(first.attachments, []);
  assert.equal(await withFile(covered, first, true, false, k.digest), null); assert.equal((await withFile(covered, first, true, true, k.digest))!.attachments.length, 1);
});
test('any change ends the approval with its reason, and changing it back does not revive it', async () => {
  const o = await office(), text = (await o.state()).draft!.text;
  for (const [reason, act] of [
    ['text', async () => { await o.change({ text: text.replace('please', 'kindly') }); await o.change({ text }); }], ['recipient', async () => { await o.change({ recipient: 'Someone else' }); }],
    ['attachments', async () => { const { attachments } = (await o.state()).draft!; await o.change({ attachments: [] }); await o.change({ attachments }); }],
    ['case', async () => { const c = await o.get('c'); await o.vault.saveRevision('c', c.revision, changeDate(c, '2026-12-22')!); }],
    ['withdrawn', () => o.vault.withdrawApproval('c')],
  ] as [string, () => Promise<void>][]) { assert.equal(await o.approve(), 'approved'); assert.equal(await ended(o), null); await act(); assert.equal(await ended(o), reason); assert.deepEqual(await o.send(), { ok: false, reason }); }
  assert.equal(await o.approve(), 'approved'); o.bytes('d2'); assert.deepEqual(await o.send(), { ok: false, reason: 'attachments' }, 'another file under the same name');
  o.bytes('d1'); assert.equal(await ended(o), 'attachments', 'putting the old file back does not help');
  await o.approve(); o.clock.set('2026-12-31T10:00:00Z'); assert.deepEqual(await o.send(), { ok: false, reason: 'expired' });
  await assert.rejects(o.db.run("UPDATE approval SET content = '{}'"), /never changes/);
});
test('an update that waits unread ends the approval before anything is sent', async () => {
  const o = await office(); await o.approve();
  await o.vault.advance('s', 1); await o.updates.receive('demo-1'); // it has arrived, and nobody opened it
  assert.equal(await ended(o), null);
  assert.deepEqual((await Promise.all([o.send(), o.send()])).map((r) => (r.ok ? 'sent' : r.reason)), ['evidence', 'evidence']);
  assert.deepEqual([(await o.state()).attempts, du(await o.get('c')).reasons.find((r) => r.when === 'covered')!.dates], [[], ['2026-12-21']]);
  assert.match(firstDraft(await o.get('c')), /to 21 December 2026/);
});
test('two quick taps make one attempt, and an update that comes first stops both', async () => {
  const o = await office(); await o.approve();
  const [a, b] = await Promise.all([o.send(), o.send()]);
  assert.deepEqual([a.ok, b], [true, { ok: false, reason: 'used' }]); assert.equal((await o.state()).attempts.length, 1);
  const p = await office(); await p.approve();
  const race = await Promise.all([p.send(), p.send(), p.updates.nextForDemo(p.vault, 's')]), s = await p.state();
  assert.ok(s.attempts.length <= 1); assert.equal(race.slice(0, 2).filter((x) => typeof x === 'object' && x.ok).length, s.attempts.length);
  if (!s.attempts.length) assert.equal(s.approval!.ended, 'evidence');
});
test('stopped after the attempt was saved: unknown, and the same question is blocked until the user says what happened', async () => {
  const o = await office(); await o.approve(); const r = await o.send(); assert.ok(r.ok);
  const s = await o.state(); assert.deepEqual([s.attempts[0]!.office, s.attempts[0]!.userSaid, s.approval!.ended], ['unknown', null, 'used']);
  assert.equal(await o.approve(), 'unresolved');
  assert.equal(await o.vault.sayWhatHappened('d', r.attempt.id, 'not-arrived'), false, 'not from another case');
  assert.equal(await o.vault.sayWhatHappened('c', r.attempt.id, 'not-arrived'), true); assert.equal(await o.vault.sayWhatHappened('c', r.attempt.id, 'arrived'), false);
  assert.equal(await o.approve(), 'approved'); assert.ok((await o.send()).ok);
  // The late answer of the first attempt stays with the first attempt.
  assert.equal((await o.vault.takeReceipt(sampleReceipt('late', r.attempt, 'now'))).taken, 'new');
  const [one, two] = (await o.state()).attempts; assert.deepEqual([one!.office, one!.userSaid, two!.office, two!.userSaid], ['arrived', 'not-arrived', 'unknown', null]);
  assert.equal(await o.approve(), 'unresolved');
});
test('receipts: wrong ones are refused, a repeat counts once, and the goal stays open', async () => {
  const o = await office(); await o.approve(); const r = await o.send(); assert.ok(r.ok); const good = sampleReceipt('r1', r.attempt, 'now');
  await o.db.run("INSERT INTO receipt (id, case_id, revision, state, detail, created_at) VALUES ('op-old','c',1,'unknown','{}','before')");
  assert.deepEqual(await o.vault.takeReceipt({ ...good, caseId: 'd' }), { taken: 'refused', reason: 'other-case' }); assert.deepEqual(await o.vault.takeReceipt({ ...good, operation: 'op-old' }), { taken: 'refused', reason: 'unknown-operation' });
  assert.equal((await o.state()).attempts[0]!.office, 'unknown');
  assert.deepEqual([(await o.vault.takeReceipt(good)).taken, (await o.vault.takeReceipt(good)).taken, (await o.vault.takeReceipt({ ...good, id: 'r2' })).taken], ['new', 'repeat', 'repeat']);
  const s = await o.state(); assert.deepEqual([s.receipts.length, s.attempts[0]!.office, s.attempts[0]!.userSaid], [1, 'arrived', null]);
  assert.deepEqual([du(await o.get('c')).status, du(await o.get('c')).question], ['split', 'officialCoverage'], 'the missing list is still missing');
  assert.equal(await o.approve(), 'approved');
});
test('a case with a covered page and an answer still works through an update', async () => {
  const o = await office(true); await o.vault.saveRevision('c', 1, answerCoverage(await o.get('c'), 'yes')); await o.vault.saveRevision('c', 2, showClearPages(await o.get('c')));
  assert.equal(await o.updates.nextForDemo(o.vault, 's'), 'loaded'); assert.deepEqual(du(await o.get('c')).percents, ['100']);
});

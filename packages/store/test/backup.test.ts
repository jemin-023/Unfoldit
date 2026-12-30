import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import type { CivilDate } from '@unfoldit/core';
import { CASE_TABLES, NOT_IN_A_CASE, StoreError, VAULT_STEPS, type CaseDump, type Level, type Vault } from '../src/index.ts';
import { openVault } from './node-db.ts';
import { phase2, snapshot } from './phase2.ts';
import { du, paper, text, version } from './samples.ts';

const digest = async (t: string) => createHash('sha256').update(t).digest('hex'), CUT = '2026-12-30T09:00:00.000Z';
const WORDS = 'Supervisors: 62% agreed.\nOverall: 62% as well.\nA secret marker line.';
const dump = async (v: Vault, id: string, level: Level = 'originals') => (await v.exportCase(id, level, digest))!;
/** What a phone gets: only what survives as text. */
const sent = (d: CaseDump): CaseDump => JSON.parse(JSON.stringify(d)) as CaseDump;
const put = (v: Vault, ...list: CaseDump[]) => v.restore(list.map(sent), { cutoff: CUT, files: new Map() });

/** A case with something in nearly every table. */
async function rich() {
  const o = await openVault(), t = text('t1', WORDS), { vault, db } = o;
  await vault.createDemo({ id: 's1', bundle: 'demo-1', position: 1 }, [du('d1')]);
  await vault.createCase(t.made);
  await vault.decideLink('t1', 1, t.uses[0]!, { choice: 'reject', claimId: 'c', evidenceVersionId: 'v' }, t.relink);
  await vault.watch('t1', 'ons-tus-2024', 'exact'); await vault.pauseWatch('t1', 'ons-tus-2024'); await vault.resumeWatch('t1', 'ons-tus-2024', 'from-now', ['public-1#e9']);
  await vault.saveOffice('d1', { recipient: 'x', text: 'y', attachments: [], revealed: false, channel: 'email', reference: 'UF-1', heading: 'h' }, 'edited');
  const ask = { caseId: 'd1', revision: 1, action: 'ask-office' as const, subject: 's', recipient: 'x', text: 'y', attachments: [], evidence: { a: '1' }, generation: 1, consent: 1, channel: 'email' as const };
  assert.equal(await vault.approve({ id: 'a1', ...ask }), 'approved');
  assert.ok((await vault.handOver('d1', 'h1', () => ({ valid: true }))).ok);
  await vault.addReply({ id: 'r1', caseId: 'd1', about: 'h1', text: 'no', label: 'rejected', addedAt: 'now' });
  await vault.savePlan('d1', [{ id: 'p', key: 'practice', params: {}, owner: 'you', proof: 'own-mark', lead: 0, after: [], due: { kind: 'none' }, state: 'open', target: '2027-01-05' as CivilDate, movedFrom: null }]);
  await vault.setPlanFact('d1', 'f', '2027-01-01' as CivilDate); await vault.achieveGoal('d1', true);
  await vault.createCase(paper('p1', 2));
  return { ...o, t };
}

test('every table is either part of a case or left out on purpose', async () => {
  const { db } = await openVault();
  const all = (await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'search_index%'")).map((r) => r.name).sort();
  assert.deepEqual([...Object.keys(CASE_TABLES), ...NOT_IN_A_CASE].sort(), all);
});
test('a case comes back exactly as it was, on another phone', async () => {
  const a = await rich(), b = await openVault();
  const r = await put(b.vault, await dump(a.vault, 'd1'), await dump(a.vault, 't1'), await dump(a.vault, 'p1'));
  assert.deepEqual(r, { added: ['d1', 't1', 'p1'], here: [], deleted: [] });
  for (const id of ['t1', 'p1', 'd1']) { const { restored: _, ...x } = (await b.vault.openCase(id))!, { restored: __, ...y } = (await a.vault.openCase(id))!; assert.deepEqual(x, y); assert.deepEqual(await b.vault.history(id), await a.vault.history(id)); }
  assert.deepEqual(await b.vault.plan('d1'), await a.vault.plan('d1')); assert.deepEqual(await b.vault.replies('d1'), await a.vault.replies('d1')); assert.deepEqual(await b.vault.watches('t1'), await a.vault.watches('t1'));
  assert.deepEqual(await b.vault.scenarios(), await a.vault.scenarios());
  assert.deepEqual((await b.vault.search('marker')).map((c) => c.id), ['t1']);
  assert.equal(JSON.stringify(await dump(b.vault, 't1')), JSON.stringify(await dump(a.vault, 't1')), 'the same content gives the same bytes');
});
test('no approval survives, an open question stays open, and the user is asked what happened since', async () => {
  const a = await rich();
  await a.vault.saySent('d1', 'h1', 'sent');
  await a.vault.saveOffice('d1', { recipient: 'x', text: 'z', attachments: [], revealed: false, channel: 'email' }, 'text');
  const o = (await a.vault.office('d1')).draft!, ask = { caseId: 'd1', revision: 1, action: 'ask-office' as const, subject: 's2', recipient: 'x', text: 'z', attachments: [], evidence: { a: '1' }, generation: o.generation, consent: o.consent, channel: 'email' as const };
  assert.equal(await a.vault.approve({ id: 'a2', ...ask }), 'approved');
  const b = await openVault(); await put(b.vault, await dump(a.vault, 'd1'));
  assert.equal((await b.vault.office('d1')).approval!.ended, 'restored');
  assert.deepEqual(await b.vault.handOver('d1', 'h2', () => ({ valid: true })), { ok: false, reason: 'restored' });
  assert.deepEqual((await b.vault.openCase('d1'))!.restored, { cutoff: CUT });
  assert.equal(await b.vault.approve({ id: 'a3', ...ask }), 'restored', 'nothing new is approved before the user has said it');
  await b.vault.sayNothingSince('d1');
  assert.equal(await b.vault.approve({ id: 'a3', ...ask }), 'approved');
  const c = await openVault(), again = await rich(); await put(c.vault, await dump(again.vault, 'd1'));
  assert.equal((await c.vault.waitingHandoffs()).length, 1, '"did you send it?" is still open');
});
test('nothing here is overwritten, and what was deleted here stays deleted', async () => {
  const a = await rich(), saved = [await dump(a.vault, 't1'), await dump(a.vault, 'd1')];
  await a.vault.pin('t1', true); await a.vault.deleteCase('d1');
  const before = await snapshot(a.db);
  assert.deepEqual(await put(a.vault, ...saved), { added: [], here: ['t1'], deleted: ['d1'] });
  assert.deepEqual(await snapshot(a.db), before);
});
test('all or nothing', async () => {
  const a = await rich(), b = await openVault(), good = await dump(a.vault, 'd1'), bad = sent(await dump(a.vault, 't1'));
  bad.tables['use_link']!.rows[0]![0] = 'nobody';
  const before = await snapshot(b.db);
  await assert.rejects(put(b.vault, good, bad), (e: unknown) => e instanceof StoreError);
  assert.deepEqual(await snapshot(b.db), before);
  const odd = sent(good); odd.tables['plan_step; DROP TABLE case_'] = { columns: ['x'], rows: [[1]] };
  await assert.rejects(put(b.vault, odd)); assert.deepEqual(await snapshot(b.db), before);
  const column = sent(good); column.tables['case_']!.columns.push('later'); column.tables['case_']!.rows[0]!.push('x');
  await assert.rejects(put(b.vault, column)); assert.deepEqual(await snapshot(b.db), before);
});
test('originals only when they were asked for', async () => {
  const { vault } = await openVault(), t = text('f1', WORDS), bytes = new Uint8Array([1, 2, 3, 250]), file = { id: 'file-1', name: 'a.docx', format: 'docx' as const, bytes, sha256: await digest('x') };
  await vault.createCase({ ...t.made, files: [file], documents: [{ ...t.made.documents[0]!, fileId: 'file-1' }] });
  const full = await dump(vault, 'f1'), less = await dump(vault, 'f1', 'evidence');
  assert.deepEqual(full.files.map((f) => [f.place, f.id]), [['office', 'file-1']]); assert.deepEqual(less.files, []);
  const b = await openVault(); await b.vault.restore([sent(full)], { cutoff: CUT, files: new Map([['file-1', bytes]]) });
  assert.deepEqual([...(await b.vault.file('file-1'))!.bytes], [...bytes]);
  const c = await openVault(); await put(c.vault, less);
  const open = (await c.vault.openCase('f1'))!; assert.deepEqual([open.files, open.documents[0]!.fileId, open.documents[0]!.lines.length], [[], undefined, 3]);
  await assert.rejects(put((await openVault()).vault, full), /original/);
});
test('index only: no words of the paper, links and watches are there, and only the same words bring it back', async () => {
  const a = await rich(), d = await dump(a.vault, 't1', 'index');
  assert.ok(!JSON.stringify(d.tables['document_line']).includes('marker')); assert.ok(!JSON.stringify(d).includes('secret marker line'));
  const b = await openVault(); await put(b.vault, d);
  const c = (await b.vault.openCase('t1'))!;
  assert.deepEqual([c.missing, c.uses.length, (await b.vault.watches('t1')).length], [1, (await a.vault.openCase('t1'))!.uses.length, 1]);
  assert.deepEqual(await b.vault.saveRevision('t1', c.revision, { note: { kind: 'compared' }, evaluation: c.evaluation }), { ok: false, reason: 'text-missing' }, 'no new version without the words');
  assert.equal(await b.vault.reconnect('t1', `${WORDS} `, digest), 'other-text');
  assert.equal(await b.vault.reconnect('t1', WORDS, digest), 'done');
  const back = (await b.vault.openCase('t1'))!; assert.equal(back.missing, 0); assert.deepEqual(back.documents, (await a.vault.openCase('t1'))!.documents);
  assert.deepEqual((await b.vault.search('marker')).map((x) => x.id), ['t1']);
  const p = await dump(a.vault, 'p1', 'index'); assert.ok(!JSON.stringify(p).includes('Alpha1')); assert.ok(!JSON.stringify(p).includes('Zebra1'));
  await put(b.vault, p); assert.ok((await b.vault.openCase('p1'))!.missing > 0);
});
test('the vault of Phase 2, upgraded, survives a backup', async () => {
  const a = await phase2(VAULT_STEPS), b = await openVault(), ids = (await a.vault.listCases()).map((c) => c.id);
  assert.ok(ids.length > 1);
  for (const id of ids) await put(b.vault, await dump(a.vault, id));
  for (const id of ids) { const { restored: _, ...x } = (await b.vault.openCase(id))!, { restored: __, ...y } = (await a.vault.openCase(id))!; assert.deepEqual(x, y); }
});
test('the other phone\'s version replaces this one only through its own call, and leaves no deletion', async () => {
  const a = await rich(), b = await openVault(); await put(b.vault, await dump(a.vault, 't1'));
  await b.vault.pin('t1', true);
  await a.vault.replaceCase(sent(await dump(b.vault, 't1')), { cutoff: CUT, files: new Map() });
  assert.equal((await a.vault.openCase('t1'))!.pinned, true); assert.deepEqual(await a.vault.deletedCases(), []);
});
test('what the last backup held, and deletions that the server does not know yet', async () => {
  const { vault } = await rich();
  assert.equal(await vault.lastBackup(), null);
  await vault.noteBackup({ number: 3, digest: 'm', made: CUT, cases: new Map([['t1', { here: 'x', there: 'y' }]]) });
  assert.deepEqual(await vault.lastBackup(), { number: 3, digest: 'm', made: CUT }); assert.deepEqual([...(await vault.backedUp())], [['t1', { here: 'x', there: 'y' }]]);
  await vault.deleteCase('t1'); assert.deepEqual([...(await vault.backedUp())], []);
  assert.deepEqual(await vault.untoldDeletions(), ['t1']); await vault.deletionsTold(['t1']); assert.deepEqual(await vault.untoldDeletions(), []); assert.deepEqual(await vault.deletedCases(), ['t1']);
  await vault.forgetBackup(); assert.equal(await vault.lastBackup(), null); assert.deepEqual(await vault.untoldDeletions(), ['t1'], 'a new backup has to be told again');
});

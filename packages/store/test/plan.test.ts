import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { CivilDate, PlanStep } from '@unfoldit/core';
import { Connection, VAULT_STEPS, Vault, migrate, prepareVault, type Param, type Step } from '../src/index.ts';
import { nodeRaw, openVault } from './node-db.ts';
import { du } from './samples.ts';

const d = (s: string) => s as CivilDate;
const step: PlanStep = { id: 'withdraw-50', key: 'withdraw', params: { percent: '50' }, owner: 'you', proof: 'own-mark', due: { kind: 'fixed', date: d('2027-01-04'), zone: 'Asia/Kolkata', source: { id: 'du-2026-12-15', line: 14, version: 'v', madeUp: false } }, lead: 1, after: ['ask-coverage'], state: 'open', target: d('2027-01-02'), movedFrom: d('2027-01-01') };
const ask: PlanStep = { ...step, id: 'ask-coverage', key: 'ask-coverage', params: {}, owner: 'office', proof: 'answer', due: { kind: 'none' }, lead: null, after: [], target: null, movedFrom: null };

test('a plan comes back as it was saved, in its order, with its facts and its goal', async () => {
  const { vault } = await openVault();
  await vault.createCase(du('c1'));
  assert.deepEqual(await vault.plan('c1'), { steps: [], facts: {}, achievedAt: null });
  await vault.savePlan('c1', [ask, step]);
  await vault.setPlanFact('c1', 'receivedOn', d('2026-12-30'));
  await vault.achieveGoal('c1', true);
  assert.deepEqual(await vault.plan('c1'), { steps: [ask, step], facts: { receivedOn: '2026-12-30' }, achievedAt: '2026-12-30T10:00:00.000Z' });
  await vault.achieveGoal('c1', false);
  assert.equal((await vault.plan('c1')).achievedAt, null);
});
test('one step is changed by itself, and what finished it is kept when the plan is saved again', async () => {
  const { db, vault } = await openVault();
  await vault.createCase(du('c1')); await vault.savePlan('c1', [ask, step]);
  assert.equal(await vault.setStep('c1', 'ask-coverage', { state: 'done', doneBy: 'reply-1' }), true);
  assert.equal(await vault.setStep('c1', 'nothing', { state: 'done' }), false);
  await vault.savePlan('c1', (await vault.plan('c1')).steps);
  assert.deepEqual((await db.all('SELECT id, state, done_by AS by_ FROM plan_step ORDER BY position')).map((r) => [r['id'], r['state'], r['by_']]), [['ask-coverage', 'done', 'reply-1'], ['withdraw-50', 'open', null]]);
});
test('saving a plan changes no version of the case and ends no approval', async () => {
  const { vault } = await openVault();
  await vault.createCase(du('c1'));
  await vault.saveOffice('c1', { recipient: 'r', text: 't', attachments: [], revealed: false }, 'edited');
  const draft = (await vault.office('c1')).draft!;
  assert.equal(await vault.approve({ id: 'a1', caseId: 'c1', revision: 1, action: 'ask-office', subject: 's', recipient: 'r', text: 't', attachments: [], evidence: { a: '1' }, generation: draft.generation, consent: draft.consent }), 'approved');
  await vault.savePlan('c1', [step]); await vault.setStep('c1', 'withdraw-50', { target: d('2027-01-03') });
  assert.equal((await vault.openCase('c1'))!.revision, 1);
  assert.equal((await vault.office('c1')).approval!.ended, null);
});
test('all plans are listed together, and a deleted case takes its plan with it', async () => {
  const { db, vault } = await openVault();
  await vault.createCase(du('c1')); await vault.createCase(du('c2'));
  await vault.savePlan('c1', [step]); await vault.savePlan('c2', [ask]); await vault.setPlanFact('c1', 'receivedOn', d('2026-12-30')); await vault.achieveGoal('c2', true);
  assert.deepEqual((await vault.allPlans()).map((p) => [p.caseId, p.steps.length, Object.keys(p.facts).length, !!p.achievedAt]), [['c1', 1, 1, false], ['c2', 1, 0, true]]);
  await vault.deleteCase('c1'); await vault.deleteCase('c2');
  for (const table of ['plan_step', 'plan_fact', 'plan_goal']) assert.equal((await db.all(`SELECT count(*) AS n FROM ${table}`))[0]!['n'], 0, table);
});
test('the vault written by the Phase 4 code upgrades and keeps its cases, then holds a plan', async () => {
  const raw = nodeRaw(), db = new Connection(raw);
  await prepareVault(db, false); await migrate(db, VAULT_STEPS.slice(0, 2));
  const { rows } = JSON.parse(readFileSync(join(import.meta.dirname, '../../fixtures/vaults/phase-04.json'), 'utf8')) as { rows: Record<string, Record<string, Param>[]> };
  await db.exec('PRAGMA foreign_keys = OFF');
  for (const [table, list] of Object.entries(rows)) for (const r of list) await db.run(`INSERT OR REPLACE INTO ${table} (${Object.keys(r).join()}) VALUES (${Object.keys(r).map(() => '?').join()})`, ...Object.values(r));
  await db.exec('PRAGMA foreign_keys = ON');
  const before = (await db.all('SELECT count(*) AS n FROM case_'))[0]!['n'];
  await migrate(db, VAULT_STEPS);
  const vault = new Vault(db, () => new Date('2026-12-30T11:00:00Z'));
  assert.equal((await vault.listCases()).length, before);
  await vault.savePlan('du', [step]);
  assert.equal((await vault.plan('du')).steps.length, 1);
});
test('a plan step of the database stopped half way leaves the version before it working', async () => {
  const { db, vault } = await openVault();
  await vault.createCase(du('c1'));
  const bad: Step = ['CREATE TABLE extra (a TEXT)', 'THIS IS NOT SQL'];
  await assert.rejects(migrate(db, [...VAULT_STEPS, bad]));
  assert.equal((await vault.openCase('c1'))!.title, 'DU withdrawal');
});

const approvalFor = (vault: Vault, caseId: string, id: string, action: 'ask-office' | 'follow-up' = 'ask-office') => vault.office(caseId).then((o) => vault.approve({ id, caseId, revision: 1, action, subject: 's', recipient: '', text: 't', attachments: [], evidence: { a: '1' }, generation: o.draft!.generation, consent: o.draft!.consent, channel: 'email', heading: 'h', reference: 'UF-1' }));
async function withDraft() {
  const made = await openVault();
  await made.vault.createCase(du('c1'));
  await made.vault.saveOffice('c1', { recipient: '', text: 't', attachments: [], revealed: false, channel: 'email', heading: 'h', reference: 'UF-1' }, 'edited');
  assert.equal(await approvalFor(made.vault, 'c1', 'a1'), 'approved');
  return made;
}
const fine = () => ({ valid: true }) as const;

test('a handoff uses the approval and records what it rested on, in one save', async () => {
  const { vault } = await withDraft();
  const r = await vault.handOver('c1', 'h1', fine);
  assert.ok(r.ok);
  assert.deepEqual([r.handoff.approvalId, r.handoff.channel, r.handoff.action, r.handoff.reference, r.handoff.evidence, r.handoff.userSaid], ['a1', 'email', 'ask-office', 'UF-1', { a: '1' }, null]);
  assert.equal((await vault.office('c1')).approval!.ended, 'used');
  assert.deepEqual(await vault.handOver('c1', 'h2', fine), { ok: false, reason: 'used' });
});
test('while nothing is known about one handoff there is no second one, and no new approval', async () => {
  const { vault } = await withDraft();
  await vault.handOver('c1', 'h1', fine);
  assert.equal(await approvalFor(vault, 'c1', 'a2'), 'unresolved');
  assert.equal(await vault.saySent('c1', 'h1', 'sent'), true);
  assert.equal(await vault.saySent('c1', 'h1', 'not-sent'), false);
  assert.equal(await approvalFor(vault, 'c1', 'a3'), 'approved');
});
test('a refused check records nothing and ends the approval', async () => {
  const { vault } = await withDraft();
  assert.deepEqual(await vault.handOver('c1', 'h1', () => ({ valid: false, ended: 'evidence' })), { ok: false, reason: 'evidence' });
  assert.deepEqual(await vault.handoffs('c1'), []);
  assert.equal((await vault.office('c1')).approval!.ended, 'evidence');
});
test('a draft that never reached an app leaves no handoff, and needs a new approval', async () => {
  const { vault } = await withDraft();
  await vault.handOver('c1', 'h1', fine);
  await vault.neverLeft('c1', 'h1');
  assert.deepEqual(await vault.handoffs('c1'), []);
  assert.equal((await vault.office('c1')).approval!.ended, 'used');
  assert.equal(await approvalFor(vault, 'c1', 'a2'), 'approved');
});
test('replies are kept with their handoff and go with the case', async () => {
  const { db, vault } = await withDraft();
  await vault.handOver('c1', 'h1', fine); await vault.saySent('c1', 'h1', 'sent');
  const r = { id: 'r1', caseId: 'c1', about: 'h1', text: 'Returned as incomplete.', label: 'returned', addedAt: '2026-12-31T00:00:00Z' } as const;
  await vault.addReply(r);
  assert.deepEqual(await vault.replies('c1'), [r]);
  await assert.rejects(vault.addReply({ ...r, id: 'r2', about: 'nothing' }));
  assert.equal((await vault.waitingHandoffs()).length, 0);
  await vault.deleteCase('c1');
  for (const table of ['handoff', 'reply']) assert.equal((await db.all(`SELECT count(*) AS n FROM ${table}`))[0]!['n'], 0, table);
});

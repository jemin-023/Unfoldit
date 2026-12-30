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

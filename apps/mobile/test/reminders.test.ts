import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CivilDate, PlanStep } from '@unfoldit/core';
import { newDuCase } from '../src/case/build.ts';
import { syncReminders, type Alarms } from '../src/reminders.ts';
import { world } from './world.ts';

const d = (s: string) => s as CivilDate;
const step = (id: string, date: string, more: Partial<PlanStep> = {}): PlanStep => ({ id, key: 'withdraw', params: {}, owner: 'you', proof: 'own-mark', due: { kind: 'fixed', date: d(date), zone: 'Asia/Kolkata', source: null }, lead: 1, after: [], state: 'open', target: null, movedFrom: null, ...more });
async function phone() {
  const w = await world();
  await w.vault.createCase(newDuCase('case-one', 'DU', 'check', false)); await w.vault.createCase(newDuCase('case-two', 'DU', 'check', false));
  await w.vault.savePlan('case-one', [step('secret-step', '2027-01-04', { target: d('2027-01-02') })]); await w.vault.savePlan('case-two', [step('other-step', '2027-01-04')]);
  let list: Parameters<Alarms['setReminders']>[0] = [], words = '';
  const alarms: Alarms = { setReminders: (l, w2) => { list = l; words = w2; } };
  const sync = async () => { await syncReminders(w.vault, alarms, 'A reminder is due.', new Date('2026-12-30T08:00:00+05:30')); return list; };
  return { ...w, sync, words: () => words };
}

test('the phone gets numbers and times, and nothing else', async () => {
  const p = await phone(), list = await p.sync();
  assert.deepEqual(list.map((r) => [r.id, r.at]), [['1', '2027-01-01T09:00'], ['2', '2027-01-02T09:00'], ['3', '2027-01-03T09:00'], ['4', '2027-01-05T09:00']]);
  for (const r of list) assert.deepEqual(Object.keys(r).sort(), ['at', 'id', 'notAfter']);
  assert.doesNotMatch(JSON.stringify(list) + p.words(), /case|secret|step|DU/);
});
test('the same plans give the same list again', async () => {
  const p = await phone();
  assert.deepEqual(await p.sync(), await p.sync());
});
test('a deleted case, a reached goal and a stopped step take their reminders with them', async () => {
  const p = await phone();
  await p.vault.setStep('case-one', 'secret-step', { state: 'stopped' });
  assert.equal((await p.sync()).length, 3);
  await p.vault.achieveGoal('case-two', true);
  assert.equal((await p.sync()).length, 0);
  await p.vault.achieveGoal('case-two', false);
  await p.vault.deleteCase('case-two');
  assert.equal((await p.sync()).length, 0);
});

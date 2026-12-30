import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CivilDate, Reply } from '@unfoldit/core';
import { newDuCase } from '../src/case/build.ts';
import { addStep, claimStep, moveStep, nextStep, onReply, onSent, ownStep, practiceSteps, proposePlan, savePlanOf, syncPlan } from '../src/case/plan.ts';
import { world } from './world.ts';

const d = (s: string) => s as CivilDate;
const dates = (steps: readonly { id: string; due: { kind: string; date?: string } }[]) => steps.map((s) => [s.id, s.due.date ?? null]);
async function demo() {
  const w = await world();
  await w.vault.createDemo({ id: 's', bundle: 'demo-1', position: 0 }, [newDuCase('c', 'DU', 'check', false), newDuCase('k', 'DU', 'check', true)]);
  await savePlanOf(w.vault, await w.get('c'));
  return w;
}

test('the DU case proposes the last days, each tied to the notice that gives it', async () => {
  const w = await world();
  await w.vault.createCase(newDuCase('c', 'DU', 'check', false));
  const steps = proposePlan(await w.get('c'));
  assert.deepEqual(dates(steps), [['send-question', null], ['ask-coverage', null], ['withdraw-100', '2026-12-10'], ['withdraw-100-covered', '2026-12-20'], ['withdraw-50', '2026-12-25'], ['withdraw-50-covered', '2027-01-04']]);
  assert.deepEqual(steps.flatMap((s) => (s.due.kind === 'fixed' ? [[s.due.source!.id, s.due.source!.line !== null, s.due.source!.madeUp]] : [])), [['du-2026-11-27', true, false], ['du-2026-12-15', true, false], ['du-2026-11-27', true, false], ['du-2026-12-15', true, false]]);
});
test('a case without rules, or with its date covered, proposes nothing', async () => {
  const w = await world();
  await w.vault.createCase(newDuCase('k', 'DU', 'check', true));
  assert.deepEqual(proposePlan(await w.get('k')), []);
});
test('an update moves the official dates, keeps your own, and says which moved', async () => {
  const w = await demo();
  await w.vault.setStep('c', 'withdraw-50-covered', { target: d('2027-01-02') });
  // The first made-up update is the survey figure, the second moves the DU date.
  await w.updates.nextForDemo(w.vault, 's'); await w.updates.nextForDemo(w.vault, 's');
  const r = await syncPlan(w.vault, await w.get('c')), step = (await w.vault.plan('c')).steps.find((s) => s.id === 'withdraw-50-covered')!;
  assert.deepEqual(r.moved, ['withdraw-100-covered', 'withdraw-50-covered']);
  assert.deepEqual([step.due.kind === 'fixed' && step.due.date, step.due.kind === 'fixed' && step.due.source!.madeUp, step.target, step.movedFrom], ['2027-01-05', true, '2027-01-02', '2027-01-04']);
  assert.deepEqual((await syncPlan(w.vault, await w.get('c'))).moved, [], 'a second time nothing is new');
});
test('when the date can no longer be read, its steps lose it, and your own step stays', async () => {
  const w = await demo(), plan = await w.vault.plan('c'), own = { ...ownStep('own-1', 'Call the department', { date: d('2027-01-03') }, 0), state: 'open' as const, target: null, movedFrom: null };
  await w.vault.savePlan('k', [...plan.steps, own]);
  await syncPlan(w.vault, await w.get('k'));
  assert.deepEqual((await w.vault.plan('k')).steps.map((s) => s.state), [...plan.steps.map(() => 'source-gone'), 'open']);
});
test('a case without a saved plan gets none by itself', async () => {
  const w = await demo();
  assert.deepEqual(await syncPlan(w.vault, await w.get('k')), { moved: [], offered: [] });
  assert.deepEqual((await w.vault.plan('k')).steps, []);
});
const states = async (w: Awaited<ReturnType<typeof demo>>) => (await w.vault.plan('c')).steps.slice(0, 2).map((s) => s.state);
const reply = (label: Reply['label']): Reply => ({ id: 'r', caseId: 'c', about: 'h', text: 'x', label, addedAt: '2026-12-31T00:00:00Z' });
test('saying you sent it finishes the sending step and not the answer', async () => {
  const w = await demo();
  await onSent(w.vault, 'c', 'h');
  assert.deepEqual(await states(w), ['done', 'open']);
});
test('only a full answer finishes the waiting step; a partial one leaves it open', async () => {
  const w = await demo(); await onSent(w.vault, 'c', 'h');
  for (const label of ['partial', 'evasive', 'unrelated'] as const) { await onReply(w.vault, reply(label)); assert.deepEqual(await states(w), ['done', 'open'], label); }
  await onReply(w.vault, reply('answered'));
  assert.deepEqual(await states(w), ['done', 'done']);
});
test('a rejection or a return reopens what was done', async () => {
  const w = await demo(); await onSent(w.vault, 'c', 'h'); await onReply(w.vault, reply('answered'));
  for (const label of ['rejected', 'returned'] as const) { await onSent(w.vault, 'c', 'h'); await onReply(w.vault, reply(label)); assert.deepEqual(await states(w), ['open', 'open'], label); }
});
test('the next step on the home screen is the nearest open one', async () => {
  const w = await demo();
  const next = await nextStep(w.vault, d('2026-12-30'));
  assert.deepEqual([next!.caseId, next!.step.id, next!.timing.startBy], ['c', 'send-question', '2026-12-31']);
  await w.vault.achieveGoal('c', true);
  assert.equal(await nextStep(w.vault, d('2026-12-30')), null);
});
test('the practice deadline is ten days from today, and moving it moves it by three and keeps your date', () => {
  for (const today of [d('2026-12-30'), d('2027-03-15')]) {
    const [step] = practiceSteps(today);
    assert.equal(step!.due.kind === 'fixed' && step!.due.date, today === '2026-12-30' ? '2027-01-09' : '2027-03-25');
    assert.equal(step!.due.kind === 'fixed' && step!.due.source?.madeUp, true);
    const moved = moveStep([{ ...step!, state: 'open', target: today, movedFrom: null }], step!.id, 3)[0]!;
    assert.deepEqual([moved.due.kind === 'fixed' && moved.due.date, moved.target, moved.movedFrom], [today === '2026-12-30' ? '2027-01-12' : '2027-03-28', today, step!.due.kind === 'fixed' && step!.due.date]);
  }
});
test('a date read from a paper can become a step with its line, and nothing else can', () => {
  const step = claimStep('own-2', { kind: 'date', value: { state: 'known', value: { type: 'date', value: d('2027-02-01') }, evidence: [] } }, 'Pay the fee', { id: 'doc-1', line: 4 });
  assert.deepEqual([step!.due.kind === 'fixed' && step!.due.date, step!.due.kind === 'fixed' && step!.due.source, step!.params.words], ['2027-02-01', { id: 'doc-1', line: 4, version: '', madeUp: false }, 'Pay the fee']);
  assert.equal(claimStep('own-3', { kind: 'date', value: { state: 'disputed' } }, 'x', null), null);
});
test('the made-up step stays when the sources are read again, and can still be moved', async () => {
  const w = await demo(), c = await w.get('c');
  await addStep(w.vault, 'c', practiceSteps(d('2026-12-30'))[0]!);
  await syncPlan(w.vault, c);
  const step = async () => (await w.vault.plan('c')).steps.find((s) => s.id === 'practice')!;
  assert.deepEqual([(await step()).state, (await step()).due.kind], ['open', 'fixed']);
  await w.vault.savePlan('c', moveStep((await w.vault.plan('c')).steps, 'practice', 3));
  await syncPlan(w.vault, c);
  const moved = await step();
  assert.deepEqual([moved.due.kind === 'fixed' && moved.due.date, moved.movedFrom], ['2027-01-12', '2027-01-09']);
});

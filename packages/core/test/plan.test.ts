import assert from 'node:assert/strict';
import { test } from 'node:test';
import { duDeadlines, duPlan, mergePlan, timeline, whenAnswerChanges, WEEKENDS, INDIA, type CivilDate, type DuInput, type Notice, type RulePack, type SourceRef, type PlanStep, type StepSpec, type Turn } from '../src/index.ts';
import { readJson, type NationalComparison } from '../../fixtures/src/index.ts';

const d = (s: string) => s as CivilDate;
const file = readJson('records/du-notices.json') as { event: string; phase: string; notices: Notice[] };
const input: Omit<DuInput, 'withdrawalDate'> = { ...file, rules: readJson('records/du-rules.json') as RulePack, national: readJson('records/national-comparison.json') as NationalComparison, coverage: 'not-answered', history: [], checkedOn: '2026-12-29' };
const turns: Turn[] = whenAnswerChanges(input, '2026-11-25', '2027-01-10');
const source = (): SourceRef => ({ id: 'du-2026-12-15', line: 14, version: 'v1', madeUp: false });
const saved = (s: StepSpec, more: Partial<PlanStep> = {}): PlanStep => ({ ...s, state: 'open', target: null, movedFrom: null, ...more });
const step = (id: string, date: string | null, more: Partial<PlanStep> = {}): PlanStep => saved({ id, key: 'x', params: {}, owner: 'you', proof: 'own-mark', due: date ? { kind: 'fixed', date: d(date), zone: INDIA, source: source() } : { kind: 'none' }, lead: 1, after: [] }, more);
const at = (steps: PlanStep[], today: string, facts: Record<string, CivilDate> = {}) => timeline(steps, facts, d(today), WEEKENDS);

test('the DU answer changes give four last days', () => {
  assert.deepEqual(duDeadlines(turns).map((x) => [x.last, x.percents, x.conditional]), [['2026-12-10', ['100'], false], ['2026-12-20', ['100'], true], ['2026-12-25', ['50'], false], ['2027-01-04', ['50'], true]]);
});
test('on 30 December only the last DU day is still open', () => {
  const steps = duPlan(turns, true, source).map((s) => saved(s)), t = at(steps, '2026-12-30');
  assert.deepEqual(['withdraw-100', 'withdraw-100-covered', 'withdraw-50', 'withdraw-50-covered'].map((id) => t.get(id)!.status), ['passed', 'passed', 'passed', 'open']);
  assert.deepEqual([t.get('withdraw-50-covered')!.official, t.get('withdraw-50-covered')!.startBy], ['2027-01-04', '2027-01-01']);
});
test('an answer with an unknown waiting time is said on the whole chain, and passed steps do not pull it back', () => {
  const t = at(duPlan(turns, true, source).map((s) => saved(s)), '2026-12-30');
  assert.deepEqual([t.get('send-question')!.unknownWait, t.get('ask-coverage')!.unknownWait, t.get('withdraw-50-covered')!.unknownWait, t.get('withdraw-50')!.unknownWait], [true, true, true, false]);
  assert.deepEqual([t.get('ask-coverage')!.startBy, t.get('ask-coverage')!.status], ['2027-01-01', 'open']);
  // Writing has to happen a working day before the answer is needed, and the wait for it is on top of that.
  assert.deepEqual([t.get('send-question')!.startBy, t.get('send-question')!.status], ['2026-12-31', 'open']);
});
test('late to start, last day, passed', () => {
  const s = [step('a', '2027-01-04')];
  assert.deepEqual(['2027-01-02', '2027-01-04', '2027-01-05'].map((today) => at(s, today).get('a')!.status), ['late-start', 'today', 'passed']);
});
test('days from receipt wait for the receipt date and never use another date', () => {
  const s = [saved({ id: 'a', key: 'own', params: {}, owner: 'you', proof: 'proof-of-sending', due: { kind: 'after', fact: 'receivedOn', days: 15, working: false, zone: INDIA, source: null }, lead: 0, after: [] })];
  assert.deepEqual([at(s, '2026-12-30').get('a')!.status, at(s, '2026-12-30').get('a')!.official], ['needs-receipt-date', null]);
  assert.equal(at(s, '2026-12-30', { receivedOn: d('2026-12-30') }).get('a')!.official, '2027-01-14');
});
test('an extension moves the official date and leaves your own', () => {
  const r = mergePlan([step('a', '2027-01-04', { target: d('2027-01-02') })], [step('a', '2027-01-05')]);
  assert.deepEqual([r.steps[0]!.target, r.steps[0]!.movedFrom, r.steps[0]!.state, r.moved, r.offered], ['2027-01-02', '2027-01-04', 'open', ['a'], []]);
  assert.equal(at(r.steps, '2026-12-30').get('a')!.official, '2027-01-05');
});
test('a date moved before yours keeps yours and says it is too late', () => {
  const r = mergePlan([step('a', '2027-01-04', { target: d('2027-01-02') })], [step('a', '2026-12-31')]);
  assert.deepEqual([r.steps[0]!.target, at(r.steps, '2026-12-30').get('a')!.targetTooLate], ['2027-01-02', true]);
});
test('a step whose source is gone loses its date, and your own step is never touched', () => {
  const own = saved({ id: 'own-1', key: 'own', params: { words: 'call' }, owner: 'you', proof: 'own-mark', due: { kind: 'fixed', date: d('2027-01-03'), zone: INDIA, source: null }, lead: 0, after: [] });
  const r = mergePlan([step('a', '2027-01-04', { target: d('2027-01-02') }), own], []);
  assert.deepEqual([r.steps[0]!.state, r.steps[0]!.target, at(r.steps, '2026-12-30').get('a')!.official], ['source-gone', '2027-01-02', null]);
  assert.deepEqual(r.steps[1], own);
});
test('a new step is offered and not added', () => {
  const r = mergePlan([step('a', '2027-01-04')], [step('a', '2027-01-04'), step('b', '2027-01-08')]);
  assert.deepEqual([r.steps.map((s) => s.id), r.offered.map((s) => s.id), r.moved], [['a'], ['b'], []]);
});
test('a flag on a wrong date stays until the date changes; done stays done', () => {
  const same = mergePlan([step('a', '2027-01-04', { state: 'wrong-date' }), step('b', '2027-01-04', { state: 'done' })], [step('a', '2027-01-04'), step('b', '2027-01-05')]);
  assert.deepEqual(same.steps.map((s) => s.state), ['wrong-date', 'done']);
  assert.equal(mergePlan([step('a', '2027-01-04', { state: 'wrong-date' })], [step('a', '2027-01-06')]).steps[0]!.state, 'open');
});
test('steps that wait for each other give no date instead of a loop', () => {
  const t = at([step('a', null, { after: ['b'] }), step('b', null, { after: ['a'] })], '2026-12-30');
  assert.deepEqual([t.get('a')!.status, t.get('b')!.status], ['no-date', 'no-date']);
});
test('a plan that needs no list from the office has no question to send', () => {
  assert.deepEqual(duPlan(turns, false, source).map((s) => [s.id, s.after]), [['withdraw-100', []], ['withdraw-100-covered', []], ['withdraw-50', []], ['withdraw-50-covered', []]]);
});
test('a day after the last safe day to start is too late, even before the official date', () => {
  const t = at([saved({ id: 'a', key: 'withdraw', params: {}, owner: 'you', proof: 'own-mark', due: { kind: 'fixed', date: d('2027-01-04'), zone: INDIA, source: null }, lead: 1, after: [] }, { target: d('2027-01-02') })], '2026-12-30').get('a')!;
  assert.deepEqual([t.startBy, t.targetTooLate], ['2027-01-01', true]);
});
test('once the office has answered, its waiting time is no longer unknown', () => {
  const steps = duPlan(turns, true, source).map((s) => saved(s, s.id === 'send-question' || s.id === 'ask-coverage' ? { state: 'done' } : {}));
  assert.equal(at(steps, '2026-12-30').get('withdraw-50-covered')!.unknownWait, false);
});

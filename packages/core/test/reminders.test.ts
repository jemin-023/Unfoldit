import assert from 'node:assert/strict';
import { test } from 'node:test';
import { followUpDue, followUpOn, remindersFor, timeline, WEEKENDS, INDIA, type CivilDate, type PlanStep } from '../src/index.ts';

const d = (s: string) => s as CivilDate;
const step = (id: string, date: string, more: Partial<PlanStep> = {}): PlanStep => ({ id, key: 'x', params: {}, owner: 'you', proof: 'own-mark', due: { kind: 'fixed', date: d(date), zone: INDIA, source: null }, lead: 1, after: [], state: 'open', target: null, movedFrom: null, ...more });
const made = (steps: PlanStep[], today = '2026-12-30', time = '08:00') => remindersFor(steps, timeline(steps, {}, d(today), WEEKENDS), { date: d(today), time });
const days = (steps: PlanStep[], today?: string, time?: string) => made(steps, today, time).map((r) => [r.local, r.steps.map((s) => s.kind)]);

test('planned day, latest start, one day before and a check afterwards', () => {
  assert.deepEqual(days([step('a', '2027-01-04', { target: d('2027-01-02') })]), [['2027-01-01T09:00', ['latest-start']], ['2027-01-02T09:00', ['planned']], ['2027-01-03T09:00', ['day-before']], ['2027-01-05T09:00', ['check-after']]]);
});
test('two reasons or two steps on one day are one reminder', () => {
  const one = made([step('a', '2027-01-04', { target: d('2027-01-01') })]);
  assert.deepEqual(one[0]!.steps.map((s) => s.kind), ['planned', 'latest-start']);
  const two = made([step('a', '2027-01-04'), step('b', '2027-01-04')]);
  assert.equal(two.length, 3);
  assert.deepEqual(two[0]!.steps.map((s) => s.id), ['a', 'b']);
});
test('nothing in the past, not even today after nine', () => {
  const s = [step('a', '2027-01-04')];
  assert.equal(days(s, '2027-01-01', '08:59')[0]![0], '2027-01-01T09:00');
  assert.equal(days(s, '2027-01-01', '09:00')[0]![0], '2027-01-03T09:00');
});
test('a step that is over, stopped or doubted is not reminded of', () => {
  for (const state of ['done', 'stopped', 'wrong-date', 'source-gone'] as const) assert.deepEqual(made([step('a', '2027-01-04', { state })]), [], state);
  assert.deepEqual(made([step('a', '2026-12-25', { target: d('2027-01-02') })]), []);
  assert.deepEqual(made([step('a', '2027-01-04', { due: { kind: 'after', fact: 'receivedOn', days: 3, working: false, zone: INDIA, source: null } })]), []);
});
test('the reminders before a deadline may not come after six in the evening of its last day in India', () => {
  const r = made([step('a', '2027-01-04', { lead: 0 })]);
  assert.deepEqual(r.map((x) => x.notAfter), [Date.UTC(2027, 0, 4, 12, 29, 59, 999), Date.UTC(2027, 0, 4, 12, 29, 59, 999), null]);
});
test('one follow-up: after five working days or half the time left, whichever is sooner', () => {
  assert.equal(followUpOn(d('2026-12-30'), d('2027-01-04'), WEEKENDS), '2027-01-01');
  assert.equal(followUpOn(d('2026-12-30'), null, WEEKENDS), '2027-01-06');
});
test('no follow-up when it is settled, cancelled, already made or too late', () => {
  const base = { sent: d('2026-12-30'), deadline: d('2027-01-04'), today: d('2026-12-31'), resolved: false, cancelled: false, made: 0 };
  assert.equal(followUpDue(base, WEEKENDS), '2027-01-01');
  for (const more of [{ resolved: true }, { cancelled: true }, { made: 1 }, { today: d('2027-01-05') }]) assert.equal(followUpDue({ ...base, ...more }, WEEKENDS), null, JSON.stringify(more));
});
test('every reminder of an open step must have come before the last day is over in India, also your own day', () => {
  const steps = [
    step('send', '2027-01-04', { due: { kind: 'none' } }),
    step('last', '2027-01-04', { after: ['send'], target: d('2027-01-04') }),
  ];
  const list = remindersFor(steps, timeline(steps, {}, d('2026-12-30'), WEEKENDS), { date: d('2026-12-30'), time: '08:00' });
  const of = (id: string, kind: string) => list.find((r) => r.steps.some((s) => s.id === id && s.kind === kind))!.notAfter;
  assert.equal(of('send', 'latest-start'), Date.parse('2026-12-31T18:00:00+05:30') - 1);
  assert.equal(of('last', 'planned'), Date.parse('2027-01-04T18:00:00+05:30') - 1);
});

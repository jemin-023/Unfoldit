import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateLine, readDocument, type CivilDate, type PageBox, type PlanStep, type RawLine, type RawPage } from '../src/index.ts';

const d = (s: string) => s as CivilDate, measures = { sharpness: 1, glare: 0, dark: 0, textHeight: 20, tiles: { columns: 1, rows: 1, light: [0.9], ink: [0.02] } };
const raw = (text: string, y: number): RawLine => { const box: PageBox = [0.1, y, 0.7, 0.025], parts = text.split(' '); return { text, box, angle: 0, words: parts.map((t, i) => ({ text: t, box: [0.1 + (i * 0.7) / parts.length, y, 0.7 / parts.length, 0.025] as PageBox, confidence: 0.95 })) }; };
const paper = (...texts: string[]) => {
  const lines = texts.map((t, i) => raw(t, 0.05 + i * 0.08)), page: RawPage = { pageId: 'p1', reading: 1, transform: { turn: 0, corners: null }, width: 2000, height: 2800, latin: { state: 'done', lines }, devanagari: { state: 'done', lines }, hidden: { state: 'none' }, measures };
  return readDocument({ pages: [page], typed: [], checkedOn: '2026-12-31' }).view;
};
const step = (over: Partial<PlanStep>): PlanStep => ({ id: 's', key: 'own', params: { words: 'Hand it in' }, owner: 'you', proof: 'own-mark', due: { kind: 'fixed', date: d('2027-01-15'), zone: 'Asia/Kolkata', source: null }, lead: 1, after: [], state: 'open', target: null, movedFrom: null, ...over });
const line = (view: ReturnType<typeof paper> | null, steps: PlanStep[] = [], today = '2026-12-31', facts = {}) => dateLine({ claims: view?.claims ?? [], findings: view?.findings ?? [], steps, facts, today: d(today) });

test('dates come in order, with today in its place', () => {
  const v = paper('The last date to withdraw is 9 June 2027.', 'The notice was issued on 1 December 2026.', 'The last date to apply is 5 May 2027.');
  const { rows, unread } = line(v);
  assert.deepEqual(rows.map((r) => [r.date, r.kind, r.days]), [['2026-12-01', 'paper', -30], ['2026-12-31', 'today', 0], ['2027-05-05', 'paper', 125], ['2027-06-09', 'paper', 160]]);
  assert.deepEqual(unread, []); assert.ok(rows.every((r) => (r.kind === 'paper') === (r.line !== null)));
});
test('days are counted over a leap day and over a new year', () => {
  assert.deepEqual(line(paper('The last date is 1 March 2028.'), [], '2028-02-28').rows.map((r) => r.days), [0, 2]);
  assert.deepEqual(line(paper('The last date is 1 March 2027.'), [], '2027-02-28').rows.map((r) => r.days), [0, 1]);
});
test('the official date, the latest start and the own day are three rows', () => {
  const { rows } = line(null, [step({ target: d('2027-01-10') })]);
  assert.deepEqual(rows.map((r) => [r.date, r.kind]), [['2026-12-31', 'today'], ['2027-01-10', 'own'], ['2027-01-14', 'start'], ['2027-01-15', 'official']]);
  assert.deepEqual(rows[1]!.step, { key: 'own', params: { words: 'Hand it in' } });
});
test('moving the own day never moves the official one', () => {
  const official = (t: string) => line(null, [step({ target: d(t) })]).rows.find((r) => r.kind === 'official')!.date;
  assert.equal(official('2027-01-10'), official('2027-03-10'));
});
test('a step that is done or stopped gives no dates to work for', () => {
  for (const state of ['done', 'stopped', 'source-gone', 'wrong-date'] as const) assert.deepEqual(line(null, [step({ state, target: d('2027-01-10') })]).rows.map((r) => r.kind), ['today'], state);
});
test('a date whose weekday does not fit is marked', () => {
  const v = paper('The last date is Monday, 5 May 2027.');
  assert.ok(v.findings.some((f) => f.kind === 'weekday-mismatch'), 'control');
  assert.deepEqual(line(v).rows.filter((r) => r.kind === 'paper').map((r) => r.doubt), [true]);
  assert.deepEqual(line(paper('The last date is Wednesday, 5 May 2027.')).rows.filter((r) => r.kind === 'paper').map((r) => r.doubt), [false]);
});
test('a date that is not certain is listed apart and never placed', () => {
  const v = paper('The last date is 31/02/2027.', 'The last date to apply is 5 May 2027.');
  assert.ok(v.claims.some((c) => c.kind === 'date' && c.value.state !== 'known'), 'control');
  const { rows, unread } = line(v);
  assert.equal(unread.length, 1); assert.deepEqual(rows.map((r) => r.date), ['2026-12-31', '2027-05-05']);
});
test('the same date in the same line stands once, in two lines twice', () => {
  assert.equal(line(paper('From 5 May 2027 until the office closes on 5 May 2027.')).rows.length, 2);
  assert.equal(line(paper('The form is due on 5 May 2027.', 'The hall is closed on 5 May 2027.')).rows.length, 3);
});
test('the space grows with the time between two dates', () => {
  const { rows } = line(paper('The first day is 2 January 2027.', 'The second day is 25 March 2027.', 'The third day is 25 December 2027.', 'The last day is 25 December 2027.'));
  assert.deepEqual(rows.map((r) => r.space), [0, 1, 2, 3, 0]);
});
test('nothing to show is only today', () => assert.deepEqual(line(null).rows, [{ date: '2026-12-31', kind: 'today', words: null, step: null, line: null, days: 0, space: 0, doubt: false }]));

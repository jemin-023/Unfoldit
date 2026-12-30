import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addWorkingDays, endOfDay, isWorkingDay, WEEKENDS, type CivilDate } from '../src/index.ts';

const d = (s: string) => s as CivilDate;

test('five working days skip two weekends', () => {
  assert.equal(addWorkingDays(d('2026-12-30'), 5, WEEKENDS), '2027-01-06');
});
test('a holiday pushes the day on', () => {
  assert.equal(addWorkingDays(d('2026-12-30'), 5, { ...WEEKENDS, holidays: [d('2027-01-01')] }), '2027-01-07');
});
test('working days are counted backwards too, and none at all gives the same day', () => {
  assert.equal(addWorkingDays(d('2027-01-04'), -1, WEEKENDS), '2027-01-01');
  assert.equal(addWorkingDays(d('2027-01-02'), 0, WEEKENDS), '2027-01-02');
  assert.equal(isWorkingDay(d('2027-01-02'), WEEKENDS), false);
  assert.equal(isWorkingDay(d('2027-01-04'), WEEKENDS), true);
});
test('a day in India ends at 18:29 world time, and an unknown zone is unknown', () => {
  assert.equal(endOfDay(d('2027-01-04'), 'Asia/Kolkata'), Date.UTC(2027, 0, 4, 18, 29, 59, 999));
  assert.equal(endOfDay(d('2027-01-04'), 'Mars/Base'), null);
});
test('a week without a single working day gives nothing instead of going on for ever', () => {
  assert.equal(addWorkingDays(d('2027-01-04'), 1, { id: 'none', weekend: [0, 1, 2, 3, 4, 5, 6], holidays: [] }), null);
});

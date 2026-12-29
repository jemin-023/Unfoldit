import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, addDays, cmp, daysBetween, dec, parseDate } from '../src/index.ts';

const day = (t: string) => parseDate(t)!;

test('equal numbers are equal however they are written', () => {
  assert.equal(cmp(dec('62.0'), dec('62')), 0);
  assert.equal(dec('062.50'), '62.5');
  assert.equal(dec('-0.0'), '0');
  assert.equal(cmp(dec('-2'), dec('1.5')), -1);
  assert.equal(cmp(dec('100'), dec('99.99')), 1);
});
test('adding is exact', () => {
  assert.equal(add(dec('0.1'), dec('0.2')), '0.3');
  assert.equal(add(dec('90.04'), dec('-90.02')), '0.02');
});
test('text that is not a number is refused, not read as zero', () => {
  for (const bad of ['', ' ', '6 2', '1e3', 'NaN', '62%']) assert.throws(() => dec(bad), RangeError);
});
test('impossible dates give null', () => {
  for (const bad of ['2026-02-31', '', '2026-13-01', '2026-00-10', '2026-1-1', '26-01-01', '2026-02-29']) assert.equal(parseDate(bad), null, bad);
  assert.equal(parseDate('2028-02-29'), '2028-02-29');
});
test('days are counted over month and year ends', () => {
  assert.equal(daysBetween(day('2026-12-10'), day('2026-12-25')), 15);
  assert.equal(daysBetween(day('2026-12-20'), day('2027-01-04')), 15);
  assert.equal(daysBetween(day('2026-12-20'), day('2026-12-18')), -2);
  assert.equal(addDays(day('2026-12-20'), 15), '2027-01-04');
  assert.equal(addDays(day('9999-12-31'), 1), null);
});

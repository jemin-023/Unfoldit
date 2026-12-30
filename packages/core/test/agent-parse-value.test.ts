import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseValue } from '../src/reading/parse-value.ts';
import { dec, parseDate } from '../src/values.ts';

const today = parseDate('2026-12-31')!;
const context = { today, order: null, before: '', after: '' };

test('the amount parser uses exact decimals for different spellings of a currency', () => {
  const amount = { state: 'known', value: { type: 'number', value: dec('1392.4'), unit: 'rupees' }, doubts: [] };
  for (const text of ['₹1,392.40', 'Rs. 1392.40', '१,३९२.४० रुपये']) {
    assert.deepEqual(parseValue('money', text, context), amount);
  }
  assert.deepEqual(parseValue('money', '1,00,000', { ...context, before: 'INR ' }), {
    state: 'known', value: { type: 'number', value: dec('100000'), unit: 'rupees' }, doubts: [],
  });
});

test('limits, hedges, negation and rates keep their meaning in the source context', () => {
  const limit = parseValue('money', '₹500', { ...context, before: 'up to ' });
  assert.deepEqual(limit, {
    state: 'known', value: { type: 'range', lower: null, upper: { value: dec('500'), inclusive: true }, unit: 'rupees' },
    doubts: [],
  });
  assert.deepEqual(parseValue('money', '₹500', { ...context, before: 'not ' }), { state: 'text' });
  assert.deepEqual(parseValue('percent', '10%', { ...context, before: 'about ' }), { state: 'text' });
  assert.deepEqual(parseValue('money', '₹500', { ...context, after: ' per month' }), {
    state: 'known', value: { type: 'number', value: dec('500'), unit: 'rupees per month' }, doubts: [],
  });
});

test('ambiguous full dates stay ambiguous and short years are marked as assumptions', () => {
  assert.deepEqual(parseValue('date', '03/04/2027', context), {
    state: 'two-readings', values: ['2027-04-03', '2027-03-04'],
  });
  assert.deepEqual(parseValue('date', '03/04/2027', { ...context, order: 'dmy' }), {
    state: 'known', value: { type: 'date', value: '2027-04-03' }, doubts: [],
  });
  for (const text of ['30/12/26', '30-Dec-26', '३०-१२-२६']) {
    assert.deepEqual(parseValue('date', text, context), {
      state: 'known', value: { type: 'date', value: '2026-12-30' }, doubts: ['assumed-year'],
    });
  }
  assert.deepEqual(parseValue('date', '30-Dec-10', context), { state: 'text' });
  assert.deepEqual(parseValue('date', '31/02/2027', context), { state: 'text' });
});

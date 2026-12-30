import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { DateRow } from '@unfoldit/core';
import { sayRows } from '../src/case/dates.ts';
import { sayDate, tables, translate, type Key, type Values } from '../src/i18n/index.ts';

test('the sentence for an answer that could not be verified is fixed', () => {
  assert.equal(tables.en['ask.notVerified'], 'I couldn’t verify this in the pages I could read.');
  assert.deepEqual([tables.en['ask.how.found'], tables.en['ask.how.explained']], ['Found in your document', 'Explained']);
});
const row = (over: Partial<DateRow>): DateRow => ({ date: '2027-05-05' as DateRow['date'], kind: 'paper', words: null, step: null, line: 'p1/1/1', days: 125, space: 1, doubt: false, ...over });
const ROWS = [row({ kind: 'today', days: 0, line: null }), row({ words: 'Last date' }), row({ days: 1, doubt: true }), row({ days: -1 }), row({ days: -30 }), row({ kind: 'official', step: { key: 'own', params: { words: 'Hand it in' } }, line: null }), row({ kind: 'start', step: { key: 'own', params: { words: 'Hand it in' } }, line: null }), row({ kind: 'own', step: { key: 'own', params: { words: 'Hand it in' } }, line: null })];
const said = (l: 'en' | 'hi') => sayRows(ROWS, { t: (k: Key, v?: Values) => translate(l, k, v), date: (d) => sayDate(l, d), step: (s) => s.params['words']! });

test('every row has a full sentence for a screen reader, with the same parts as the table', () => {
  for (const l of ['en', 'hi'] as const) for (const r of said(l)) for (const part of [r.when, r.what, r.how]) assert.ok(part.trim() && r.label.includes(part), JSON.stringify(r));
  assert.deepEqual(said('en').map((r) => r.how), ['today', 'in 125 days', 'tomorrow', 'yesterday', '30 days ago', 'in 125 days', 'in 125 days', 'in 125 days'].map((x) => (x === 'today' ? 'Today' : x)));
  assert.deepEqual(said('en').map((r) => r.what), ['Today', 'In the paper: Last date', 'Date in the paper', 'Date in the paper', 'Date in the paper', 'Official last date: Hand it in', 'Latest day to start: Hand it in (estimate)', 'Your own day: Hand it in']);
  assert.match(said('en')[2]!.label, /does not fit/);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDate, pastedPaper, readPaper, runPaperAgent, type AgentTransport, type CheckedRecord } from '../src/index.ts';
import { fake, hash, usage } from './fake-model.ts';

const today = parseDate('2026-12-31')!;
const signal = new AbortController().signal;
const paperOf = (rows: number) => pastedPaper(Array.from({ length: rows }, (_, i) => `Item ${i + 1} ₹${i + 1}.00`).join('\n'), hash);
/** A Reader that reads every line it is given, and nothing else. */
const honest = (rows: { cells: { alias: string; text: string }[] }[]) => ({
  schema: 'paper-1', kind: 'list', language: 'en', title: null, issuer: null, tables: [], duties: [], sums: [], unclear: [],
  fields: rows.map(({ cells: [cell] }, i) => ({ id: `f${i + 1}`, label: 'item', kind: 'money', raw: cell!.text.split(' ').at(-1)!, at: [cell!.alias] })),
});
function reader(answer: (part: number, attempt: number, rows: Parameters<typeof honest>[0]) => unknown) {
  const seen: { part: number; rows: number }[] = [], attempts = new Map<string, number>();
  const transport: AgentTransport = {
    async turn(view) {
      assert.equal(view.role, 'reader');
      if (view.role !== 'reader') throw new Error();
      const key = view.rows[0]!.cells[0]!.alias + view.rows.length, attempt = attempts.get(key) ?? 0;
      attempts.set(key, attempt + 1);
      seen.push({ part: view.part, rows: view.rows.length });
      const record = answer(view.part, attempt, view.rows);
      if (record === 'offline') return { failed: 'offline' };
      return { usage, reply: record === 'too-long' ? { kind: 'too-long' } : record === null ? { kind: 'invalid' } : { kind: 'record', record } };
    },
    async decide(_question, items) { return { usage, values: items.map(() => 1) }; },
  };
  return { transport, seen };
}

test('a long paper is read in whole parts and joined', async () => {
  const model = reader((_part, _attempt, rows) => honest(rows));
  const read = await readPaper({ paper: await paperOf(130), today, signal }, model.transport);
  assert.ok(read.ok);
  assert.deepEqual(model.seen.map(({ rows }) => rows), [60, 60, 10]);
  assert.equal(read.reading.record.fields.length, 130);
  assert.equal(new Set(read.reading.record.facts.map(({ id }) => id)).size, 130);
});

test('a bad part is repaired once, a cut-off one is halved, and one that fails twice leaves the rest standing', async () => {
  const model = reader((part, attempt, rows) => rows.length === 60 && part === 1 ? 'too-long' : rows.length === 10 ? null : attempt === 0 && rows.length === 60 ? null : honest(rows));
  const read = await readPaper({ paper: await paperOf(130), today, signal }, model.transport);
  assert.ok(read.ok);
  assert.deepEqual(model.seen.map(({ rows }) => rows), [60, 30, 30, 60, 60, 10, 10]);
  assert.deepEqual([read.reading.record.fields.length, read.reading.unread], [120, 10]);
});

test('after the network comes back only the missing part is read, so nothing is paid twice', async () => {
  const paper = await paperOf(130), parts = new Map<string, CheckedRecord>();
  let online = false;
  const model = reader((part, _attempt, rows) => part === 3 && !online ? 'offline' : honest(rows));
  assert.deepEqual((await readPaper({ paper, today, signal, parts }, model.transport)), { ok: false, why: 'offline', usage: { in: 200, out: 40, paise: 2, cached: 0, milli: 800 } });
  online = true;
  const read = await readPaper({ paper, today, signal, parts }, model.transport);
  assert.ok(read.ok);
  assert.equal(read.reading.record.fields.length, 130);
  assert.deepEqual(model.seen.map(({ part }) => part), [1, 2, 3, 3]);
});

test('a label that the Checker does not confirm makes its value doubtful', async () => {
  const paper = await pastedPaper('Subtotal ₹100.00\nTotal ₹118.00', hash);
  const record = { ...honest([]), fields: [{ id: 'f1', label: 'total', kind: 'money', raw: '₹100.00', at: ['p1.1'] }, { id: 'f2', label: 'total', kind: 'money', raw: '₹118.00', at: ['p1.2'] }] };
  const read = await readPaper({ paper, today, signal }, fake({ records: [record], judge: (_question, { evidence }) => Number(!evidence.includes('Subtotal')) }).transport);
  assert.ok(read.ok);
  assert.deepEqual(read.reading.record.facts.map(({ standing, doubts }) => [standing, doubts]), [['doubtful', ['label-unconfirmed']], ['checked', []]]);
});

test('no network is a pause and not an end', async () => {
  const model = reader(() => 'offline');
  const result = await runPaperAgent({ paper: await paperOf(2), goal: 'What?', today, language: 'en', signal }, model.transport);
  assert.deepEqual([result.status, result.why], ['deferred', 'offline']);
});

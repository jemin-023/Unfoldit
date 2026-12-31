import assert from 'node:assert/strict';
import { test } from 'node:test';
import contract from '../src/agent/contract.json' with { type: 'json' };
import { calculate, dec, parseDate, pastedPaper, runPaperAgent, type AgentTransport, type Fact } from '../src/index.ts';
import { checkAnswer } from '../src/agent/answer.ts';

const usage = { in: 1, out: 1, paise: 1 };
const hash = async (text: string) => text;
const today = parseDate('2028-02-20')!;
const amount = (id: string, value: string, unit: string, kind: Fact['kind'] = 'money'): Fact => ({
  id, label: id, raw: value, value: { type: 'number', value: dec(value), unit },
  at: ['p1.1'], standing: 'checked', from: 'paper', doubts: [], kind,
});

test('exact arithmetic checks units, source IDs and the deadline calendar', () => {
  const date: Fact = { ...amount('f4', '0', ''), kind: 'date', value: { type: 'date', value: today } };
  const facts = new Map([
    ['f1', amount('f1', '1180', 'rupees')], ['f2', amount('f2', '18', 'percent', 'percent')],
    ['f3', amount('f3', '15', 'days', 'duration')], ['f4', date], ['f5', amount('f5', '1.005', 'rupees')],
  ]);
  const step = (op: string, ...args: string[]) => ({ op, args, places: 2 });
  const calc = (...steps: unknown[]) => calculate({ label: 'calculation', steps }, facts, 'c1');
  const percent = calc(step('percent-of', 'f2', 'f1'));
  assert.ok(percent.ok);
  assert.deepEqual(percent.fact.value, { type: 'number', value: '212.4', unit: 'rupees' });
  const rounded = calc(step('round', 'f5'));
  assert.ok(rounded.ok);
  assert.equal(rounded.fact.value?.type === 'number' && rounded.fact.value.value, '1.01');
  const deadline = calc(step('add-days', 'f4', 'f3'));
  assert.ok(deadline.ok);
  assert.deepEqual(deadline.fact.value, { type: 'date', value: '2028-03-06' });
  assert.deepEqual(calc(step('add', 'f1', 'f3')), { ok: false, why: 'mixed-units' });
  assert.deepEqual(calc(step('percent-of', '18', 'f1')), { ok: false, why: 'number-without-source' });
  assert.deepEqual(calc(step('divide', 'f1', '0')), { ok: false, why: 'out-of-range' });
  assert.deepEqual(calc(step('round', '#2')), { ok: false, why: 'unknown-fact' });
});

test('the same Reader and Conductor answer a receipt, warranty and Hindi notice', async () => {
  const fixtures = [
    { view: contract.examples.reader.request.view, record: contract.examples.reader.answer.record },
    contract.readerExamples.warranty, contract.readerExamples.notice,
  ];
  for (const { view, record } of fixtures) {
    const paper = await pastedPaper(view.rows.flatMap((row) => row.cells.map(({ text }) => text)).join('\n'), hash);
    const synthetic: AgentTransport = {
      async turn(request, history) {
        if (request.role === 'reader') return { reply: { kind: 'record', record }, usage };
        if (record.kind === 'restaurant receipt' && !history.length) return { reply: { kind: 'call',
          call: { id: 'calculate', tool: 'calculate', input: { label: 'sum', steps: [{ op: 'add', args: ['f1', 'f2'], places: 2 }] } } }, usage };
        const id = record.kind === 'restaurant receipt' ? 'c1' : 'f1';
        return { reply: { kind: 'call', call: { id: 'finish', tool: 'finish',
          input: { parts: [{ text: 'The document result is {' + id + '}.', proof: [id] }], open: [] } } }, usage };
      },
      async decide(question, items) { return { values: items.map(() => question === 'answers-goal' ? 0 : 1), usage }; },
    };
    const result = await runPaperAgent({ paper, goal: 'What is the key figure?', today, language: 'en',
      signal: new AbortController().signal }, synthetic);
    assert.equal(result.status, 'done');
    assert.equal(result.answer.length, 1);
    if (record.kind === 'restaurant receipt') assert.match(result.answer[0]!.text, /₹120\.00/);
  }
});

test('the Checker can veto the answer and unconfirmed labels cannot fill slots', async () => {
  const paper = await pastedPaper('Courtyard Cafe\nTotal INR 140.00', hash);
  const record = {
    ...contract.examples.reader.answer.record, tables: [], sums: [],
    fields: [{ id: 'f1', label: 'total', kind: 'money', raw: 'INR 140.00', at: ['p1.2'] }],
  };
  const input = { paper, goal: 'What is the total?', today, language: 'en' as const, signal: new AbortController().signal };
  const model: AgentTransport = {
    async turn(view) {
      if (view.role === 'reader') return { reply: { kind: 'record', record }, usage };
      return { reply: { kind: 'call', call: { id: 'f', tool: 'finish',
        input: { parts: [{ text: 'The total is {f1}.', proof: ['f1'] }], open: [] } } }, usage };
    },
    async decide(question, items) { return { values: items.map(() => question === 'label-fits' ? 1 : 0), usage }; },
  };
  assert.deepEqual((await runPaperAgent(input, model)).answer, []);
  model.decide = async (_question, items) => ({ values: items.map(() => 0), usage });
  assert.equal((await runPaperAgent(input, model)).why, 'bad-output');
});

test('a direct answer uses only the locally checked fact selected for the exact question', async () => {
  const fixture = contract.readerExamples.warranty;
  const paper = await pastedPaper(fixture.view.rows.flatMap((row) => row.cells.map(({ text }) => text)).join('\n'), hash);
  const model: AgentTransport = {
    async turn(view) {
      assert.equal(view.role, 'reader');
      return { reply: { kind: 'record', record: fixture.record }, usage };
    },
    async decide(question, items) {
      if (question === 'answers-goal') {
        assert.equal(items[0]?.sentence, 'How long is coverage?');
        assert.match(items[0]?.evidence ?? '', /18 months/);
      }
      // The Checker sees the label and the value, never the frame that the person reads around them.
      if (question === 'answer-check') assert.match(items[0]?.sentence ?? '', /^\S.*: 18 months\.$/);
      return { values: items.map(() => 1), usage };
    },
  };
  const value = await runPaperAgent({ paper, goal: 'How long is coverage?', today, language: 'en',
    signal: new AbortController().signal }, model);
  assert.deepEqual(value.answer, [{ text: 'The paper gives 18 months.', sign: 'paper', proof: ['p1.2'] }]);
});

test('only an exact, unambiguous cited literal can be rebound to a checked slot', async () => {
  const paper = await pastedPaper('Coverage: 18 months', hash);
  const fact = { ...amount('f1', '18', 'months', 'duration'), raw: '18 months', at: ['p1.1'] };
  const facts = new Map([['f1', fact]]);
  const input = { parts: [{ text: 'Coverage lasts 18 months.', proof: ['p1.1'] }], open: ['Call 1234.'] };
  assert.deepEqual(checkAnswer(input, facts, paper, 'en'), {
    ok: true,
    parts: [{ text: 'Coverage lasts 18 months.', evidence: 'Coverage: 18 months\nf1: 18 months', proof: ['p1.1'], sign: 'paper' }],
    missing: true,
  });
  assert.deepEqual(checkAnswer({ ...input, parts: [{ text: 'Coverage lasts 19 months.', proof: ['p1.1'] }] }, facts, paper, 'en'),
    { ok: false, why: 'unverified-value' });
  assert.deepEqual(checkAnswer({ ...input, parts: [{ text: 'Coverage lasts −18 months.', proof: ['p1.1'] }] }, facts, paper, 'en'),
    { ok: false, why: 'unverified-value' });
});

test('an answer that names no proof is never shown, and ends as not confirmed instead of as an error', async () => {
  const paper = await pastedPaper('Courtyard Cafe\nTotal INR 140.00', hash);
  const record = { ...contract.examples.reader.answer.record, tables: [], sums: [],
    fields: [{ id: 'f1', label: 'total', kind: 'money', raw: 'INR 140.00', at: ['p1.2'] }] };
  const run = (finishes: unknown[]) => {
    const left = [...finishes];
    return runPaperAgent({ paper, goal: 'Who opened the cafe?', today, language: 'en', signal: new AbortController().signal }, {
      async turn(view) {
        if (view.role === 'reader') return { reply: { kind: 'record', record }, usage };
        return { reply: { kind: 'call', call: { id: 'f', tool: 'finish', input: left.shift() } }, usage };
      },
      async decide(question, items) { return { values: items.map(() => question === 'label-fits' ? 1 : 0), usage }; },
    });
  };
  const nothing = { parts: [{ text: 'The paper does not say who opened it.', proof: [] }], open: [] };
  for (const second of [{ ...nothing, open: ['Not there.'] }, { parts: [{ text: '...', proof: ['...'] }], open: [] }]) {
    const value = await run([nothing, second]);
    assert.deepEqual([value.status, value.why, value.answer.length, value.open.length], ['done', null, 0, 1]);
    assert.doesNotMatch(value.open[0]!, /opened/);
  }
  // A proof that does not hold is something else, and stays an error.
  assert.equal((await run([{ parts: [{ text: 'Someone.', proof: ['f9'] }], open: [] }, { parts: [{ text: 'Somebody.', proof: ['f9'] }], open: [] }])).why, 'bad-output');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDate, pastedPaper, type AgentTransport } from '@unfoldit/core';
import { fake, hash, type Script } from '../../../packages/core/test/fake-model.ts';
import { AgentSession, agentMode, agentSession, forgetAgent, forgetAgents, type AgentDeps } from '../src/agent/session.ts';

const TEXT = 'Courtyard Cafe\nMeera Kulkarni, 98200 11223\nTea ₹40.00\nTotal ₹140.00';
const RECORD = {
  schema: 'paper-1', kind: 'bill', language: 'en', title: null, issuer: null, tables: [], duties: [], sums: [], unclear: [],
  fields: [{ id: 'f1', label: 'tea', kind: 'money', raw: '₹40.00', at: ['p1.3'] }, { id: 'f2', label: 'total', kind: 'money', raw: '₹140.00', at: ['p1.4'] }],
};
async function start(script: Script = {}, more: Partial<AgentDeps> = {}) {
  const model = fake({ records: [RECORD], ...script }), connected: boolean[] = [];
  const session = new AgentSession(await pastedPaper(TEXT, hash), {
    connect: async (_signal, isPrivate) => { connected.push(isPrivate); return { transport: model.transport }; },
    today: () => parseDate('2026-12-31'), language: () => 'en', current: async () => true, ...more,
  });
  return { session, connected, ...model };
}
const until = async (session: AgentSession, done: () => boolean) => {
  for (let i = 0; i < 200 && !done(); i += 1) await new Promise((resolve) => { setTimeout(resolve, 1); });
  assert.ok(done(), session.phase);
};
const total: [string, unknown] = ['finish', { parts: [{ text: 'It is {f2}.', proof: ['f2'] }], open: [] }];

test('nothing leaves before the yes, and then exactly the text that was shown', async () => {
  const { session, connected, views } = await start();
  await session.ask('What is the total?');
  assert.deepEqual([connected.length, views.length], [0, 0]);
  session.toggle('p1.1');
  const shown = session.sent.rows.flatMap((row) => row.cells.map(({ text }) => text));
  assert.deepEqual(shown, ['Meera Kulkarni, [PHONE_1]', 'Tea ₹40.00', 'Total ₹140.00']);
  await session.approve(true, 'What is the total?');
  const reader = views[0]!;
  assert.ok(reader.role === 'reader');
  assert.deepEqual(reader.rows.flatMap((row) => row.cells.map(({ text }) => text)), shown);
  assert.ok(!JSON.stringify(views).includes('98200') && !JSON.stringify(views).includes('Courtyard'));
  assert.deepEqual(connected, [true]);
});

test('one reading serves every question, and the same question again costs nothing', async () => {
  const { session, views, decisions } = await start({ calls: [total, total] });
  await session.approve(true);
  assert.deepEqual([session.reading?.record.fields.length, views.length], [2, 1]);
  await session.ask('Is that everything?');
  await session.ask('Who served?');
  assert.equal(views.filter((view) => view.role === 'reader').length, 1);
  const before = views.length + decisions.length;
  await session.ask('  is that EVERYTHING ');
  assert.equal(views.length + decisions.length, before);
  assert.deepEqual(session.exchanges.map(({ goal }) => goal), ['Who served?', 'Is that everything?']);
});

test('another text needs another yes and is read anew', async () => {
  const { session, views } = await start({ calls: [total] });
  await session.approve(false);
  session.toggle('p1.2');
  assert.deepEqual([session.approved, session.reading, session.exchanges.length], [null, null, 0]);
  await session.ask('What is the total?');
  assert.equal(views.length, 1);
  await session.approve(false);
  assert.equal(views.length, 2);
});

test('a dropped network is a pause: going on repeats the question and not the reading', async () => {
  let online = true;
  const model = fake({ records: [RECORD], calls: [total] }), { turn } = model.transport;
  const transport: AgentTransport = { ...model.transport, turn: async (view, history) => online || view.role === 'reader' ? turn(view, history) : { failed: 'offline' } };
  const { session } = await start({}, { connect: async () => ({ transport }) });
  online = false;
  await session.approve(true, 'Is that everything?');
  assert.deepEqual([session.problem, session.exchanges.length, session.reading !== null], ['offline', 0, true]);
  assert.equal(session.waiting, 'Is that everything?');
  online = true;
  await session.goOn();
  assert.deepEqual([session.problem, session.exchanges.length], [null, 1]);
  assert.equal(session.waiting, null);
  assert.equal(model.views.filter((view) => view.role === 'reader').length, 1);
});

test('a question back and a search wait for the user, with hidden values put back on this phone', async () => {
  const { session, histories, queries } = await start({
    results: [{ title: 'Rules', host: 'example.gov.in', trust: 'official' }], pages: { 'example.gov.in': 'pdf' },
    calls: [['ask_user', { text: 'Which bill do you mean?', answers: ['This'], why: 'There may be two.' }], ['research', { question: 'service charge rules India' }], total],
  });
  const running = session.approve(true, 'Is this allowed?');
  await until(session, () => session.phase === 'question');
  assert.equal(session.question?.text, 'Which bill do you mean?');
  session.answer('The one of 98200 11223');
  await until(session, () => session.phase === 'permission');
  assert.deepEqual([session.permission, queries.length], ['service charge rules India', 0]);
  session.allow(true);
  await running;
  assert.equal(queries.length, 1);
  assert.deepEqual(histories.at(-1)![0]!.result, { id: histories.at(-1)![0]!.call.id, ok: true, output: { answer: 'The one of [PHONE_1]' } });
  assert.equal(session.exchanges[0]!.answer[0]!.text, 'It is ₹140.00.');
});

test('stop ends a run at once, also one that waits, and shows nothing of it', async () => {
  const { session } = await start({ calls: [['ask_user', { text: 'Which bill?', answers: [], why: 'To know.' }], total] });
  const running = session.approve(true, 'Is this allowed?');
  await until(session, () => session.phase === 'question');
  session.stop();
  await running;
  assert.deepEqual([session.phase, session.exchanges.length, session.problem, session.question], ['idle', 0, 'cancelled', null]);
  await session.goOn(); // the question was kept
  assert.deepEqual([session.problem, session.exchanges[0]?.goal], [null, 'Is this allowed?']);
});

test('an answer about a paper that was edited meanwhile is refused', async () => {
  let same = true;
  const { session } = await start({ judge: () => { same = false; return 1; } }, { current: async () => same });
  await session.approve(true, 'How much was the tea?');
  assert.deepEqual([session.problem, session.exchanges.length], ['edited', 0]);
});

test('a proposed step is the one that is shown, with its day worked out by code', async () => {
  const { session } = await start({ calls: [
    ['note_from_user', { words: 'Friday', means: { weekday: 5 } }], ['suggest_step', { words: 'Complain', date: 'u1', daysBefore: 0 }], ['finish', { parts: [], open: [] }]] });
  await session.approve(true, 'Remind me on Friday to complain');
  const [entry] = session.exchanges;
  assert.deepEqual(entry!.steps.map(({ fact, ...step }) => ({ ...step, from: fact.from })), [{ words: 'Complain', date: '2027-01-01', daysBefore: 0, understood: true, at: [], from: 'user' }]);
  session.markSaved(entry!.id, 0);
  session.markSaved(entry!.id, 0);
  assert.deepEqual(session.exchanges[0]!.savedSteps, [0]);
});

test('the same text keeps its session across screens, a changed one does not, and locking forgets all', async () => {
  const { session: { deps } } = await start(), paper = await pastedPaper(TEXT, hash);
  const first = agentSession('case', paper, deps);
  await first.approve(true);
  assert.equal(agentSession('case', await pastedPaper(TEXT, hash), deps), first);
  assert.notEqual(agentSession('case', await pastedPaper(TEXT + '\nNew line', hash), deps), first);
  const second = agentSession('case', paper, deps);
  await second.approve(true);
  assert.ok(second.reading);
  forgetAgents();
  // A screen may still hold it. Without the yes it can do nothing.
  assert.deepEqual([second.approved, second.reading, second.exchanges.length], [null, null, 0]);
  assert.notEqual(agentSession('case', paper, deps), second);
  const third = agentSession('case', paper, deps);
  await third.approve(true);
  forgetAgent('case');
  assert.equal(third.approved, null);
  forgetAgents();
});

test('an unknown setting asks for each paper', () => assert.deepEqual([undefined, '', 'nonsense', 'public', 'off'].map(agentMode), ['ask', 'ask', 'ask', 'public', 'off']));

test('nothing more is sent once the case is changed or deleted, not even in the middle of a run', async () => {
  let there = true;
  const { session, views } = await start({ calls: [['find_lines', { words: ['Tea'] }], total], judge: () => { there = false; return 1; } }, { current: async () => there });
  await session.approve(true, 'Is this allowed?');
  assert.deepEqual([session.problem, session.exchanges.length, views.map(({ role }) => role)], ['edited', 0, ['reader']]);
});

test('a question without an answer is asked again, and so is one in another language', async () => {
  let language: 'en' | 'hi' = 'en';
  const { session, views } = await start({ calls: [['finish', { parts: [], open: [] }], total, total] }, { language: () => language });
  await session.approve(true, 'Who served?');
  await session.ask('Who served?');
  assert.deepEqual(session.exchanges.map(({ answer }) => answer.length), [0, 1]);
  language = 'hi';
  await session.ask('Who served?');
  assert.equal(views.filter(({ role }) => role === 'conductor').length, 3);
});

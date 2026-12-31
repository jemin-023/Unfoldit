import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agentHost, connectAgent } from '../src/agent/gateway.ts';

const answer = (body: unknown, status = 200) => Response.json(body, { status });
const host = 'https://agent.example.org';

test('the agent address must be an HTTPS origin or the isolated USB gateway', () => {
  assert.equal(agentHost(undefined, true), null);
  assert.equal(agentHost(host, false), host);
  assert.equal(agentHost(host + '/pages', false), null);
  assert.equal(agentHost('https://name@agent.example.org', false), null);
  assert.equal(agentHost('http://127.0.0.1:8768', false), null);
  assert.equal(agentHost('http://127.0.0.1:8768', true), 'http://127.0.0.1:8768');
});

test('a gateway with private documents disabled receives only the status call', async () => {
  const paths: string[] = [];
  const send: typeof fetch = async (input) => {
    paths.push(String(input));
    return answer({ on: true, private: false, contract: 'agent-1' });
  };
  assert.deepEqual(await connectAgent(host, new AbortController().signal, send), { failed: 'off' });
  assert.deepEqual(paths, [host + '/v1/agent/status']);
});

test('explicitly approved public papers use the public envelope', async () => {
  const requests: RequestInit[] = [];
  const send: typeof fetch = async (input, options) => {
    if (options) requests.push(options);
    const path = String(input).split('/').at(-1);
    if (path === 'status') return answer({ on: true, private: false, contract: 'agent-1' });
    if (path === 'installations') return answer({ token: 'installation' });
    if (path === 'runs') return answer({ run: 'run' });
    return answer({ values: [1], usage: { in: 1, out: 0, paise: 1 } });
  };
  const connected = await connectAgent(host, new AbortController().signal, send, { private: false });
  assert.ok('transport' in connected);
  await connected.transport.decide('supports', [{ sentence: 'The heading is public.', evidence: 'Public notice' }]);
  assert.equal(JSON.parse(String(requests.at(-1)?.body)).private, false);
});

test('the transport sends typed approved rows with the authorized run, then checks evidence', async () => {
  const calls: { path: string; body: unknown; options?: RequestInit }[] = [];
  const send: typeof fetch = async (input, options) => {
    const path = String(input).split('/').at(-1)!;
    calls.push({ path, body: options?.body ? JSON.parse(String(options.body)) : null, ...(options ? { options } : {}) });
    if (path === 'status') return answer({ on: true, private: true, contract: 'agent-1' });
    if (path === 'installations') return answer({ token: 'installation' });
    if (path === 'runs') return answer({ run: 'run' });
    if (path === 'turn') return answer({ record: {}, usage: { in: 1, out: 2, paise: 1 } });
    return answer({ values: [0.8], usage: { in: 1, out: 0, paise: 1 } });
  };
  const signal = new AbortController().signal;
  const connected = await connectAgent(host, signal, send);
  assert.ok('transport' in connected);
  const view = { role: 'reader', part: 1, parts: 1, repair: null, rows: [
    { page: 1, block: 'b1', cells: [{ alias: 'p1.1', text: 'Account [ID_1]', mark: '' }] },
  ] } as const;
  const reader = { ...view, rows: view.rows.map((row) => ({ ...row, cells: [...row.cells] })) };
  assert.deepEqual(await connected.transport.turn(reader, []), {
    reply: { kind: 'record', record: {} }, usage: { in: 1, out: 2, paise: 1 },
  });
  await connected.transport.decide('supports', [{ sentence: 'The label is present.', evidence: 'Account [ID_1]' }]);
  assert.deepEqual(calls.map(({ path }) => path), ['status', 'installations', 'runs', 'turn', 'decide']);
  assert.deepEqual(calls[3]?.body, { run: 'run', contract: 'agent-1', private: true, view: reader, history: [] });
  assert.equal(new Headers(calls[3]?.options?.headers).get('authorization'), 'Bearer installation');
  assert.equal(calls[3]?.options?.credentials, 'omit');
});

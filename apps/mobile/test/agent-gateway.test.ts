import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agentHost, connectAgent, takesPrivate } from '../src/agent/gateway.ts';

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
  assert.deepEqual(await connectAgent(host, new AbortController().signal, send), { failed: 'public-only' });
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

test('the token is kept between runs, and one that no longer counts is replaced once', async () => {
  let kept: string | null = null, valid = 'token-1', made = 0;
  const paths: string[] = [], tokens = { read: async () => kept, write: async (token: string | null) => { kept = token; } };
  const send: typeof fetch = async (input, options) => {
    const path = String(input).split('/').at(-1)!;
    paths.push(path);
    if (path === 'status') return answer({ on: true, private: true, search: false, contract: 'agent-1' });
    if (path === 'installations') { valid = `token-${made += 1}`; return new Headers(options?.headers).get('x-unfoldit-demo') === 'open' ? answer({ token: valid }) : answer({ code: 'token' }, 401); }
    return new Headers(options?.headers).get('authorization') === `Bearer ${valid}` ? answer({ run: 'run' }) : answer({ code: 'token' }, 401);
  };
  const connect = (installationCode = 'open') => connectAgent(host, new AbortController().signal, send, { private: true, tokens, installationCode });
  assert.deepEqual(await connect('wrong'), { failed: 'code' });
  assert.ok('transport' in await connect());
  assert.ok('transport' in await connect());
  assert.deepEqual(paths.filter((path) => path === 'installations').length, 2);
  valid = 'another';
  const again = await connect();
  assert.ok('transport' in again && again.transport.search === undefined);
  assert.equal(kept, valid);
});

test('results and pages of the web are taken only in their own shape', async () => {
  const page = { lines: ['A rule'], title: 'Rules', host: 'example.gov.in', url: 'https://example.gov.in/a', published: null, readAt: '2026-12-31T10:00:00Z', trust: 'official', cut: false };
  let next: unknown = page;
  const send: typeof fetch = async (input) => {
    const path = String(input).split('/').at(-1);
    if (path === 'status') return answer({ on: true, private: true, search: true, contract: 'agent-1' });
    if (path === 'installations') return answer({ token: 't' });
    if (path === 'runs') return answer({ run: 'r' });
    if (path === 'search') return answer({ results: [{ id: 'r1', title: 'Rules', host: 'example.gov.in', note: 'n', trust: 'official', snippet: 'x' }, { id: 'r2', trust: 'king' }, null] });
    return answer(next);
  };
  const connected = await connectAgent(host, new AbortController().signal, send);
  assert.ok('transport' in connected && connected.transport.search && connected.transport.page);
  const found = await connected.transport.search('rules', null);
  assert.ok('results' in found && found.results.length === 1);
  assert.deepEqual(await connected.transport.page('n'), { page });
  for (const [wrong, expected] of [[{ ...page, url: 'http://example.gov.in/a' }, 'failed'], [{ ...page, url: 'https://evil.example/a' }, 'failed'], [{ ...page, url: 'intent://x' }, 'failed'], [{ ...page, lines: [1] }, 'failed'],
    [{ failure: 'pdf' }, 'unread']] as const) { next = wrong; assert.ok(expected in await connected.transport.page('n'), JSON.stringify(wrong)); }
});

test('a line that drops in the middle of a run is a pause, and an answer that nobody can read is not', async () => {
  let turn: () => Response = () => { throw new TypeError('Network request failed'); };
  const send: typeof fetch = async (input) => {
    const path = String(input).split('/').at(-1);
    return path === 'status' ? answer({ on: true, private: true, contract: 'agent-1' }) : path === 'installations' ? answer({ token: 'installation' }) : path === 'runs' ? answer({ run: 'run' }) : turn();
  };
  const connected = await connectAgent(host, new AbortController().signal, send);
  assert.ok('transport' in connected);
  const ask = () => connected.transport.decide('supports', [{ sentence: 'a', evidence: 'b' }]);
  assert.deepEqual(await ask(), { failed: 'offline' });
  turn = () => new Response('<html>', { status: 200 });
  assert.deepEqual(await ask(), { failed: 'unclear' });
});

test('whether private papers are taken is asked with nothing about a paper, and no answer is not a no', async () => {
  const seen: unknown[] = [], say = (body: unknown): typeof fetch => async (input, options) => { seen.push([String(input), options?.body]); return answer(body); };
  assert.deepEqual([await takesPrivate(host, say({ on: true, private: false })), await takesPrivate(host, say({ on: true, private: true })), await takesPrivate(host, say({ on: false }))], [false, true, null]);
  assert.equal(await takesPrivate(host, async () => { throw new TypeError('offline'); }), null);
  assert.deepEqual(seen[0], [host + '/v1/agent/status', undefined]);
});

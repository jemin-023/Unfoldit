import type { AgentTransport, ModelFailure, ModelReply, Usage } from '@unfoldit/core';

export function agentHost(input: string | undefined, testApp: boolean): string | null {
  if (!input) return null;
  try {
    const url = new URL(input);
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
    if (testApp && url.protocol === 'http:' && url.hostname === '127.0.0.1' && url.port === '8768') return url.origin;
    return url.protocol === 'https:' ? url.origin : null;
  } catch {
    return null;
  }
}

export const configuredAgentHost = agentHost(process.env.EXPO_PUBLIC_AGENT_HOST, process.env.EXPO_PUBLIC_DRAFTS === '1');
const version = 'agent-1';
const none: Usage = { in: 0, out: 0, paise: 0 };
const installations = new Map<string, string>();

type Wire = Record<string, unknown>;
type Failure = { failed: ModelFailure };
type Response = { body: Wire } | Failure;

function readUsage(body: Wire): Usage | null {
  if (body['usage'] === undefined && (body['invalid'] === true || body['tooLong'] === true)) return none;
  const shape = body['usage'];
  if (!shape || typeof shape !== 'object') return null;
  const { in: usedIn, out, paise } = shape as Partial<Usage>;
  const valid = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
  return valid(usedIn) && valid(out) && valid(paise) ? { in: usedIn, out, paise } : null;
}

/** Tokens live for one approved run in the phone's memory. */
export async function connectAgent(
  host: string, signal: AbortSignal, send: typeof fetch = fetch,
  options: { private: boolean; installationCode?: string } = { private: true },
):
  Promise<{ transport: AgentTransport } | Failure> {
  let token = send === fetch ? installations.get(host) : undefined;
  const call = async (path: string, payload?: Wire): Promise<Response> => {
    if (signal.aborted) return { failed: 'offline' };
    const controller = new AbortController();
    const halt = () => controller.abort();
    signal.addEventListener('abort', halt, { once: true });
    const timer = setTimeout(halt, 60_000);
    try {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (payload) headers['Content-Type'] = 'application/json';
      if (token) headers['Authorization'] = 'Bearer ' + token;
      if (path === 'installations' && options.installationCode) headers['X-UnfoldIt-Demo'] = options.installationCode;
      const response = await send(host + '/v1/agent/' + path, {
        method: payload ? 'POST' : 'GET', headers, credentials: 'omit', redirect: 'error', signal: controller.signal,
        ...(payload ? { body: JSON.stringify(payload) } : {}),
      });
      if (response.status === 409) return { failed: 'update' };
      if (response.status === 401) {
        installations.delete(host);
        return { failed: 'off' };
      }
      if (response.status === 403) return { failed: 'off' };
      const body: unknown = await response.json();
      if (typeof body !== 'object' || body === null || Array.isArray(body)) return { failed: 'unclear' };
      if (response.status === 429) return { failed: Reflect.get(body, 'code') === 'used-up' ? 'used-up' : 'busy' };
      if (response.status === 503) return { failed: 'busy' };
      return response.ok ? { body: body as Wire } : { failed: 'unclear' };
    } catch {
      return { failed: payload ? 'unclear' : 'offline' };
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', halt);
    }
  };
  const status = await call('status');
  if ('failed' in status) return status;
  if (status.body['contract'] !== version) return { failed: 'update' };
  if (status.body['on'] !== true || (options.private && status.body['private'] !== true)) return { failed: 'off' };
  if (!token) {
    const installed = await call('installations', {});
    if ('failed' in installed) return installed;
    if (typeof installed.body['token'] !== 'string') return { failed: 'unclear' };
    token = installed.body['token'];
    if (send === fetch) installations.set(host, token);
  }
  const opened = await call('runs', {});
  if ('failed' in opened) return opened;
  const run = opened.body['run'];
  if (typeof run !== 'string') return { failed: 'unclear' };
  const envelope = { run, contract: version, private: options.private };

  return { transport: {
    async turn(view, history) {
      const response = await call('turn', { ...envelope, view, history });
      if ('failed' in response) return response;
      const { body } = response;
      const usage = readUsage(body);
      if (!usage) return { failed: 'unclear' };
      const reported = body['call'];
      let reply: ModelReply = { kind: 'invalid' };
      if (body['tooLong'] === true) reply = { kind: 'too-long' };
      else if ('record' in body) reply = { kind: 'record', record: body['record'] };
      else if (reported && typeof reported === 'object') {
        const { id, tool, input } = reported as Wire;
        if (typeof id === 'string' && typeof tool === 'string') reply = { kind: 'call', call: { id, tool, input } };
      }
      return { usage, reply };
    },
    async decide(question, items) {
      const response = await call('decide', { ...envelope, question, items });
      if ('failed' in response) return response;
      const values = response.body['values'];
      const usage = readUsage(response.body);
      if (!usage || !Array.isArray(values) || values.length !== items.length
          || !values.every((value: unknown) => typeof value === 'number' && value >= 0 && value <= 1)) return { failed: 'unclear' };
      return { values, usage };
    },
  } };
}

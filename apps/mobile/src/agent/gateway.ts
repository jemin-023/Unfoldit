import type { SeenLine } from '../vision';
import type { AgentTransport, ModelFailure, ModelReply, Usage, WebPage, WebResult } from '@unfoldit/core';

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
type Heard<T> = Promise<T | { failed: ModelFailure }>;
/** One page picture to lines, one spoken question to words, one answer to sound. */
export interface AgentSenses {
  look(picture: string, language: 'en' | 'hi'): Heard<{ lines: SeenLine[] }>;
  hear(sound: string, language: 'en' | 'hi'): Heard<{ text: string }>;
  speak(text: string, language: 'en' | 'hi'): Heard<{ sound: string }>;
}
/** A public page that is being watched, read again right now. */
export type ReadAgain = (url: string) => Promise<{ page: WebPage } | { unread: string } | { failed: ModelFailure }>;
const none: Usage = { in: 0, out: 0, paise: 0 };
const installations = new Map<string, string>();

type Wire = Record<string, unknown>;
type Failure = { failed: ModelFailure };
type Response = { body: Wire } | Failure;

function readUsage(body: Wire): Usage | null {
  if (body['usage'] === undefined && (body['invalid'] === true || body['tooLong'] === true)) return none;
  const shape = body['usage'];
  if (!shape || typeof shape !== 'object') return null;
  const { in: usedIn, out, paise, cached, milli } = shape as Partial<Usage>;
  const valid = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
  return valid(usedIn) && valid(out) && valid(paise)
    ? { in: usedIn, out, paise, ...(valid(cached) ? { cached } : {}), ...(valid(milli) ? { milli } : {}) } : null;
}

const TRUST = ['official', 'institution', 'other'];
const text = (value: unknown): value is string => typeof value === 'string';
function readResults(value: unknown): WebResult[] | null {
  if (!Array.isArray(value)) return null;
  return value.slice(0, 5).flatMap((entry: Partial<WebResult> | null) => entry && text(entry.id) && text(entry.title) && text(entry.host) && text(entry.note) && TRUST.includes(entry.trust ?? '')
    ? [{ id: entry.id, title: entry.title, host: entry.host, note: entry.note, trust: entry.trust!, snippet: text(entry.snippet) ? entry.snippet : '' }] : []);
}
function readWebPage(value: Wire): WebPage | null {
  const { lines, title, host, url, published, readAt, trust, cut } = value;
  if (!Array.isArray(lines) || !lines.every(text) || !text(title) || !text(host) || !text(url) || !text(readAt) || !TRUST.includes(String(trust))) return null;
  // The address is opened only by a tap, and only as https on the host that is shown.
  try { const address = new URL(url); if (address.protocol !== 'https:' || address.hostname !== host && address.hostname.replace(/^www\./, '') !== host.replace(/^www\./, '')) return null; } catch { return null; }
  return { lines, title, host, url, published: text(published) ? published : null, readAt, trust: trust as WebPage['trust'], cut: cut === true };
}

function readAnswer(body: Wire): { page: WebPage } | { unread: string } | Failure {
  const { failure } = body;
  if (typeof failure === 'string') return { unread: /^[a-z-]{1,30}$/.test(failure) ? failure : 'failed' };
  const page = readWebPage(body);
  return page ? { page } : { failed: 'unclear' };
}

/** Where the token of this phone is kept. In the app that is the vault, so that opening the app again does not use up a new one. */
export interface TokenPlace { read(): Promise<string | null>; write(token: string | null): Promise<void> }

/** Opens one approved run. */
/** Whether this gateway takes private papers at all, so that the right question is asked at once. It carries nothing about a paper. Null: nobody answered. */
export async function takesPrivate(host: string, send: typeof fetch = fetch): Promise<boolean | null> {
  try {
    const response = await send(host + '/v1/agent/status', { headers: { Accept: 'application/json' }, credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(5_000) });
    const body = await response.json() as { on?: unknown; private?: unknown };
    return response.ok && body.on === true ? body.private === true : null;
  } catch { return null; }
}

export async function connectAgent(
  host: string, signal: AbortSignal, send: typeof fetch = fetch,
  options: { private: boolean; installationCode?: string; tokens?: TokenPlace } = { private: true },
):
  Promise<{ transport: AgentTransport; senses: AgentSenses | null; again: ReadAgain | null } | Failure> {
  const { tokens } = options;
  let token = (tokens ? await tokens.read() : send === fetch ? installations.get(host) : undefined) ?? undefined;
  const keep = async (next: string | null) => {
    token = next ?? undefined;
    if (tokens) await tokens.write(next);
    else if (send === fetch) { if (next) installations.set(host, next); else installations.delete(host); }
  };
  let running = false;
  const call = async (path: string, payload?: Wire): Promise<Response> => {
    if (signal.aborted) return { failed: 'offline' };
    const controller = new AbortController();
    let late = false;
    const halt = () => controller.abort();
    signal.addEventListener('abort', halt, { once: true });
    const timer = setTimeout(() => { late = true; halt(); }, 60_000);
    let answered = false;
    try {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (payload) headers['Content-Type'] = 'application/json';
      if (token) headers['Authorization'] = 'Bearer ' + token;
      if (path === 'installations' && options.installationCode) headers['X-UnfoldIt-Demo'] = options.installationCode;
      const response = await send(host + '/v1/agent/' + path, {
        method: payload ? 'POST' : 'GET', headers, credentials: 'omit', redirect: 'error', signal: controller.signal,
        ...(payload ? { body: JSON.stringify(payload) } : {}),
      });
      answered = true;
      if (response.status === 409) return { failed: 'update' };
      if (response.status === 401) return { failed: running ? 'unclear' : 'code' };
      if (response.status === 403) return { failed: 'off' };
      const body: unknown = await response.json();
      if (typeof body !== 'object' || body === null || Array.isArray(body)) return { failed: 'unclear' };
      if (response.status === 429) return { failed: Reflect.get(body, 'code') === 'used-up' ? 'used-up' : 'busy' };
      if (response.status === 503) return { failed: 'busy' };
      return response.ok ? { body: body as Wire } : { failed: 'unclear' };
    } catch {
      return { failed: late || answered ? 'unclear' : 'offline' };
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', halt);
    }
  };
  const status = await call('status');
  if ('failed' in status) return status;
  if (status.body['contract'] !== version) return { failed: 'update' };
  if (status.body['on'] !== true) return { failed: 'off' };
  if (options.private && status.body['private'] !== true) return { failed: 'public-only' };
  const install = async (): Promise<Failure | null> => {
    const installed = await call('installations', {});
    if ('failed' in installed) return installed;
    if (typeof installed.body['token'] !== 'string') return { failed: 'unclear' };
    await keep(installed.body['token']);
    return null;
  };
  const held = token !== undefined;
  if (!held) { const failed = await install(); if (failed) return failed; }
  let opened = await call('runs', {});
  // A token ends after a week, or when the gateway got a new key. Then this phone asks for another one, once.
  if (held && 'failed' in opened && opened.failed === 'code') {
    await keep(null);
    const failed = await install();
    if (failed) return failed;
    opened = await call('runs', {});
  }
  if ('failed' in opened) return opened;
  const run = opened.body['run'];
  if (typeof run !== 'string') return { failed: 'unclear' };
  running = true;
  const envelope = { run, contract: version, private: options.private };

  const sense = async (path: 'look' | 'hear' | 'speak', field: string, value: string, language: 'en' | 'hi') => call(path, { ...envelope, language, [field]: value });
  const senses: AgentSenses | null = status.body['senses'] !== true ? null : {
    async look(picture, language) {
      const response = await sense('look', 'picture', picture, language);
      if ('failed' in response) return response;
      const lines = response.body['lines'];
      const good = (line: unknown): line is SeenLine => typeof line === 'object' && line !== null && typeof (line as SeenLine).text === 'string' && (line as SeenLine).text.trim() !== '' && (line as SeenLine).text.length <= 2_000
        && Array.isArray((line as SeenLine).box) && (line as SeenLine).box.length === 4 && (line as SeenLine).box.every((v) => typeof v === 'number' && v >= 0 && v <= 1.001);
      return Array.isArray(lines) && lines.length <= 400 && lines.every(good) ? { lines } : { failed: 'unclear' };
    },
    async hear(sound, language) {
      const response = await sense('hear', 'sound', sound, language);
      if ('failed' in response) return response;
      const text = response.body['text'];
      return typeof text === 'string' && text.length <= 300 ? { text } : { failed: 'unclear' };
    },
    async speak(text, language) {
      const response = await sense('speak', 'text', text, language);
      if ('failed' in response) return response;
      const sound = response.body['sound'];
      return typeof sound === 'string' && sound.length > 0 ? { sound } : { failed: 'unclear' };
    },
  };

  const again: ReadAgain | null = status.body['watch'] !== true ? null : async (url) => {
    const response = await call('watch', { ...envelope, url });
    return 'failed' in response ? response : readAnswer(response.body);
  };

  return { senses, again, transport: {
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
    ...(status.body['search'] !== true ? {} : {
      async search(query: string, site: string | null) {
        const response = await call('search', { ...envelope, query, site });
        if ('failed' in response) return response;
        const results = readResults(response.body['results']);
        return results ? { results } : { failed: 'unclear' as const };
      },
      async page(note: string) {
        const response = await call('page', { ...envelope, note });
        if ('failed' in response) return response;
        return readAnswer(response.body);
      },
    }),
  } };
}

import type { AgentTransport, AgentView, AgentTurn, WebPage } from '../src/index.ts';

export const usage = { in: 100, out: 20, paise: 1, milli: 400 };
export const hash = async (text: string) => text;

export interface Script {
  /** The record of the Reader, for each part in order. The last one is used again. */
  records?: unknown[];
  /** What the Conductor proposes, turn by turn. After the last one it finishes empty. */
  calls?: [tool: string, input: unknown][];
  researcher?: [tool: string, input: unknown][];
  drafts?: unknown[];
  /** 1 unless this says otherwise. */
  judge?: (question: string, item: { sentence: string; evidence: string }, index: number) => number;
  results?: { title: string; host: string; trust: 'official' | 'institution' | 'other' }[];
  pages?: Record<string, string[] | string>;
}

/** A stand-in that does what a script says and writes down everything it was sent. */
export function fake(script: Script) {
  const views: AgentView[] = [], histories: AgentTurn[][] = [], decisions: string[] = [], queries: string[] = [], notes: string[] = [];
  const left = { records: [...(script.records ?? [])], calls: [...(script.calls ?? [])], researcher: [...(script.researcher ?? [])], drafts: [...(script.drafts ?? [])] };
  let calls = 0;
  const transport: AgentTransport = {
    async turn(view, history) {
      views.push(structuredClone(view));
      histories.push(structuredClone([...history]));
      if (view.role === 'reader') {
        const record = left.records.length > 1 ? left.records.shift() : left.records[0];
        return { usage, reply: record === undefined ? { kind: 'invalid' } : record === 'too-long' ? { kind: 'too-long' } : { kind: 'record', record } };
      }
      if (view.role === 'writer') return { usage, reply: left.drafts.length ? { kind: 'record', record: left.drafts.shift() } : { kind: 'invalid' } };
      const next = view.role === 'researcher' ? left.researcher.shift() ?? ['report', { findings: [] }] as const : left.calls.shift() ?? ['finish', { parts: [], open: [] }] as const;
      return { usage, reply: { kind: 'call', call: { id: `call-${calls += 1}`, tool: next[0], input: next[1] } } };
    },
    async decide(question, items) {
      decisions.push(question);
      return { usage: { ...usage, out: 0 }, values: items.map((item, index) => script.judge ? script.judge(question, item, index) : question === 'answers-goal' ? 0 : 1) };
    },
  };
  if (script.results) {
    transport.search = async (query) => {
      queries.push(query);
      return { results: script.results!.map((result, i) => ({ ...result, id: `r${i + 1}`, snippet: 'A snippet', note: `note:${result.host}` })) };
    };
    transport.page = async (note) => {
      notes.push(note);
      const host = note.slice(5), lines = script.pages?.[host] ?? 'empty';
      if (typeof lines === 'string') return { unread: lines };
      const page: WebPage = { title: `Page of ${host}`, host, url: `https://${host}/page`, published: null, readAt: '2026-12-31T10:00:00Z',
        trust: script.results!.find((result) => result.host === host)?.trust ?? 'other', lines, cut: false };
      return { page };
    };
  }
  return { transport, views, histories, decisions, queries, notes };
}

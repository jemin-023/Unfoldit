import contract from './contract.json' with { type: 'json' };
import type { Meter } from './meter.ts';
import { safeQuery } from './query.ts';
import type { AgentTransport, WebPage, WebResult } from './transport.ts';
import { checkWords } from './words.ts';
import type { CivilDate } from '../values.ts';
import type { AgentFinding, AgentToolCall, AgentTurn, Fact, StopReason, TraceRow } from './types.ts';

interface ResearchInput {
  question: string;
  today: CivilDate;
  /** For the check of every query. The Researcher itself never gets a word of it. */
  facts: readonly Fact[];
  issuer: string | null;
  issuerAllowed: boolean;
}
type Found = { findings: AgentFinding[]; why: null } | { findings: AgentFinding[]; why: StopReason | 'nothing-found' };

const same = (text: string) => text.normalize('NFKC').split(/\s+/).filter(Boolean).join(' ').toLowerCase();
const LINES = 40, CHARACTERS = 5_000;

/** The lines that share words with what is looked for, each with its neighbours. A whole page would cost far more and help little. */
export function linesAbout(lines: readonly string[], wanted: string): string[] {
  const words = [...new Set(same(wanted).split(/[^\p{L}\p{M}\p{N}]+/u).filter((word) => word.length > 2))];
  const score = lines.map((line) => { const text = same(line); return words.filter((word) => text.includes(word)).length; });
  const best = [...lines.keys()].filter((i) => score[i]! > 0).sort((a, b) => score[b]! - score[a]! || a - b);
  const chosen = new Set<number>();
  let characters = 0;
  const take = (i: number) => {
    const line = lines[i];
    if (line === undefined || chosen.has(i) || chosen.size >= LINES || characters + line.length > CHARACTERS) return;
    chosen.add(i);
    characters += line.length;
  };
  for (const i of best) { take(i); take(i - 1); take(i + 1); }
  if (!best.length) lines.forEach((_, i) => take(i));
  return [...chosen].sort((a, b) => a - b).map((i) => lines[i]!);
}

const REACH = 300;
/**
 * The quote with the rest of its sentence, or null if the page does not hold it. A part alone can say the opposite of the whole:
 * "eligible for a full refund" can stand in "students who leave are not eligible for a full refund".
 */
export function wholeSentence(lines: readonly string[], quote: string): string | null {
  const plain = (text: string) => text.normalize('NFKC').split(/\s+/).filter(Boolean).join(' ');
  const kept = lines.map(plain).filter(Boolean), page = kept.join(' '), wanted = plain(quote), folded = page.toLowerCase();
  if (!wanted || folded.length !== page.length) return null;
  const letter = /[\p{L}\p{M}\p{N}]/u, begins = new Set<number>();
  kept.reduce((at, line) => { begins.add(at); return at + line.length + 1; }, 0);
  for (let at = folded.indexOf(wanted.toLowerCase()); at !== -1; at = folded.indexOf(wanted.toLowerCase(), at + 1)) {
    const end = at + wanted.length;
    if (letter.test(page[at - 1] ?? '') && letter.test(page[at]!) || letter.test(page[end] ?? '') && letter.test(page[end - 1]!)) continue;
    const before = page.slice(Math.max(0, at - REACH), at), after = page.slice(end, end + REACH);
    const starts = [...before.matchAll(/[.?!।]\s/g)].at(-1), stops = /[.?!।](?=\s|$)/.exec(after);
    // A capital letter at the beginning of a line begins a sentence, so a heading above it is not part of it.
    const from = begins.has(at) && /[\p{Lu}\p{N}]/u.test(page[at]!) ? '' : starts ? before.slice(starts.index + 2) : at > REACH ? '…' + before.replace(/^\S*\s/, '') : before;
    const to = /[.?!।]$/.test(page.slice(at, end)) ? '' : stops ? after.slice(0, stops.index + 1) : page.length > end + REACH ? after.replace(/\s\S*$/, '') + '…' : after;
    return from + page.slice(at, end) + to;
  }
  return null;
}

/**
 * The Researcher. It gets one public question, never the paper. It names a result of its own search and never an address,
 * and what it reports counts only if the quote stands on the page that was fetched.
 */
export async function runResearch(input: ResearchInput, transport: Required<Pick<AgentTransport, 'turn' | 'search' | 'page'>>, meter: Meter, note: (row: TraceRow) => void): Promise<Found> {
  const { question, today, facts, issuer, issuerAllowed } = input;
  const limits = contract.limits.researcher;
  const results = new Map<string, WebResult>();
  const pages = new Map<string, WebPage>();
  const history: AgentTurn[] = [];
  let searches = 0, opened = 0, errors = 0, failed: StopReason | null = null;

  const search = async (query: string, site: string | null): Promise<{ output: unknown } | { refused: string }> => {
    if (searches >= limits.searches) return { refused: 'limit' };
    const why = safeQuery(query, facts, issuer, issuerAllowed);
    if (why) return { refused: why };
    searches += 1;
    note({ kind: 'search', key: 'searched', params: { words: query.split(/\s+/).join(' ').trim() } });
    const answer = await transport.search(query, site);
    if ('failed' in answer) { failed = answer.failed; return { refused: 'unavailable' }; }
    if (!answer.results.length) return { refused: 'nothing-found' };
    const listed = answer.results.map((result) => {
      const known = [...results.values()].find((old) => old.host === result.host && old.title === result.title);
      const id = known?.id ?? `r${results.size + 1}`;
      results.set(id, { ...result, id });
      return { id, title: result.title, host: result.host, trust: result.trust, snippet: result.snippet.slice(0, 300) };
    });
    return { output: listed };
  };

  const read = async (id: string, lookFor: string): Promise<{ output: unknown } | { refused: string }> => {
    const result = results.get(id);
    if (!result) return { refused: 'unknown-result' };
    let page = pages.get(id);
    if (!page) {
      if (opened >= limits.pages) return { refused: 'limit' };
      opened += 1;
      const answer = await transport.page(result.note);
      if ('failed' in answer) { failed = answer.failed; return { refused: 'unavailable' }; }
      if ('unread' in answer) {
        note({ kind: 'page', key: answer.unread === 'pdf' ? 'pdf' : 'unread', params: { host: result.host } });
        return { refused: answer.unread };
      }
      page = answer.page;
      pages.set(id, page);
      note({ kind: 'page', key: 'opened', params: { host: page.host, trust: page.trust } });
    }
    return { output: { id, title: page.title, trust: page.trust, published: page.published, lines: linesAbout(page.lines, lookFor + ' ' + question) } };
  };

  const report = (reported: unknown): AgentFinding[] => {
    const list = (reported as { findings?: unknown } | null)?.findings;
    if (!Array.isArray(list)) return [];
    return list.slice(0, 5).flatMap((entry: { says?: unknown; quote?: unknown; result?: unknown } | null) => {
      if (!entry || typeof entry.says !== 'string' || typeof entry.quote !== 'string' || typeof entry.result !== 'string') return [];
      const page = pages.get(entry.result), length = same(entry.quote).length;
      const quote = page && length >= 8 && length <= 600 ? wholeSentence(page.lines, entry.quote) : null;
      if (!page || quote === null) return [];
      const { title, host, url, published, readAt, trust } = page;
      return [{ says: entry.says.length <= 300 && !checkWords(entry.says, new Map()) ? entry.says : '', quote,
        source: { title, host, url, published, readAt, trust } }];
    });
  };

  // The first search needs no thinking: it is the question itself. That saves one turn of the model in every research.
  const first = await search(question, null);
  if ('refused' in first) return { findings: [], why: failed ?? 'nothing-found' };
  const opening: AgentToolCall = { id: 'first-search', tool: 'web_search', input: { question, site: null } };
  history.push({ call: opening, result: { id: opening.id, ok: true, output: first.output } });

  for (let turn = 1; turn < limits.turns; turn += 1) {
    const stopped = meter.stop();
    if (stopped) return { findings: [], why: stopped };
    const response = await transport.turn({
      role: 'researcher', question, today, left: { searches: limits.searches - searches, pages: limits.pages - opened },
      repair: errors ? 'Return one allowed tool call.' : null,
    }, history);
    if ('failed' in response) return { findings: [], why: response.failed };
    meter.add(response.usage);
    if (response.reply.kind !== 'call') {
      errors += 1;
      if (errors >= 2) return { findings: [], why: 'bad-output' };
      continue;
    }
    const { call } = response.reply;
    const { question: words, site, result, lookFor } = (call.input ?? {}) as Record<string, unknown>;
    if (call.tool === 'report') {
      const findings = report(call.input);
      return findings.length ? { findings, why: null } : { findings, why: 'nothing-found' };
    }
    const done = call.tool === 'web_search' && typeof words === 'string' ? await search(words, typeof site === 'string' ? site : null)
      : call.tool === 'web_read' && typeof result === 'string' ? await read(result, typeof lookFor === 'string' ? lookFor : '')
      : { refused: 'tool-unavailable' };
    if ('refused' in done) note({ kind: 'refused', key: done.refused, params: {} });
    history.push({ call, result: 'refused' in done ? { id: call.id, ok: false, refused: done.refused } : { id: call.id, ok: true, output: done.output } });
  }
  return { findings: [], why: 'turns' };
}

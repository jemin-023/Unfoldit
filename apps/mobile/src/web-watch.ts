/**
 * A public web page that the user watches for one saved paper. The page is found by a search or given as a link, and the user picks it.
 * Its lines are kept in the vault. What changed is found here by comparing lines, never by a model, so nothing in it can be made up.
 */
import type { AgentTransport, WebPage } from '@unfoldit/core';
import type { ReadAgain } from './agent/gateway.ts';

export interface PageChange { at: string; added: string[]; removed: string[]; more: number }
export interface WebWatch {
  /** What the user searched for when choosing the page. */
  words: string;
  url: string; host: string; title: string; lines: string[]; cut: boolean; since: string; checkedAt: string;
  failedAt: string | null; changes: PageChange[]; unseen: boolean;
}
/** `wanted`: the user chose "Track changes" when adding the paper and has not picked a page yet. */
export type Saved = WebWatch | 'wanted' | null;

export const AGAIN_HOURS = 6, RETRY_MINUTES = 30;
const SHOWN = 12, KEPT = 10, HOUR = 3_600_000, NAME = 'web-watch.';
/** Lines that change by themselves: clocks, counters and the like. They say nothing about the notice. */
const NOISE = /\b\d{1,2}:\d{2}(?::\d{2})?\b|last (?:updated|modified|reviewed)|visitors?\b|page views?|hit counter|©|copyright/i;
const plain = (line: string) => line.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();

/** Null when nothing that counts is different. A line that only moved is not a change. */
export function compareLines(before: readonly string[], after: readonly string[]): Omit<PageChange, 'at'> | null {
  const only = (from: readonly string[], other: readonly string[]) => {
    const seen = new Set(other.map(plain));
    return from.filter((line) => { const p = plain(line); if (!p || seen.has(p)) return false; seen.add(p); return !NOISE.test(line); });
  };
  const added = only(after, before), removed = only(before, after);
  if (!added.length && !removed.length) return null;
  return { added: added.slice(0, SHOWN), removed: removed.slice(0, SHOWN), more: Math.max(0, added.length - SHOWN) + Math.max(0, removed.length - SHOWN) };
}

export const isWatchDue = (w: WebWatch, now: Date) => now.getTime() - Date.parse(w.checkedAt) >= AGAIN_HOURS * HOUR
  && (!w.failedAt || now.getTime() - Date.parse(w.failedAt) >= RETRY_MINUTES * 60_000);

export const startWatch = (page: WebPage, now: Date, words = ''): WebWatch => ({
  words: safeWords(words),
  url: page.url, host: page.host, title: page.title || page.host, lines: [...page.lines], cut: page.cut, since: now.toISOString(), checkedAt: now.toISOString(), failedAt: null, changes: [], unseen: false,
});
/** What was kept before stays the base until the page could be read again. */
export function afterLook(w: WebWatch, seen: Awaited<ReturnType<ReadAgain>>, now: Date): WebWatch {
  if (!('page' in seen)) return { ...w, failedAt: now.toISOString() };
  const change = compareLines(w.lines, seen.page.lines);
  return {
    ...w, lines: [...seen.page.lines], cut: seen.page.cut, checkedAt: now.toISOString(), failedAt: null,
    ...(change ? { changes: [{ at: now.toISOString(), ...change }, ...w.changes].slice(0, KEPT), unseen: true } : {}),
  };
}

/** First words for the search, from the top of the paper. Links, addresses and long numbers are left out, and the user sees and edits the rest. */
export const safeWords = (text: string) => text.replace(/\S*@\S*|https?:\S*|(?:\d[\s.()+/-]*){5,}/gi, ' ').replace(/\s+/g, ' ').trim();
export function firstWords(lines: readonly string[]): string {
  const clean = lines.map(safeWords).filter((l) => /\p{L}{3}/u.test(l));
  let out = '';
  for (const line of clean.slice(0, 3)) { if (`${out} ${line}`.length > 110) break; out = `${out} ${line}`.trim(); }
  return out || (clean[0] ?? '').slice(0, 110);
}
/** A link the user typed instead of words. */
export function asLink(text: string): string | null {
  const t = text.trim();
  if (!/^https:\/\/\S+$/i.test(t)) return null;
  try { const u = new URL(t); return u.username || u.password ? null : u.href; } catch { return null; }
}

const address = (url: string) => { try { const u = new URL(url); return u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search; } catch { return ''; } };
/** For a gateway that cannot open an address again: the page is searched on its own site, and only the very same address counts. */
export const againBySearch = (way: Pick<AgentTransport, 'search' | 'page'>, words: readonly string[]): ReadAgain => async (url) => {
  if (!way.search || !way.page) return { failed: 'off' };
  const host = new URL(url).hostname.replace(/^www\./, ''), opened = new Set<string>();
  let unread: string | null = null;
  for (const query of new Set([...words.map((w) => w.slice(0, 200)).filter(Boolean), host])) {
    const found = await way.search(query, host);
    if ('failed' in found) return found;
    for (const r of found.results) {
      if (opened.has(r.title)) continue;
      opened.add(r.title);
      const seen = await way.page(r.note);
      if ('failed' in seen) return seen;
      if ('unread' in seen) unread ??= seen.unread;
      else if (address(seen.page.url) === address(url)) return seen;
    }
  }
  return { unread: unread ?? 'not-found' };
};

/** The part of the vault that is needed here. */
export interface Place { settings(): Promise<Record<string, string>>; set(name: string, value: string): Promise<void> }
function parse(text: string | undefined): Saved {
  if (!text) return null;
  if (text === 'wanted') return 'wanted';
  try { const w = JSON.parse(text) as WebWatch; return typeof w.url === 'string' && Array.isArray(w.lines) && Array.isArray(w.changes) ? w : null; } catch { return null; }
}
export const readWatch = async (place: Place, caseId: string): Promise<Saved> => parse((await place.settings())[NAME + caseId]);
export const saveWatch = (place: Place, caseId: string, w: Saved) => place.set(NAME + caseId, w === null ? '' : w === 'wanted' ? w : JSON.stringify(w));
export async function allWatches(place: Place): Promise<{ caseId: string; watch: WebWatch }[]> {
  return Object.entries(await place.settings()).flatMap(([name, value]) => { const watch = name.startsWith(NAME) ? parse(value) : null; return watch && watch !== 'wanted' ? [{ caseId: name.slice(NAME.length), watch }] : []; });
}

/** Looks at one page. The watch is read again before writing: it may have been stopped or changed while the page was on its way. */
export async function lookOnce(run: <T>(f: (p: Place) => Promise<T>) => Promise<T>, caseId: string, again: (w: WebWatch) => ReturnType<ReadAgain>, now: () => Date): Promise<WebWatch | null> {
  const before = await run((p) => readWatch(p, caseId));
  if (!before || before === 'wanted') return null;
  const seen = await again(before);
  return run(async (p) => {
    const current = await readWatch(p, caseId);
    if (!current || current === 'wanted' || current.url !== before.url || current.checkedAt !== before.checkedAt) return null;
    const next = afterLook(current, seen, now());
    await saveWatch(p, caseId, next);
    return next;
  });
}

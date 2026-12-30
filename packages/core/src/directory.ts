/**
 * Which public source a saved paper is about, worked out on the phone. Everybody gets the same whole directory, so nobody learns what was looked for.
 * A match by name alone is never called exact, and where two sources fit the user chooses.
 */
import { isTime, record } from './manifest.ts';

export type SourceState = 'ok' | 'failing' | 'overdue' | 'paused';
export interface DirectorySource {
  id: string; title: string; publisher: string; url: string; names: string[]; identifiers: string[]; formerUrls: string[];
  series: string | null; region: string | null; period: string | null; cites: string[];
  state: SourceState; lastSuccess: string | null; lastFailure: string | null; nextTry: string | null;
}
export interface Directory { schema: 1; made: string; sources: DirectorySource[] }

const FIELDS = ['id', 'title', 'publisher', 'url', 'names', 'identifiers', 'formerUrls', 'series', 'region', 'period', 'cites', 'state', 'lastSuccess', 'lastFailure', 'nextTry'];
const text = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0 && x.length <= 600, texts = (x: unknown) => Array.isArray(x) && x.length <= 50 && x.every(text);
export function readDirectory(body: string): Directory | null {
  const d = record(body, ['schema', 'made', 'sources']);
  if (!d || d['schema'] !== 1 || !isTime(d['made']) || !Array.isArray(d['sources']) || d['sources'].length > 2000) return null;
  const good = d['sources'].every((x: unknown) => {
    const s = typeof x === 'object' ? record(x, FIELDS) : null;
    return s && typeof s['id'] === 'string' && /^[a-z0-9][a-z0-9.-]{0,79}$/.test(s['id']) && [s['title'], s['publisher'], s['url']].every(text) && [s['names'], s['identifiers'], s['formerUrls'], s['cites']].every(texts)
      && [s['series'], s['region'], s['period']].every((v) => v === null || text(v)) && ['ok', 'failing', 'overdue', 'paused'].includes(s['state'] as string) && [s['lastSuccess'], s['lastFailure'], s['nextTry']].every((v) => v === null || isTime(v));
  });
  return good && new Set(d['sources'].map((s: DirectorySource) => s.id)).size === d['sources'].length ? (d as unknown as Directory) : null;
}

export interface PaperLine { text: string; page: number | null; line: number | null }
export type Resolved =
  | { kind: 'exact'; source: string; by: 'link' | 'identifier' | 'address' | 'former-address' }
  | { kind: 'choose'; sources: string[] }
  | { kind: 'approximate'; source: string; why: 'name-only' }
  | { kind: 'unavailable'; why: 'no-reference' | 'not-in-directory' };

const ADDRESS = /(?:https?:\/\/|www\.)[^\s<>"'()[\]{}]+/giu;
/** Host and path only. A query may hold a private key or name, so it is dropped before anything is compared. */
function place(address: string): string {
  const [host = '', ...path] = address.replace(/^https?:\/\//iu, '').replace(/[?#].*$/u, '').replace(/[.,;:!]+$/u, '').split('/');
  return [host.toLowerCase().replace(/:\d+$/u, '').replace(/^(?:www|cy)\./u, ''), ...path.filter(Boolean)].join('/').replace(/\/(?:pdf|previous\/v\d+)$/u, '');
}
const inside = (a: string, whole: string) => a === whole || a.startsWith(`${whole}/`);
const plain = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const holds = (line: string, words: string) => words.length > 0 && ` ${line} `.includes(` ${words} `);
/** The name of a publisher says who, not which of its works. */
function ownNames(s: DirectorySource): string[] {
  const p = plain(s.publisher), short = [...s.publisher.matchAll(/\p{Lu}/gu)].map((m) => m[0]).join('').toLowerCase(), words = (n: string) => n.split(' ').filter((w) => w !== 'of').sort().join(' ');
  return [...s.names, s.title].map(plain).filter((n) => n !== short && words(n) !== words(p) && n.length > 5);
}

export function resolveSources(linked: readonly string[], references: readonly PaperLine[], d: Directory): Resolved[] {
  const exact = new Map<string, Resolved>(), byName: string[][] = [];
  let named = false;
  const sure = (source: string, by: Extract<Resolved, { kind: 'exact' }>['by']) => { if (!exact.has(source)) exact.set(source, { kind: 'exact', source, by }); };
  for (const id of linked) { named = true; if (d.sources.some((s) => s.id === id)) sure(id, 'link'); }
  for (const r of references) {
    const seen = [...r.text.matchAll(ADDRESS)].map((m) => place(m[0])), line = plain(r.text.replace(ADDRESS, ' '));
    if (seen.length) named = true;
    for (const a of seen) {
      const now = d.sources.find((s) => inside(a, place(s.url))), before = now ? undefined : d.sources.find((s) => s.formerUrls.some((u) => inside(a, place(u))));
      if (now) sure(now.id, 'address'); else if (before) sure(before.id, 'former-address');
    }
    for (const s of d.sources) if (s.identifiers.some((i) => holds(line, plain(i)))) sure(s.id, 'identifier');
    const hits = d.sources.filter((s) => ownNames(s).some((n) => holds(line, n)));
    // A year in the same line may tell two of them apart. It never makes a name certain.
    const years = line.match(/\b(?:19|20)\d\d\b/gu) ?? [], sameYear = hits.filter((s) => years.some((y) => s.period?.includes(y)));
    const fits = hits.length > 1 && sameYear.length ? sameYear : hits;
    if (fits.length) byName.push(fits.map((s) => s.id));
  }
  const out: Resolved[] = [...exact.values()], told = new Set<string>();
  for (const ids of byName) {
    const key = ids.join();
    if (ids.some((id) => exact.has(id)) || told.has(key)) continue;
    told.add(key);
    out.push(ids.length > 1 ? { kind: 'choose', sources: ids } : { kind: 'approximate', source: ids[0]!, why: 'name-only' });
  }
  return out.length ? out : [{ kind: 'unavailable', why: named ? 'not-in-directory' : 'no-reference' }];
}

export type WatchState = 'checked' | 'unable' | 'overdue' | 'stale' | 'paused' | 'unavailable';
/** `expires` belongs to the signed list the directory came with. After that nothing in it is current any more, whatever it says. */
export function watchState(s: DirectorySource | null, expires: string, now: string): WatchState {
  if (Date.parse(expires) <= Date.parse(now)) return 'stale';
  if (!s) return 'unavailable';
  if (s.state === 'paused') return 'paused';
  if (s.state === 'failing' || !s.lastSuccess || (s.lastFailure && Date.parse(s.lastFailure) > Date.parse(s.lastSuccess))) return 'unable';
  return s.state === 'overdue' ? 'overdue' : 'checked';
}

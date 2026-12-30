/**
 * Checks one page of public updates before anything of it is kept. A page is taken whole or not at all.
 * The digest shows only that the files agree with each other. It does not show who published them.
 */
import type { Claim, EvidenceVersion } from './model.ts';
import type { Notice } from './notices.ts';
import type { SourceEvent } from './propagate.ts';
import { dec, isDecimalText, parseDate } from './values.ts';

/** `new-edition`: a newer figure for a later time. The earlier one stays true for its own time. */
export type FeedType = 'correction' | 'date-change' | 'withdrawal' | 'new-edition';
export interface FeedEvent { id: string; seq: number; bundle: string; type: FeedType; source: string; release: string; revision: string; scope: string; retrieved: string; simulated: boolean; bytes: number; digest: string }
export interface FeedPage { bundle: string; after: number; events: FeedEvent[]; next: number; more: boolean }
export type FeedChange =
  | { kind: 'correction'; claimId: string; value: string; anchor: string }
  | { kind: 'notice'; notice: Notice }
  | { kind: 'withdrawal'; claimIds: string[] }
  /** `claimId` names the figure of the earlier edition. `comparable` is null when nobody has checked the method. */
  | { kind: 'new-edition'; claimId: string; value: string; anchor: string; period: { label: string; year: number; month: number | null }; comparable: boolean | null; difference: string };
export interface FeedRelease { schema: 1; id: string; source: string; version: string; type: FeedType; simulated: boolean; title: string; issuer: string; published: string; retrieved: string; change: FeedChange; note: { en: string; hi: string } }
export interface CheckedEvent { event: FeedEvent; release: FeedRelease; text: string }
export type FeedProblem = 'schema' | 'other-bundle' | 'gap' | 'other-release' | 'size' | 'digest' | 'simulated-in-public';
export type CheckedPage = { ok: true; bundle: string; after: number; events: CheckedEvent[]; next: number; more: boolean } | { ok: false; problem: FeedProblem };

/** The feed for everybody, and the one with made-up updates for demo cases. */
export const PUBLIC_BUNDLE = 'public-1', DEMO_BUNDLE = 'demo-1';
export const PAGE_LIMIT = 20, MAX_RELEASE_BYTES = 200_000;
/** One event as a case remembers it. The feed is part of the name, so an ID from elsewhere never stands for it. */
export const eventKey = (e: Pick<FeedEvent, 'bundle' | 'id'>): string => `${e.bundle}#${e.id}`;

const TYPES: readonly string[] = ['correction', 'date-change', 'withdrawal', 'new-edition'], NAME = /^[a-z0-9][a-z0-9.-]{0,79}$/;
const obj = (x: unknown): Record<string, unknown> | null => (typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : null);
const only = (o: Record<string, unknown>, names: readonly string[]) => Object.keys(o).length === names.length && names.every((n) => Object.hasOwn(o, n));
const str = (x: unknown, max = 600): x is string => typeof x === 'string' && x.trim().length > 0 && x.length <= max;
const name = (x: unknown): x is string => typeof x === 'string' && NAME.test(x);
const whole = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;
const day = (x: unknown): x is string => typeof x === 'string' && parseDate(x) !== null;
const claim = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9-]+(?:\/[a-z0-9-]+){2}$/.test(x);
function parse(text: string): unknown { try { return JSON.parse(text) as unknown; } catch { return null; } }

function readEvent(x: unknown): FeedEvent | null {
  const e = obj(x);
  return e && only(e, ['id', 'seq', 'bundle', 'type', 'source', 'release', 'revision', 'scope', 'retrieved', 'simulated', 'bytes', 'digest'])
    && name(e['id']) && whole(e['seq']) && name(e['bundle']) && TYPES.includes(e['type'] as string) && name(e['source']) && name(e['release']) && name(e['revision']) && name(e['scope']) && day(e['retrieved'])
    && typeof e['simulated'] === 'boolean' && whole(e['bytes']) && e['bytes'] <= MAX_RELEASE_BYTES && typeof e['digest'] === 'string' && /^[0-9a-f]{64}$/.test(e['digest']) ? (e as unknown as FeedEvent) : null;
}
export function readPage(text: string): FeedPage | null {
  const p = obj(parse(text));
  if (!p || !only(p, ['bundle', 'after', 'events', 'next', 'more']) || !name(p['bundle']) || !whole(p['after']) || !whole(p['next']) || typeof p['more'] !== 'boolean' || !Array.isArray(p['events']) || p['events'].length > PAGE_LIMIT) return null;
  const events = p['events'].map(readEvent);
  return events.every((e) => e !== null) ? { bundle: p['bundle'], after: p['after'], events, next: p['next'], more: p['more'] } : null;
}
function readNotice(x: unknown): boolean {
  const n = obj(x), scope = n && obj(n['scope']), fields = n && obj(n['fields']);
  if (!n || !scope || !fields || !only(n, ['id', 'title', 'issuer', 'event', 'phase', 'issued', 'extends', 'scope', 'fields'])) return false;
  if (![n['id'], n['event'], n['extends']].every(name) || ![n['title'], n['issuer'], n['phase']].every((s) => str(s)) || !day(n['issued'])) return false;
  if (!(scope['kind'] === 'all' && only(scope, ['kind'])) && !(scope['kind'] === 'group' && only(scope, ['kind', 'label', 'fact']) && str(scope['label']) && str(scope['fact']))) return false;
  return Object.entries(fields).length > 0 && Object.entries(fields).every(([key, f]) => { const v = obj(f), value = v && obj(v['value']); return key === 'lastAdmissionDate' && !!v && !!value && only(v, ['value', 'quote']) && str(v['quote']) && only(value, ['type', 'value']) && value['type'] === 'date' && day(value['value']); });
}
function readEdition(c: Record<string, unknown>, source: string): boolean {
  const p = obj(c['period']);
  return only(c, ['kind', 'claimId', 'value', 'anchor', 'period', 'comparable', 'difference']) && claim(c['claimId']) && c['claimId'].startsWith(`${source}/`) && typeof c['value'] === 'string' && isDecimalText(c['value']) && str(c['anchor'])
    && !!p && only(p, ['label', 'year', 'month']) && str(p['label'], 60) && whole(p['year']) && p['year'] >= 1900 && p['year'] <= 2200 && (p['month'] === null || (whole(p['month']) && p['month'] >= 1 && p['month'] <= 12))
    // Two methods that differ, without a word about how, would leave the reader with nothing to go on.
    && (c['comparable'] === null || typeof c['comparable'] === 'boolean') && typeof c['difference'] === 'string' && c['difference'].length <= 600 && (c['comparable'] !== false || str(c['difference']));
}
export function readRelease(text: string): FeedRelease | null {
  const r = obj(parse(text)), change = r && obj(r['change']), note = r && obj(r['note']);
  if (!r || !change || !note || !only(r, ['schema', 'id', 'source', 'version', 'type', 'simulated', 'title', 'issuer', 'published', 'retrieved', 'change', 'note'])) return null;
  if (r['schema'] !== 1 || ![r['id'], r['source'], r['version']].every(name) || typeof r['simulated'] !== 'boolean' || ![r['title'], r['issuer']].every((s) => str(s)) || !day(r['published']) || !day(r['retrieved']) || !only(note, ['en', 'hi']) || !str(note['en']) || !str(note['hi'])) return null;
  const good = r['type'] === 'correction' ? change['kind'] === 'correction' && only(change, ['kind', 'claimId', 'value', 'anchor']) && claim(change['claimId']) && change['claimId'].startsWith(`${String(r['source'])}/`) && typeof change['value'] === 'string' && isDecimalText(change['value']) && str(change['anchor'])
    : r['type'] === 'new-edition' ? change['kind'] === 'new-edition' && readEdition(change, String(r['source']))
    : r['type'] === 'date-change' ? change['kind'] === 'notice' && only(change, ['kind', 'notice']) && readNotice(change['notice'])
      : r['type'] === 'withdrawal' && change['kind'] === 'withdrawal' && only(change, ['kind', 'claimIds']) && Array.isArray(change['claimIds']) && change['claimIds'].length > 0 && change['claimIds'].every((c) => claim(c) && c.startsWith(`${String(r['source'])}/`));
  return good ? (r as unknown as FeedRelease) : null;
}

export interface PageInput { bundle: string; after: number; page: string; releases: ReadonlyMap<string, string>; digest: (text: string) => Promise<{ sha256: string; bytes: number }>;
  /** Another list that may hold made-up updates. Only the self-test app names one. */
  madeUp?: string }
export async function checkPage(input: PageInput): Promise<CheckedPage> {
  const no = (problem: FeedProblem): CheckedPage => ({ ok: false, problem }), p = readPage(input.page);
  if (!p) return no('schema');
  if (p.bundle !== input.bundle || p.after !== input.after || p.events.some((e) => e.bundle !== input.bundle)) return no('other-bundle');
  if (p.events.some((e, i) => e.seq !== input.after + i + 1) || p.next !== input.after + p.events.length || (p.more && !p.events.length) || new Set(p.events.map((e) => e.id)).size !== p.events.length) return no('gap');
  const events: CheckedEvent[] = [];
  for (const event of p.events) {
    const text = input.releases.get(event.release);
    if (text === undefined) return no('other-release');
    const found = await input.digest(text);
    if (found.bytes !== event.bytes) return no('size');
    if (found.sha256 !== event.digest) return no('digest');
    const release = readRelease(text);
    if (!release) return no('schema');
    if (release.id !== event.release || release.source !== event.source || release.version !== event.revision || release.type !== event.type || release.retrieved !== event.retrieved || release.simulated !== event.simulated) return no('other-release');
    if (release.simulated && event.bundle !== DEMO_BUNDLE && event.bundle !== input.madeUp) return no('simulated-in-public');
    events.push({ event, release, text });
  }
  return { ok: true, bundle: p.bundle, after: p.after, events, next: p.next, more: p.more };
}

/** What a release does to figures. Empty for a notice, which changes dates and not figures. A new edition needs the claims, to say what the newer figure is about. */
export function sourceEvents(event: FeedEvent, release: FeedRelease, evidence: readonly EvidenceVersion[], claims: readonly Claim[] = []): SourceEvent[] {
  const { change } = release;
  if (change.kind === 'correction' || change.kind === 'new-edition') {
    const like = evidence.find((e) => e.claimId === change.claimId), published = parseDate(release.published), seen = parseDate(release.retrieved);
    if (!like || !published || !seen) return []; // a figure this app does not know
    const known = <T>(value: T) => ({ state: 'known' as const, value, evidence: [release.id] });
    const old = claims.find((c) => c.id === change.claimId);
    if (change.kind === 'new-edition' && !old) return [];
    // A newer figure is a figure of its own, so it never becomes the current one of the earlier edition.
    const [source, ...rest] = change.claimId.split('/'), claimId = change.kind === 'new-edition' ? [`${source}-${change.period.year}${change.period.month ? `-${String(change.period.month).padStart(2, '0')}` : ''}`, ...rest].join('/') : change.claimId;
    // The second change of one day has a version like 2026-05-01.2. Without the ".2" it would pass for the first one and nobody would hear of it.
    const sameDay = release.version.startsWith(`${published}.`) ? release.version.slice(published.length) : '';
    const version: EvidenceVersion = { id: `${claimId}@${published}${sameDay}`, claimId, value: dec(change.value), anchor: change.anchor, origin: release.simulated ? 'synthetic' : 'archived', times: { published: known(published), observed: known(seen), effective: { state: 'inapplicable' }, known: known(seen), action: { state: 'absent' } } };
    if (change.kind === 'correction') return [{ id: event.id, kind: 'correction', claimId: change.claimId, version }];
    return [{ id: event.id, kind: 'later-release', claimId: change.claimId, claim: { ...old!, id: claimId, sourceId: claimId.split('/')[0]!, period: change.period }, version, comparable: change.comparable, difference: change.difference.replace(/\s+/g, ' ') || (change.comparable === null ? 'Nobody has checked if both were measured the same way.' : '') }];
  }
  return change.kind === 'withdrawal' ? change.claimIds.map((claimId) => ({ id: event.id, kind: 'withdrawal' as const, claimId })) : [];
}

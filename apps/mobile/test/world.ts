/** Two real databases and the packaged feed, as on the phone, for the tests of updates, repair and sending. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DraftView, DuView, FeedRelease } from '@unfoldit/core';
import { Connection, PUBLIC_STEPS, VAULT_STEPS, Vault, migrate, prepareVault, type Param } from '@unfoldit/store';
import { nodeRaw, openVault, type Broken } from '../../../packages/store/test/node-db.ts';
import { chainOf, readPage, type FeedEvent } from '@unfoldit/core';
import feed from '@unfoldit/fixtures/feed/feed.json' with { type: 'json' };
import { readFile, type Unpack } from '../src/case/files.ts';
import type { FromFile } from '../src/case/text.ts';
import { toPackage, unzip } from '@unfoldit/fixtures/office';
import { Updates, packagedGet, type Get } from '../src/updates-core.ts';

export const digest = async (text: string) => ({ sha256: createHash('sha256').update(text).digest('hex'), bytes: Buffer.byteLength(text) });
export const SUP = 'ons-tus-2024/staff-management/supervisors', OLD = `${SUP}@2024-10-21`, NEW = `${SUP}@2024-11-21`;
export const DIRECTORY = { schema: 1 as const, made: '2026-12-30T09:00:00Z', sources: (JSON.parse(readFileSync(join(import.meta.dirname, '../../../services/api/registry.json'), 'utf8')) as { id: string; url: string; about: object }[]).map((s) => ({ id: s.id, url: s.url, ...s.about, state: 'ok', lastSuccess: '2026-12-30T08:00:00Z', lastFailure: null, nextTry: '2026-12-30T14:00:00Z' })) };
/** Signs what the given publisher sends, as the real one does. The signature is only the word "signed" and a digest; the real one has its own tests. */
export const signed = (get: Get, more: { over?: object; key?: string; directory?: object } = {}): Get => async (path) => {
  const directory = JSON.stringify(more.directory ?? DIRECTORY), bundle = /^\/v1\/bundles\/([a-z0-9-]+)\/manifest$/.exec(path)?.[1];
  if (path.startsWith('/v1/directories/')) return directory;
  if (!bundle) return get(path);
  const all = new Map<number, FeedEvent>((feed.bundles[bundle as 'demo-1'] as FeedEvent[]).map((e) => [e.seq, e]));
  for (const e of readPage(await get(`/v1/bundles/${bundle}/events?after=0&limit=20`))?.events ?? []) all.set(e.seq, e);
  const events = [...all.values()].sort((a, b) => a.seq - b.seq), text = JSON.stringify({ schema: 1, bundle, seq: events.length, chain: await chainOf(events, async (t) => (await digest(t)).sha256), directory: (await digest(directory)).sha256, made: '2026-12-30T09:00:00Z', expires: '2027-01-06T09:00:00Z', revokedKeys: [], ...more.over });
  return JSON.stringify({ text, signature: `signed ${(await digest(text)).sha256}`, key: more.key ?? 'k1' });
};
export const verify = async (key: string, text: string, signature: string) => ['k1', 'k2'].includes(key) && signature === `signed ${(await digest(text)).sha256}`;
export async function world(get: Get = packagedGet, broken: Broken = {}) {
  const pub = new Connection(nodeRaw()); await migrate(pub, PUBLIC_STEPS);
  let at = new Date('2026-12-30T10:00:00Z');
  const clock = { now: () => at, set: (iso: string) => { at = new Date(iso); } };
  const { vault, db } = await openVault(':memory:', broken, clock.now), asked: string[] = [], sign = signed(get);
  const updates = new Updates({ get: (p) => { asked.push(p); return sign(p); }, digest, verify, now: clock.now, publicDb: async () => pub });
  return { vault, db, pub, updates, asked, clock, get: async (id: string) => (await vault.openCase(id))! };
}
/** A phone whose publisher is a real server. `steps`: a vault and a public database as an earlier version left them, upgraded only when `upgrade` is called. */
export async function phoneWith(o: { get: Get; verify: (key: string, text: string, signature: string) => Promise<boolean>; at: string; bundle: string; steps?: number }) {
  let at = new Date(o.at);
  const now = () => at, pub = new Connection(nodeRaw()), db = new Connection(nodeRaw()), box = { get: o.get }; await migrate(pub, PUBLIC_STEPS); await prepareVault(db, false); await migrate(db, VAULT_STEPS.slice(0, o.steps ?? VAULT_STEPS.length));
  const start = () => { const u = new Updates({ get: (p) => box.get(p), digest, verify: o.verify, now, publicDb: async () => pub }); u.testBundle = o.bundle; return u; };
  const phone = { db, pub, box, vault: new Vault(db, now), updates: start(), clock: (iso: string) => { at = new Date(iso); }, upgrade: () => migrate(db, VAULT_STEPS), restart: () => { phone.updates = start(); phone.vault = new Vault(db, now); }, get: async (id: string) => (await phone.vault.openCase(id))! };
  return phone;
}
/** A vault as an earlier phase left it, opened by the app of today. */
export async function upgraded(file = 'phase-02-text.json', steps = 1): Promise<{ vault: Vault; db: Connection }> {
  const db = new Connection(nodeRaw()); await prepareVault(db, false); await migrate(db, VAULT_STEPS.slice(0, steps));
  const { rows } = JSON.parse(readFileSync(join(import.meta.dirname, '../../../packages/fixtures/vaults', file), 'utf8')) as { rows: Record<string, Record<string, Param>[]> };
  // A table may refer to one that is filled later, so the references are checked at the end.
  await db.exec('PRAGMA foreign_keys = OFF');
  for (const [table, list] of Object.entries(rows)) for (const r of list) await db.run(`INSERT INTO ${table} (${Object.keys(r).join()}) VALUES (${Object.keys(r).map(() => '?').join()})`, ...Object.values(r));
  await db.exec('PRAGMA foreign_keys = ON');
  if ((await db.all('PRAGMA foreign_key_check')).length) throw new Error('the sample does not fit together');
  await migrate(db, VAULT_STEPS);
  return { db, vault: new Vault(db, () => new Date('2026-12-30T11:00:00Z')) };
}
export const draft = (c: { evaluation: { result: unknown } }) => c.evaluation.result as DraftView, du = (c: { evaluation: { result: unknown } }) => c.evaluation.result as DuView;
export const actions = (c: Parameters<typeof draft>[0]) => draft(c).effects.map((e) => [e.action, e.from, e.to].filter(Boolean).join(' '));
export const SEVEN = ['change 62% 65%', 'change below above', 'refresh', 'keep', 'keep', 'ask', 'untouched'];
/** What the native module does on the phone. */
export const unpack: Unpack = async (b) => { try { return { ok: true, value: toPackage(unzip(Buffer.from(b))) }; } catch { return { ok: false, failure: 'damaged' }; } };
/** A file as the app has it after it was chosen. */
export async function given(name: string, bytes: Uint8Array): Promise<{ text: string; from: FromFile }> { const f = await readFile(name, bytes, unpack); if (!f.ok) throw new Error(f.problem); const file = { id: `file-${name}`, name, format: f.file.format, bytes, sha256: createHash('sha256').update(bytes).digest('hex') }; return { text: f.file.text, from: { file, boxes: f.file.boxes, unread: f.file.unread } }; }

/** A publisher whose list can grow during a test. Releases are given as objects; numbers, sizes and digests are filled in as the server does. */
export function publisher(bundle = 'public-1', start: readonly FeedRelease[] = []) {
  const events: FeedEvent[] = [], offer = { first: 1, over: {} as object }, texts = new Map<string, string>();
  const add = async (r: FeedRelease) => {
    const text = JSON.stringify(r), d = await digest(text), scope = 'claimId' in r.change ? r.change.claimId.split('/').at(-1)! : 'all';
    texts.set(r.id, text);
    events.push({ id: r.id, seq: events.length + 1, bundle, type: r.type, source: r.source, release: r.id, revision: r.version, scope, retrieved: r.retrieved, simulated: r.simulated, bytes: d.bytes, digest: d.sha256 });
  };
  const ready = (async () => { for (const r of start) await add(r); })();
  const plain: Get = async (path) => {
    await ready;
    const page = /events\?after=(\d+)&limit=(\d+)$/.exec(path);
    if (page) { if (Number(page[1]) < offer.first - 1) throw new Error('status 410'); const list = events.filter((e) => e.seq > Number(page[1])).slice(0, Number(page[2])), next = list.at(-1)?.seq ?? Number(page[1]); return JSON.stringify({ bundle, after: Number(page[1]), events: list, next, more: next < events.length }); }
    const text = texts.get(path.split('/').at(-1)!); if (text === undefined) throw new Error('not here'); return text;
  };
  const get: Get = async (path) => {
    await ready;
    const directory = JSON.stringify(DIRECTORY);
    if (path.startsWith('/v1/directories/')) return directory;
    if (!path.endsWith('/manifest')) return plain(path);
    const hash = async (t: string) => (await digest(t)).sha256, less = offer.first > 1 ? { schema: 2, first: offer.first, base: await chainOf(events.slice(0, offer.first - 1), hash) } : {};
    const text = JSON.stringify({ schema: 1, bundle, seq: events.length, chain: await chainOf(events, hash), directory: await hash(directory), made: '2026-12-30T09:00:00Z', expires: '2027-01-06T09:00:00Z', revokedKeys: [], ...less, ...offer.over });
    return JSON.stringify({ text, signature: `signed ${await hash(text)}`, key: 'k1' });
  };
  return { add, get, events, offer };
}
const release = (source: string, published: string, type: FeedRelease['type'], change: FeedRelease['change'], n = ''): FeedRelease => ({ schema: 1, id: `${source}.${published}${n}`, source, version: `${published}${n}`, type, simulated: false, title: `${source} ${published}`, issuer: 'Test', published, retrieved: published, change, note: { en: 'Changed.', hi: 'बदला।' } });
export const corrected = (claimId: string, value: string, published: string): FeedRelease => release(claimId.split('/')[0]!, published, 'correction', { kind: 'correction', claimId, value, anchor: 'Table 1' });
export const IDAS = 'idas-2024/internet-use/overall';
export const edition = (more: Partial<Extract<FeedRelease['change'], { kind: 'new-edition' }>> = {}, claimId = IDAS, published = '2026-09-08'): FeedRelease => release(claimId.split('/')[0]!, published, 'new-edition', { kind: 'new-edition', claimId, value: '65', anchor: 'Table 1', period: { label: '2026', year: 2026, month: null }, comparable: true, difference: '', ...more });
export const LATER = readFileSync(join(import.meta.dirname, '../../../packages/fixtures/drafts/development/later-year.txt'), 'utf8');
/** A world that listens to this publisher only. */
export async function worldOf(p: ReturnType<typeof publisher>, broken: Broken = {}) { const w = await world(packagedGet, broken), ask: Get = (path) => { w.asked.push(path); return p.get(path); }, real = w.updates.receive.bind(w.updates); w.updates.receive = (bundle, get = ask) => real(bundle, get); return w; }

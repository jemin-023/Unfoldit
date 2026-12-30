/**
 * Public updates and what they mean for the saved cases. Receiving is public work. Reviewing is private, needs the open vault,
 * and is tried again after every unlock until each case has taken in each update once.
 */
import { CHAIN_START, DEMO_BUNDLE, MAX_RELEASE_BYTES, PAGE_LIMIT, PUBLIC_BUNDLE, chainOf, checkManifest, checkPage, readDirectory, readPage, type Directory, type FeedEvent, type FeedProblem, type ManifestProblem, type Verify } from '@unfoldit/core';
import { StoreError, cursor, forgetBundle, gapsOf, keepManifest, keepPage, manifestOf, noteFailure, received, withdrawnKeys, type Change, type Connection, type Cursor, type EventRecord, type Gap, type OpenCase, type Vault } from '@unfoldit/store';
import packaged from '@unfoldit/fixtures/feed/feed.json' with { type: 'json' };
import { moveNotice } from './case/build.ts';
import { isReplay, takeIn } from './case/text.ts';
import { reach, type Reach } from './reach.ts';
import type { Told } from './status-core.ts';

export type Get = (path: string) => Promise<string>;
export type Digest = (text: string) => Promise<{ sha256: string; bytes: number }>;
export type CheckResult = { ok: true; added: number } | { ok: false; problem: 'unavailable' | 'changed-content' | FeedProblem | ManifestProblem };
export interface Tools { get: Get; digest: Digest; verify: Verify; now: () => Date; publicDb: () => Promise<Connection>;
  /** Told after a signed list was taken in, so that a check in the background knows what is here already. */
  kept?: (bundle: string, seq: number, made: string, revoked: string[]) => void }

/** The files that come with the app, answered as the publisher would. They pass the same checks. */
export const packagedGet: Get = async (path) => {
  const page = /^\/v1\/bundles\/([a-z0-9-]+)\/events\?after=(\d+)&limit=(\d+)$/.exec(path), release = /^\/v1\/releases\/([a-z0-9.-]+)$/.exec(path);
  if (release) { const text = (packaged.releases as Record<string, string>)[release[1]!]; if (text) return text; }
  const list = page && (packaged.bundles as Record<string, { seq: number }[]>)[page[1]!];
  if (!page || !list) throw new Error('not here');
  const after = Number(page[2]), events = list.filter((e) => e.seq > after).slice(0, Number(page[3])), next = events.at(-1)?.seq ?? after;
  return JSON.stringify({ bundle: page[1], after, events, next, more: list.some((e) => e.seq > next) });
};

/**
 * What a paper of pages does with an update of a source it watches: a new version, or null when nothing in it depends on the update.
 * Without one, a paper takes in no update and records nothing, so every update stays waiting.
 */
export type DocumentLinker = (c: OpenCase, e: EventRecord) => Change | null;

export class Updates {
  readonly #tools: Tools;
  #db: Promise<Connection> | null = null;
  #last: Promise<unknown> = Promise.resolve();
  /** Only the self-test app sets this, to receive an update without reviewing it yet. */
  paused = false;
  /** Only the self-test app sets this: the list of a publisher of its own, for its own cases. */
  testBundle: string | null = null;
  /** The app sets `paperNews`. It is a property of this object and not of the module, so a test can switch it on for itself. */
  documentLinker: DocumentLinker | null = null;
  readonly #watching = new Set<() => void>();
  constructor(tools: Tools) { this.#tools = tools; }
  /** Told as soon as something new was kept, or a case took something in. Whatever is being read aloud then is out of date. */
  onChange(f: () => void): () => void { this.#watching.add(f); return () => { this.#watching.delete(f); }; }
  #changed() { for (const f of [...this.#watching]) f(); }
  db(): Promise<Connection> { return (this.#db ??= this.#tools.publicDb().catch((e: unknown) => { this.#db = null; throw e; })); }

  /** One at a time: keeping new updates, taking them into cases, and reserving a send never overlap. */
  alone<T>(work: () => Promise<T>): Promise<T> { const job = this.#last.then(work); this.#last = job.catch(() => undefined); return job; }

  /** Asks for what is new since the last number. The request is the same whatever cases there are. Everything from outside the app must be signed. */
  receive(bundle: string, get: Get = this.#tools.get): Promise<CheckResult> { return get === packagedGet ? this.#packaged(bundle) : this.#signed(bundle, get); }
  /**
   * What was fetched while the app was closed, through the same full check as an answer from the network. Works while the vault is locked.
   * Null when there is nothing. The caller clears it in any case, and after anything but a success makes the normal check.
   */
  async takeInbox(bundle: string, read: () => Promise<Record<string, string> | null>): Promise<CheckResult | null> {
    const box = await read();
    if (!box) return null;
    // An inbox that is only old or incomplete is no failure of the source. The normal check says what is true now.
    return this.#signed(bundle, async (path) => { const body = Object.hasOwn(box, path) ? box[path] : undefined; if (body === undefined) throw new Error('not in the inbox'); return body; }, true);
  }

  /** First the signed list, then the updates it promises, all of them against its digest, then their contents. What was kept before stays, whatever goes wrong. */
  async #signed(bundle: string, get: Get, inbox = false): Promise<CheckResult> {
    const db = await this.db(), now = this.#tools.now().toISOString(), hash = async (t: string) => (await this.#tools.digest(t)).sha256;
    const fail = async (problem: Exclude<CheckResult, { ok: true }>['problem']): Promise<CheckResult> => { if (!inbox || !['unavailable', 'schema', 'expired', 'rollback'].includes(problem)) await noteFailure(db, bundle, problem, now); return { ok: false, problem }; };
    const at = (await cursor(db, bundle)).seq, last = await manifestOf(db, bundle), fresh: FeedEvent[] = [], pages: { after: number; events: FeedEvent[]; releases: Map<string, string> }[] = [];
    let directory = last?.directory ?? '';
    try {
      const checked = await checkManifest({ body: await get(`/v1/bundles/${bundle}/manifest`), bundle, at: Math.max(at, last?.seq ?? 0), now, revoked: await withdrawnKeys(db), verify: this.#tools.verify });
      if (!checked.ok) return await fail(checked.problem);
      const m = checked.manifest;
      if (last && Date.parse(m.made) < Date.parse(last.made)) return await fail('rollback'); // an older list that was sent again
      // What this phone has is one unbroken row since the last hole, or since the beginning.
      const hole = (await gapsOf(db, bundle)).at(-1), from = hole ? { seq: hole.to, chain: hole.chain } : { seq: 0, chain: CHAIN_START }, own = (await received(db, bundle)).map((e) => e.event).filter((e) => e.seq > from.seq), old = m.first - 1;
      if (old >= from.seq && old <= at && (await chainOf(own.filter((e) => e.seq <= old), hash, from.chain)) !== m.base) return await fail('chain');
      const missed: Omit<Gap, 'notedAt'> | null = old > at ? { from: at + 1, to: old, chain: m.base } : null, start = missed ? old : at;
      while (start + fresh.length < m.seq) {
        const after = start + fresh.length, page = readPage(await get(`/v1/bundles/${bundle}/events?after=${after}&limit=${PAGE_LIMIT}`));
        if (!page) return await fail('schema');
        if (page.bundle !== bundle || page.after !== after) return await fail('other-bundle');
        // One that came out after this list was signed waits for the next list.
        const events = page.events.filter((e) => e.seq <= m.seq);
        if (!events.length || events.some((e, i) => e.seq !== after + i + 1)) return await fail('gap');
        fresh.push(...events); pages.push({ after, events, releases: new Map() });
      }
      if ((await (missed ? chainOf(fresh, hash, m.base) : chainOf([...own, ...fresh], hash, from.chain))) !== m.chain) return await fail('chain');
      if (m.directory !== last?.directoryDigest) {
        directory = await get(`/v1/directories/${m.directory}`);
        if ((await hash(directory)) !== m.directory) return await fail('digest');
      }
      if (!readDirectory(directory)) return await fail('schema');
      let added = 0, gap = missed;
      for (const p of pages.length ? pages : [{ after: start, events: [], releases: new Map<string, string>() }]) {
        for (const e of p.events) if (!p.releases.has(e.release)) p.releases.set(e.release, await get(`/v1/releases/${e.release}`));
        const next = p.after + p.events.length, page = await checkPage({ bundle, after: p.after, page: JSON.stringify({ bundle, after: p.after, events: p.events, next, more: next < m.seq }), releases: p.releases, digest: this.#tools.digest, ...(this.testBundle ? { madeUp: this.testBundle } : {}) });
        if (!page.ok) return await fail(page.problem);
        const first = gap, kept = await this.alone(() => keepPage(db, page, now, first)); gap = null;
        if (!kept.ok) return await fail(kept.problem);
        added += kept.added;
        if (kept.added) this.#changed();
      }
      await this.alone(() => keepManifest(db, m, directory, now));
      this.#tools.kept?.(bundle, m.seq, m.made, await withdrawnKeys(db));
      return { ok: true, added };
    } catch (e) { if (e instanceof StoreError) throw e; return fail('unavailable'); }
  }
  /** The public directory of the last good check, and until when it counts. */
  async listing(bundle: string = PUBLIC_BUNDLE): Promise<{ directory: Directory; expires: string } | null> {
    const m = await manifestOf(await this.db(), bundle), directory = m && readDirectory(m.directory);
    return m && directory ? { directory, expires: m.expires } : null;
  }

  /** Ends a test: its papers and its list. Any other list is refused. */
  async clearTest(vault: Vault, scenarioId: string): Promise<void> {
    const bundle = this.testBundle;
    if (!bundle || [PUBLIC_BUNDLE, DEMO_BUNDLE].includes(bundle) || !isReplay({ scenarioId })) throw new Error('not a test');
    const db = await this.db();
    await this.alone(async () => { await vault.deleteScenario(scenarioId); await forgetBundle(db, bundle); });
  }

  /** The files inside the app. The signature of the app covers them. */
  async #packaged(bundle: string): Promise<CheckResult> {
    const get = packagedGet;
    const db = await this.db(), stamp = () => this.#tools.now().toISOString();
    const fail = async (problem: Exclude<CheckResult, { ok: true }>['problem']): Promise<CheckResult> => { await noteFailure(db, bundle, problem, stamp()); return { ok: false, problem }; };
    let added = 0;
    for (let turn = 0; turn < 50; turn++) {
      const { seq } = await cursor(db, bundle), releases = new Map<string, string>();
      let page: string;
      try {
        page = await get(`/v1/bundles/${bundle}/events?after=${seq}&limit=${PAGE_LIMIT}`);
        for (const e of readPage(page)?.events ?? []) if (e.bytes <= MAX_RELEASE_BYTES && !releases.has(e.release)) releases.set(e.release, await get(`/v1/releases/${e.release}`));
      } catch { return fail('unavailable'); }
      const checked = await checkPage({ bundle, after: seq, page, releases, digest: this.#tools.digest });
      if (!checked.ok) return fail(checked.problem);
      const kept = await this.alone(() => keepPage(db, checked, stamp()));
      if (!kept.ok) return fail(kept.problem);
      added += kept.added;
      if (kept.added) this.#changed();
      if (!checked.more) return { ok: true, added };
    }
    return fail('gap');
  }
  check(): Promise<CheckResult> { return this.receive(PUBLIC_BUNDLE); }
  async state(bundle: string = PUBLIC_BUNDLE): Promise<Cursor> { return cursor(await this.db(), bundle); }
  /** Watched papers that may have missed something, because the publisher no longer offers what came in between. */
  async missed(vault: Vault, bundle: string = PUBLIC_BUNDLE): Promise<Awaited<ReturnType<Vault['missed']>>> { return vault.missed(bundle, await gapsOf(await this.db(), bundle)); }
  /** What everybody has been told so far. A new text is compared with this from the start. */
  async here(): Promise<EventRecord[]> { return (await received(await this.db(), PUBLIC_BUNDLE)).filter((e) => reach(e, null) !== 'leave'); }
  /** Every public update that is here, also a new edition that no paper takes in, and whether none in between is missing. */
  async told(bundle: string = PUBLIC_BUNDLE): Promise<Told> { const db = await this.db(); return { events: (await received(db, bundle)).map((e) => ({ ...e.event, published: e.release.published })), complete: (await gapsOf(db, bundle)).length === 0 }; }
  /** The list a case listens to. A demo has one of its own, and so has a test. */
  bundleOf(c: Pick<OpenCase, 'scenarioId'>): string { return isReplay(c) && this.testBundle ? this.testBundle : PUBLIC_BUNDLE; }
  async pausedWaiting(vault: Vault): Promise<number> {
    let n = 0;
    for (const w of await vault.pausedWatches()) { const c = await vault.openCase(w.caseId); if (c) n += (await this.held(vault, c, w.source)).waiting.length; }
    return n;
  }
  /** Updates of one source that a paused paper has not taken in, and what the user skipped before: how many, and up to which day. */
  async held(vault: Vault, c: Pick<OpenCase, 'id' | 'scenarioId' | 'events'>, source: string): Promise<{ waiting: string[]; skipped: { count: number; upTo: string } | null }> {
    const of = (await received(await this.db(), this.bundleOf(c))).filter((e) => e.event.source === source), skipped = new Set(await vault.skipped(c.id)), taken = new Set(c.events.map((e) => e.key)), left = of.filter((e) => skipped.has(e.key));
    return { waiting: of.filter((e) => !skipped.has(e.key) && !taken.has(e.key)).map((e) => e.key), skipped: left.length ? { count: left.length, upTo: left.at(-1)!.event.retrieved } : null };
  }

  /** The next made-up update of one demo set, from the PC if it is there and otherwise from the packaged copy. */
  async nextForDemo(vault: Vault, id: string): Promise<'loaded' | 'no-more' | 'failed'> {
    const scenario = (await vault.scenarios()).find((s) => s.id === id);
    if (!scenario) return 'failed';
    const db = await this.db(), waiting = async () => (await received(db, DEMO_BUNDLE)).some((e) => e.seq === scenario.position + 1);
    if (!(await waiting())) { await this.receive(DEMO_BUNDLE); if (!(await waiting())) { const r = await this.receive(DEMO_BUNDLE, packagedGet); if (!r.ok) return 'failed'; } }
    if (!(await waiting())) return 'no-more';
    await vault.advance(id, scenario.position);
    await this.review(vault);
    return 'loaded';
  }

  /** What a case has not taken in yet, oldest first. A made-up update reaches only its own demo, and only as far as that demo is. */
  async #pending(vault: Vault, c: Pick<OpenCase, 'id' | 'form' | 'scenarioId' | 'events'>): Promise<{ event: EventRecord; how: Reach }[]> {
    const db = await this.db(), scenario = c.scenarioId ? (await vault.scenarios()).find((s) => s.id === c.scenarioId) : null, taken = new Set(c.events.map((e) => e.key));
    const list = isReplay(c) ? (this.testBundle ? await received(db, this.testBundle) : []) : c.scenarioId ? (scenario ? (await received(db, scenario.bundle)).filter((e) => e.seq <= scenario.position) : []) : await received(db, PUBLIC_BUNDLE);
    if (c.scenarioId && !isReplay(c)) return list.filter((e) => !taken.has(e.key)).map((event) => ({ event, how: 'take-quietly' }));
    const watches = new Map((await vault.watches(c.id)).map((w) => [w.source, w])), skipped = new Set(await vault.skipped(c.id));
    // Nothing links a photographed paper to a source but the user's own choice. Without it an update is not even recorded, so a later choice still brings it.
    const mine = (e: EventRecord) => { const w = watches.get(e.event.source); return c.form !== 'document' || (!!w && !w.stoppedAt); };
    return list.filter((e) => mine(e) && !taken.has(e.key) && !skipped.has(e.key)).map((event) => ({ event, how: reach(event, watches.get(event.event.source) ?? null) })).filter((x) => x.how === 'take' || x.how === 'take-quietly');
  }
  async #take(vault: Vault, id: string): Promise<{ changed: number; done: boolean }> {
    // A paper cannot be linked yet. It is left before the loop, so not even a note that nothing concerns it is written, and the update waits.
    if ((await vault.formOf(id)) === 'document' && !this.documentLinker) return { changed: 0, done: true };
    let changed = 0;
    for (let turn = 0; turn < 1000; turn++) {
      const c = await vault.openCase(id);
      if (!c) return { changed, done: true };
      // Its words were not in the backup. The updates wait until they are given again, and nobody says that all cases were looked at.
      if (c.missing) return { changed, done: false };
      const next = (await this.#pending(vault, c))[0], e = next?.event;
      if (!e) return { changed, done: true };
      const link = this.documentLinker;
      if (c.form === 'document' && !link) return { changed, done: true }; // switched off while this was running
      const change = c.form === 'document' ? link!(c, e) : c.kind === 'du' ? moveNotice(c, e) : c.kind === 'compare' ? null : takeIn(c, e);
      const r = await vault.applyEvent(id, c.revision, e, change, !!change?.asks && next!.how === 'take');
      if (r.ok && change) { changed++; this.#changed(); } // a conflict means somebody saved in between, so it is worked out again
    }
    return { changed, done: false };
  }
  /** Every case, each update in a transaction of its own. Stops when the vault closes, and goes on after the next unlock. */
  review(vault: Vault): Promise<number> {
    return this.alone(async () => {
      if (this.paused) return 0;
      let changed = 0;
      try {
        const bundles = [PUBLIC_BUNDLE, ...(this.testBundle ? [this.testBundle] : [])], seqs = await Promise.all(bundles.map(async (b) => (await cursor(await this.db(), b)).seq)); let all = true;
        for (const c of await vault.listCases()) { const r = await this.#take(vault, c.id); changed += r.changed; all &&= r.done; }
        if (all) for (const [i, b] of bundles.entries()) await vault.markEvaluated(b, seqs[i]!);
      } catch (e) { if (!(e instanceof StoreError && e.reason === 'closed')) throw e; }
      return changed;
    });
  }
  /** For a send: takes in what waits for this case, then runs the given work with nothing able to come in between. */
  afterWaiting<T>(vault: Vault, id: string, work: () => Promise<T>): Promise<T> { return this.alone(async () => { await this.#take(vault, id); return work(); }); }
}

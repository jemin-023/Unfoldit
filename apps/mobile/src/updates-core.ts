/**
 * Public updates and what they mean for the saved cases. Receiving is public work. Reviewing is private, needs the open vault,
 * and is tried again after every unlock until each case has taken in each update once.
 */
import { DEMO_BUNDLE, MAX_RELEASE_BYTES, PAGE_LIMIT, PUBLIC_BUNDLE, chainOf, checkManifest, checkPage, readDirectory, readPage, type Directory, type FeedEvent, type FeedProblem, type ManifestProblem, type Verify } from '@unfoldit/core';
import { StoreError, cursor, keepManifest, keepPage, manifestOf, noteFailure, received, withdrawnKeys, type Change, type Connection, type Cursor, type EventRecord, type OpenCase, type Vault } from '@unfoldit/store';
import packaged from '@unfoldit/fixtures/feed/feed.json' with { type: 'json' };
import { moveNotice } from './case/build.ts';
import { takeIn } from './case/text.ts';

export type Get = (path: string) => Promise<string>;
export type Digest = (text: string) => Promise<{ sha256: string; bytes: number }>;
export type CheckResult = { ok: true; added: number } | { ok: false; problem: 'unavailable' | 'changed-content' | FeedProblem | ManifestProblem };
export interface Tools { get: Get; digest: Digest; verify: Verify; now: () => Date; publicDb: () => Promise<Connection> }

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
 * What a paper of pages does with an update: a new version, or null when nothing in it depends on the update. Phase 6 brings the real one.
 * Until there is one, a paper takes in no update and records nothing, so every update stays waiting for the time there is a linker.
 */
export type DocumentLinker = (c: OpenCase, e: EventRecord) => Change | null;

export class Updates {
  readonly #tools: Tools;
  #db: Promise<Connection> | null = null;
  #last: Promise<unknown> = Promise.resolve();
  /** Only the self-test app sets this, to receive an update without reviewing it yet. */
  paused = false;
  /** Left out of every build until Phase 6. It is a property of this object and not of the module, so a test can switch it on for itself. */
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

  /** First the signed list, then the updates it promises, all of them against its digest, then their contents. What was kept before stays, whatever goes wrong. */
  async #signed(bundle: string, get: Get): Promise<CheckResult> {
    const db = await this.db(), now = this.#tools.now().toISOString(), hash = async (t: string) => (await this.#tools.digest(t)).sha256;
    const fail = async (problem: Exclude<CheckResult, { ok: true }>['problem']): Promise<CheckResult> => { await noteFailure(db, bundle, problem, now); return { ok: false, problem }; };
    const at = (await cursor(db, bundle)).seq, last = await manifestOf(db, bundle), fresh: FeedEvent[] = [], pages: { after: number; events: FeedEvent[]; releases: Map<string, string> }[] = [];
    let directory = last?.directory ?? '';
    try {
      const checked = await checkManifest({ body: await get(`/v1/bundles/${bundle}/manifest`), bundle, at: Math.max(at, last?.seq ?? 0), now, revoked: await withdrawnKeys(db), verify: this.#tools.verify });
      if (!checked.ok) return await fail(checked.problem);
      const m = checked.manifest;
      if (last && Date.parse(m.made) < Date.parse(last.made)) return await fail('rollback'); // an older list that was sent again
      while (at + fresh.length < m.seq) {
        const after = at + fresh.length, page = readPage(await get(`/v1/bundles/${bundle}/events?after=${after}&limit=${PAGE_LIMIT}`));
        if (!page) return await fail('schema');
        if (page.bundle !== bundle || page.after !== after) return await fail('other-bundle');
        // One that came out after this list was signed waits for the next list.
        const events = page.events.filter((e) => e.seq <= m.seq);
        if (!events.length || events.some((e, i) => e.seq !== after + i + 1)) return await fail('gap');
        fresh.push(...events); pages.push({ after, events, releases: new Map() });
      }
      if ((await chainOf([...(await received(db, bundle)).map((e) => e.event), ...fresh], hash)) !== m.chain) return await fail('chain');
      if (m.directory !== last?.directoryDigest) {
        directory = await get(`/v1/directories/${m.directory}`);
        if ((await hash(directory)) !== m.directory) return await fail('digest');
      }
      if (!readDirectory(directory)) return await fail('schema');
      let added = 0;
      for (const p of pages.length ? pages : [{ after: at, events: [], releases: new Map<string, string>() }]) {
        for (const e of p.events) if (!p.releases.has(e.release)) p.releases.set(e.release, await get(`/v1/releases/${e.release}`));
        const next = p.after + p.events.length, page = await checkPage({ bundle, after: p.after, page: JSON.stringify({ bundle, after: p.after, events: p.events, next, more: next < m.seq }), releases: p.releases, digest: this.#tools.digest });
        if (!page.ok) return await fail(page.problem);
        const kept = await this.alone(() => keepPage(db, page, now));
        if (!kept.ok) return await fail(kept.problem);
        added += kept.added;
        if (kept.added) this.#changed();
      }
      await this.alone(() => keepManifest(db, m, directory, now));
      return { ok: true, added };
    } catch (e) { if (e instanceof StoreError) throw e; return fail('unavailable'); }
  }
  /** The public directory of the last good check, and until when it counts. */
  async listing(bundle: string = PUBLIC_BUNDLE): Promise<{ directory: Directory; expires: string } | null> {
    const m = await manifestOf(await this.db(), bundle), directory = m && readDirectory(m.directory);
    return m && directory ? { directory, expires: m.expires } : null;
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
  async state(): Promise<Cursor> { return cursor(await this.db(), PUBLIC_BUNDLE); }
  /** What everybody has been told so far. A new text is compared with this from the start. */
  async here(): Promise<EventRecord[]> { return received(await this.db(), PUBLIC_BUNDLE); }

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
  async #pending(vault: Vault, c: Pick<OpenCase, 'scenarioId' | 'events'>): Promise<EventRecord[]> {
    const db = await this.db(), scenario = c.scenarioId ? (await vault.scenarios()).find((s) => s.id === c.scenarioId) : null, taken = new Set(c.events.map((e) => e.key));
    const list = c.scenarioId ? (scenario ? (await received(db, scenario.bundle)).filter((e) => e.seq <= scenario.position) : []) : await received(db, PUBLIC_BUNDLE);
    return list.filter((e) => !taken.has(e.key));
  }
  async #take(vault: Vault, id: string): Promise<number> {
    // A paper cannot be linked yet. It is left before the loop, so not even a note that nothing concerns it is written, and the update waits.
    if ((await vault.formOf(id)) === 'document' && !this.documentLinker) return 0;
    let changed = 0;
    for (let turn = 0; turn < 100; turn++) {
      const c = await vault.openCase(id);
      if (!c) return changed;
      const e = (await this.#pending(vault, c))[0];
      if (!e) return changed;
      const link = this.documentLinker;
      if (c.form === 'document' && !link) return changed; // switched off while this was running
      const change = c.form === 'document' ? link!(c, e) : c.kind === 'du' ? moveNotice(c, e) : c.kind === 'compare' ? null : takeIn(c, e), r = await vault.applyEvent(id, c.revision, e, change);
      if (r.ok && change) { changed++; this.#changed(); } // a conflict means somebody saved in between, so it is worked out again
    }
    return changed;
  }
  /** Every case, each update in a transaction of its own. Stops when the vault closes, and goes on after the next unlock. */
  review(vault: Vault): Promise<number> {
    return this.alone(async () => {
      if (this.paused) return 0;
      let changed = 0;
      try { for (const c of await vault.listCases()) changed += await this.#take(vault, c.id); } catch (e) { if (!(e instanceof StoreError && e.reason === 'closed')) throw e; }
      return changed;
    });
  }
  /** For a send: takes in what waits for this case, then runs the given work with nothing able to come in between. */
  afterWaiting<T>(vault: Vault, id: string, work: () => Promise<T>): Promise<T> { return this.alone(async () => { await this.#take(vault, id); return work(); }); }
}

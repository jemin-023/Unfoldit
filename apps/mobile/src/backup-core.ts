/**
 * The steps of a backup and of a return from one. Encryption, the network and the sealed files come from outside, so all of it runs on a PC too.
 *
 * What makes it safe: objects first and the "current backup" last; nothing here is overwritten without a choice; and only what was read back counts.
 */
import { VAULT_STEPS, type Agreed, type CaseDump, type DumpFile, type Level, type Vault } from '@unfoldit/store';

export type Kind = 'case' | 'file' | 'manifest' | 'label';
export interface BackupKeys {
  /** Whether this phone has a backup key. */
  on(): boolean;
  /** Makes a new key and the code for it. Nothing is kept until `keep`. */
  prepare(): Promise<string>;
  /** The code typed back. Null when it is another one. */
  confirm(code: string): Promise<{ auth: string; envelope: string } | null>;
  /** The value that signs in. Null when it cannot be a code at all. */
  signIn(code: string): Promise<string | null>;
  /** Opens the envelope. False when it is damaged or of another code. */
  recover(code: string, envelope: string): Promise<boolean>;
  /** Whether this code opens this envelope to the key in use. */
  proves(code: string, envelope: string): Promise<boolean>;
  /** Stores the prepared or recovered key, and what signs this phone in. */
  keep(token: string): Promise<void>;
  seal(kind: Kind, name: string, bytes: Uint8Array): Promise<{ bytes: Uint8Array; sha256: string }>;
  /** Null when a single bit is different, or when it is another object. */
  open(kind: Kind, name: string, bytes: Uint8Array): Promise<Uint8Array | null>;
  /** What the server calls a case. It says nothing about it. */
  token(id: string): Promise<string>;
  forget(): Promise<void>;
}
export interface Reply { status: number; body: Uint8Array }
export interface BackupTools {
  keys: BackupKeys;
  /** `auth`: the sign-in value of the code, for what a phone alone may not do. The phone's own token is added outside this file. Throws when there is no answer. */
  call(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: string | Uint8Array, auth?: string): Promise<Reply>;
  digest(text: string): Promise<string>;
  digestBytes(bytes: Uint8Array): Promise<string>;
  files: { read(id: string): Promise<Uint8Array>; /** The same file again is no error. */ write(id: string, bytes: Uint8Array): Promise<void>; remove(ids: string[]): Promise<void> };
  phoneName(): string;
}

interface FileEntry extends DumpFile { object: string }
interface Entry { token: string; id: string; digest: string; object: string; files: FileEntry[] }
interface Manifest { schema: 1; number: number; base: number; made: string; vault: number; level: Level; cases: Entry[] }
interface State {
  head: { number: number; manifest: string; device: string; made: string } | null; envelope: string; bytes: number; limit: number; now: string;
  devices: { id: string; label: string; added: string; seen: string; ended: string | null; me: boolean }[]; deletions: { token: string; at: string; due: string; purged: string | null }[];
}
export type Problem =
  /** `unavailable`: no answer. `revoked`: this phone was taken off. `gone`: there is no such backup any more. `rolled-back`: the server offers an older backup than this phone saw. */
  | 'unavailable' | 'busy' | 'full' | 'revoked' | 'gone' | 'rolled-back' | 'damaged' | 'wrong-code' | 'newer-app' | 'already-on' | 'nothing-there' | 'too-many-phones' | 'failed';
export class BackupError extends Error { readonly problem: Problem; constructor(problem: Problem) { super(problem); this.problem = problem; } }
/** `both`: changed here and on another phone. `newer-there`: changed only there. `deleted-there`: deleted on another phone and still here. */
export interface Choice { id: string; kind: 'both' | 'newer-there' | 'deleted-there' }
export interface Done { number: number; made: string; cases: number; choices: Choice[]; /** In the backup and not on this phone. */ onlyThere: number }
export interface Phone { id: string; name: string; added: string; seen: string; ended: string | null; me: boolean }
export interface Look { made: string; number: number; level: Level; cases: number; originals: number; deleted: number; phones: Phone[] }
export interface Overview { phones: Phone[]; deletions: { at: string; due: string; purged: string | null }[]; head: { number: number; made: string } | null; bytes: number; limit: number }

const LEVELS: readonly Level[] = ['index', 'evidence', 'originals'], KEPT_HERE = 'kept-here-only', text = (b: Uint8Array) => new TextDecoder().decode(b), bytesOf = (s: string) => new TextEncoder().encode(s);
export const base64 = (b: Uint8Array): string => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); };
export const unbase64 = (s: string): Uint8Array => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const levelOf = (s: Readonly<Record<string, string>>): Level => LEVELS.find((l) => l === s['backup-level']) ?? 'evidence';

export interface Open { choices: Choice[]; onlyThere: number }
/** What the last backup left for the user. Kept in the vault, because most backups run while nobody looks. */
export const openOf = (s: Readonly<Record<string, string>>): Open => (s['backup-open'] ? (JSON.parse(s['backup-open']) as Open) : { choices: [], onlyThere: 0 });

export class Backup {
  readonly #t: BackupTools;
  #last: Promise<unknown> = Promise.resolve();
  constructor(tools: BackupTools) { this.#t = tools; }
  get on() { return this.#t.keys.on(); }
  /** One at a time. */
  #alone<T>(work: () => Promise<T>): Promise<T> { const job = this.#last.then(work); this.#last = job.catch(() => undefined); return job; }

  async #call(method: Parameters<BackupTools['call']>[0], path: string, body?: string | Uint8Array, auth?: string, fine: readonly number[] = []): Promise<Reply> {
    let r: Reply;
    try { r = await this.#t.call(method, `/v1/backup${path}`, body, auth); } catch { throw new BackupError('unavailable'); }
    if ((r.status >= 200 && r.status < 300) || fine.includes(r.status)) return r;
    if (r.status === 401) throw new BackupError(auth !== undefined || path === '/signin' ? 'wrong-code' : 'gone');
    throw new BackupError(({ 403: 'revoked', 404: 'damaged', 429: 'busy', 507: 'full', 413: 'full' } as Record<number, Problem>)[r.status] ?? (r.status >= 500 ? 'unavailable' : 'failed'));
  }
  async #state(): Promise<State> { return JSON.parse(text((await this.#call('GET', '/state')).body)) as State; }

  async #put(kind: Kind, name: string, bytes: Uint8Array): Promise<string> {
    const sealed = await this.#t.keys.seal(kind, name, bytes);
    await this.#call('PUT', `/objects/${sealed.sha256}`, sealed.bytes);
    return sealed.sha256;
  }
  /** Its address and its seal both have to be right. */
  async #get(kind: Kind, name: string, address: string): Promise<Uint8Array> {
    const { body } = await this.#call('GET', `/objects/${address}`), open = (await this.#t.digestBytes(body)) === address ? await this.#t.keys.open(kind, name, body) : null;
    if (!open) throw new BackupError('damaged');
    return open;
  }
  async #manifest(head: NonNullable<State['head']>): Promise<Manifest> {
    const m = JSON.parse(text(await this.#get('manifest', String(head.number), head.manifest))) as Manifest;
    if (m.number !== head.number) throw new BackupError('damaged');
    if (m.schema !== 1 || m.vault > VAULT_STEPS.length) throw new BackupError('newer-app');
    return m;
  }
  /** The files are read only when asked, because they are large. */
  async #case(e: Entry): Promise<CaseDump> {
    const body = text(await this.#get('case', e.token, e.object)), d = JSON.parse(body) as CaseDump;
    if (d.id !== e.id || (await this.#t.digest(body)) !== e.digest) throw new BackupError('damaged');
    return d;
  }
  async #file(f: FileEntry): Promise<Uint8Array> {
    const bytes = await this.#get('file', f.id, f.object);
    if (bytes.length !== f.bytes || (await this.#t.digestBytes(bytes)) !== f.sha256) throw new BackupError('damaged');
    return bytes;
  }

  // Turning it on

  prepare(): Promise<string> { if (this.on) throw new BackupError('already-on'); return this.#t.keys.prepare(); }
  /** The code, an account, the first backup, and then a rehearsal: with the typed code, everything is fetched and opened once. */
  turnOn(vault: Vault, code: string, level: Level): Promise<Done> {
    return this.#alone(async () => {
      const made = await this.#t.keys.confirm(code);
      if (!made) throw new BackupError('wrong-code');
      let r = await this.#call('POST', '/accounts', JSON.stringify({ auth: made.auth, envelope: made.envelope, label: '' }), undefined, [409]);
      if (r.status === 409) r = await this.#call('POST', '/signin', JSON.stringify({ auth: made.auth, label: '' })); // made at the last try, and only the answer was lost
      const { token } = JSON.parse(text(r.body)) as { token: string };
      await this.#t.keys.keep(token);
      await this.#forget(vault); await vault.set('backup-level', level);
      await this.#name();
      return this.#noted(vault, async () => { const done = await this.#tried(vault); await this.#rehearse(code); return done; });
    });
  }
  async #name(): Promise<void> { await this.#call('POST', '/label', JSON.stringify({ label: base64((await this.#t.keys.seal('label', 'phone', bytesOf(this.#t.phoneName().slice(0, 80)))).bytes) })); }
  async #rehearse(code: string): Promise<void> {
    const s = await this.#state(), deleted = new Set(s.deletions.map((d) => d.token));
    if (!s.head || !(await this.#t.keys.proves(code, s.envelope))) throw new BackupError('damaged');
    for (const e of (await this.#manifest(s.head)).cases) if (!deleted.has(e.token)) { await this.#case(e); for (const f of e.files) await this.#file(f); }
  }
  /** Whether this code really brings back what the server has now. Changes nothing. */
  rehearse(code: string): Promise<void> { return this.#alone(() => this.#rehearse(code)); }

  // Backing up

  /** Deletions go on their own and at once, also when a whole backup would take too long. */
  async #tellDeletions(vault: Vault): Promise<void> {
    const ids = await vault.untoldDeletions();
    if (!ids.length) return;
    await this.#call('POST', '/deletions', JSON.stringify({ tokens: await Promise.all(ids.map((id) => this.#t.keys.token(id))) }));
    await vault.deletionsTold(ids);
  }
  tellDeletions(vault: Vault): Promise<void> { return this.#alone(async () => { if (this.on) await this.#tellDeletions(vault); }); }
  /** Notes the result, good or bad. A failure takes nothing away from the last good backup. */
  backUp(vault: Vault): Promise<Done> { return this.#alone(() => this.#noted(vault, () => this.#tried(vault))); }
  async #noted(vault: Vault, work: () => Promise<Done>): Promise<Done> {
    try { const done = await work(); await vault.set('backup-open', JSON.stringify({ choices: done.choices, onlyThere: done.onlyThere } satisfies Open)); await vault.set('backup-problem', ''); await vault.set('backup-failed-at', ''); return done; } catch (e) {
      await vault.set('backup-problem', e instanceof BackupError ? e.problem : 'failed').catch(() => undefined);
      await vault.set('backup-failed-at', new Date().toISOString()).catch(() => undefined);
      throw e;
    }
  }
  async #tried(vault: Vault): Promise<Done> {
    // Somebody else was first, or a case was deleted elsewhere in the meantime: look again.
    for (let turn = 0; turn < 4; turn++) { const done = await this.#once(vault); if (done) return done; }
    throw new BackupError('busy');
  }
  async #once(vault: Vault): Promise<Done | null> {
    const { keys, digest } = this.#t;
    await this.#tellDeletions(vault);
    const s = await this.#state(), last = await vault.lastBackup(), set = await vault.settings();
    this.#notOlder(last, s);
    const head = s.head ? await this.#manifest(s.head) : null, deleted = new Set(s.deletions.map((d) => d.token)), agreed = await vault.backedUp(), fresh = set['backup-level-new'] === '1';
    // The level belongs to the backup. Without a choice of its own, this phone follows the one that is there.
    const level = head && !fresh ? head.level : levelOf(set);
    if (level !== set['backup-level']) await vault.set('backup-level', level);
    const there = new Map((head?.cases ?? []).filter((e) => !deleted.has(e.token)).map((e) => [e.id, e]));
    // Sent last time and never confirmed. What the server has of it is this phone's own version and not another phone's.
    for (const [id, a] of JSON.parse(set['backup-pending'] || '[]') as [string, Agreed][]) if (there.get(id)?.digest === a.there) agreed.set(id, a);
    const cases: Entry[] = [], choices: Choice[] = [], bases = new Map<string, Agreed>(), here = new Set<string>();
    let changed = there.size !== (head?.cases.length ?? 0) || head === null || head.level !== level;
    for (const { id } of await vault.listCases()) {
      const d = await vault.exportCase(id, level, digest);
      if (!d) continue;
      here.add(id);
      const body = JSON.stringify(d), now = await digest(body), token = await keys.token(id), e = there.get(id), base = agreed.get(id);
      if (deleted.has(token)) { if (base?.there === KEPT_HERE) bases.set(id, base); else { choices.push({ id, kind: 'deleted-there' }); if (base) bases.set(id, base); } continue; }
      const same = e && (e.digest === now || (base && base.here === now && base.there === e.digest));
      if (e && same) { cases.push(e); bases.set(id, { here: now, there: e.digest }); continue; }
      if (e && base?.there !== e.digest) {
        // Another phone wrote this one. Its version stays in the backup until the user has chosen.
        choices.push({ id, kind: base?.here === now ? 'newer-there' : 'both' }); cases.push(e); if (base) bases.set(id, base);
        continue;
      }
      const files: FileEntry[] = [];
      for (const f of d.files) {
        const old = e?.files.find((x) => x.id === f.id && x.sha256 === f.sha256), bytes = old ? null : f.place === 'office' ? (await vault.file(f.id))?.bytes : await this.#t.files.read(f.id);
        if (!old && !bytes) throw new BackupError('failed');
        files.push({ ...f, object: old?.object ?? (await this.#put('file', f.id, bytes!)) });
      }
      cases.push({ token, id, digest: now, object: await this.#put('case', token, bytesOf(body)), files });
      bases.set(id, { here: now, there: now }); changed = true;
    }
    // A case of another phone that is not here is carried on, so that this backup does not lose it.
    const onlyThere = [...there.values()].filter((e) => !here.has(e.id));
    cases.push(...onlyThere);
    if (!changed && s.head) { await vault.noteBackup({ number: s.head.number, digest: s.head.manifest, made: s.head.made, cases: bases }); return { number: s.head.number, made: s.head.made, cases: cases.length, choices, onlyThere: onlyThere.length }; }

    const base = s.head?.number ?? 0, number = base + 1, manifest: Manifest = { schema: 1, number, base, made: s.now, vault: VAULT_STEPS.length, level, cases };
    const address = await this.#put('manifest', String(number), bytesOf(JSON.stringify(manifest)));
    const objects = cases.flatMap((e) => [{ sha256: e.object, token: e.token }, ...e.files.map((f) => ({ sha256: f.object, token: e.token }))]);
    await vault.set('backup-pending', JSON.stringify([...bases]));
    const r = await this.#call('POST', '/commit', JSON.stringify({ base, manifest: address, objects }), undefined, [409, 410, 422]);
    if (r.status !== 200) return null;
    // Only what the server gives back again counts as a backup.
    const after = await this.#state();
    if (!after.head || after.head.number < number) throw new BackupError('rolled-back');
    if (after.head.number === number) { if (after.head.manifest !== address) throw new BackupError('damaged'); await this.#manifest(after.head); }
    const { made } = JSON.parse(text(r.body)) as { made: string };
    await vault.noteBackup({ number, digest: address, made, cases: bases }); await vault.set('backup-pending', ''); await vault.set('backup-level-new', '');
    return { number, made, cases: cases.length, choices, onlyThere: onlyThere.length };
  }

  /** It counts for the whole backup, so the other phones follow it. */
  async setLevel(vault: Vault, level: Level): Promise<void> { await vault.set('backup-level', level); await vault.set('backup-level-new', '1'); }
  async #forget(vault: Vault): Promise<void> { await vault.forgetBackup(); for (const k of ['backup-open', 'backup-pending', 'backup-level-new', 'backup-problem', 'backup-failed-at']) await vault.set(k, ''); }

  /** The server may not offer an older backup than this phone saw, or another one under the same number. */
  #notOlder(last: { number: number; digest: string } | null, s: State): void { if (last && (!s.head || s.head.number < last.number || (s.head.number === last.number && s.head.manifest !== last.digest))) throw new BackupError('rolled-back'); }

  /** The user's choice for one case. The version that is not chosen stays in the older backups for as long as those are kept. */
  resolve(vault: Vault, id: string, choice: 'here' | 'there'): Promise<void> {
    return this.#alone(async () => { await this.#resolve(vault, id, choice); const open = openOf(await vault.settings()); await vault.set('backup-open', JSON.stringify({ ...open, choices: open.choices.filter((c) => c.id !== id) } satisfies Open)); });
  }
  async #resolve(vault: Vault, id: string, choice: 'here' | 'there'): Promise<void> {
    const s = await this.#state(), token = await this.#t.keys.token(id), level = levelOf(await vault.settings());
    const now = async () => { const d = await vault.exportCase(id, level, this.#t.digest); return d ? this.#t.digest(JSON.stringify(d)) : null; };
    if (s.deletions.some((d) => d.token === token)) {
      if (choice === 'there') { await vault.deleteCase(id); await vault.deletionsTold([id]); } else await vault.noteAgreed(id, { here: (await now()) ?? '', there: KEPT_HERE });
      return;
    }
    const e = s.head && (await this.#manifest(s.head)).cases.find((x) => x.id === id);
    if (!e) return;
    if (choice === 'here') return vault.noteAgreed(id, { here: '', there: e.digest }); // the next backup writes this phone's version
    const { dump, office } = await this.#bring(e);
    await vault.replaceCase(dump, { cutoff: s.head!.made, files: office });
    await vault.noteAgreed(id, { here: (await now())!, there: e.digest });
  }

  // Coming back

  /** Reads a case and its files completely before anything is written into the vault. */
  async #bring(e: Entry): Promise<{ dump: CaseDump; office: Map<string, Uint8Array> }> {
    const dump = await this.#case(e), office = new Map<string, Uint8Array>();
    for (const f of e.files) { const bytes = await this.#file(f); if (f.place === 'office') office.set(f.id, bytes); else await this.#t.files.write(f.id, bytes); }
    return { dump, office };
  }
  #phones = (s: State): Promise<Phone[]> => Promise.all(s.devices.map(async ({ label, ...d }) => { const b = label ? await this.#t.keys.open('label', 'phone', unbase64(label)) : null; return { ...d, name: b ? text(b) : '' }; }));
  /** Signs this phone in with the code and shows what is there. Nothing is brought back yet. */
  look(code: string): Promise<Look> {
    return this.#alone(async () => {
      if (this.on) throw new BackupError('already-on');
      const auth = await this.#t.keys.signIn(code);
      if (!auth) throw new BackupError('wrong-code');
      const r = await this.#call('POST', '/signin', JSON.stringify({ auth, label: '' }), undefined, [409]);
      if (r.status === 409) throw new BackupError('too-many-phones');
      const { token, envelope } = JSON.parse(text(r.body)) as { token: string; envelope: string };
      if (!(await this.#t.keys.recover(code, envelope))) throw new BackupError('damaged');
      await this.#t.keys.keep(token); await this.#name();
      return this.#look();
    });
  }
  async #look(): Promise<Look> {
    const s = await this.#state();
    if (!s.head) throw new BackupError('nothing-there');
    const m = await this.#manifest(s.head), deleted = new Set(s.deletions.map((d) => d.token)), cases = m.cases.filter((e) => !deleted.has(e.token));
    return { made: s.head.made, number: s.head.number, level: m.level, cases: cases.length, originals: cases.reduce((n, e) => n + e.files.length, 0), deleted: m.cases.length - cases.length, phones: await this.#phones(s) };
  }
  /** Deletions first, then every object is checked, and only then is anything written, all of it at once. */
  restore(vault: Vault): Promise<{ added: number; here: number; made: string }> {
    return this.#alone(async () => {
      const s = await this.#state();
      if (!s.head) throw new BackupError('nothing-there');
      const last = await vault.lastBackup();
      this.#notOlder(last, s);
      const m = await this.#manifest(s.head), deleted = new Set(s.deletions.map((d) => d.token)), known = new Set((await vault.listCases()).map((c) => c.id)), gone = new Set(await vault.deletedCases()), dumps: CaseDump[] = [], files = new Map<string, Uint8Array>(), entries = new Map<string, Entry>();
      const wanted = m.cases.filter((e) => !deleted.has(e.token) && !known.has(e.id) && !gone.has(e.id)), sealed = wanted.flatMap((e) => e.files.filter((f) => f.place === 'sealed').map((f) => f.id));
      let r: Awaited<ReturnType<Vault['restore']>>;
      try {
        for (const e of wanted) {
          const { dump, office } = await this.#bring(e);
          dumps.push(dump); entries.set(e.id, e); for (const [id, b] of office) files.set(id, b);
        }
        r = await vault.restore(dumps, { cutoff: s.head.made, files });
      } catch (e) { await this.#t.files.remove(sealed).catch(() => undefined); throw e; } // a picture without its case would never be found again
      const bases = await vault.backedUp();
      if (!last) await vault.set('backup-level', m.level);
      const level = levelOf(await vault.settings());
      for (const id of r.added) bases.set(id, { here: await this.#t.digest(JSON.stringify(await vault.exportCase(id, level, this.#t.digest))), there: entries.get(id)!.digest });
      await vault.noteBackup({ number: s.head.number, digest: s.head.manifest, made: s.head.made, cases: bases });
      await vault.set('backup-open', JSON.stringify({ ...openOf(await vault.settings()), onlyThere: 0 } satisfies Open));
      if (r.added.length) await vault.set('restored', s.head.made);
      return { added: r.added.length, here: known.size, made: s.head.made };
    });
  }

  // Phones, and the end of it

  async overview(): Promise<Overview> { const s = await this.#alone(() => this.#state()); return { phones: await this.#phones(s), deletions: s.deletions.map(({ at, due, purged }) => ({ at, due, purged })), head: s.head && { number: s.head.number, made: s.head.made }, bytes: s.bytes, limit: s.limit }; }
  /** Needs the code: whoever holds the old phone must not be able to shut out its owner. */
  takeOff(id: string, code: string): Promise<void> { return this.#alone(async () => { const auth = await this.#t.keys.signIn(code); if (!auth) throw new BackupError('wrong-code'); await this.#call('DELETE', `/devices/${id}`, undefined, auth); }); }
  /** `code`: also delete the backup now. Without it the backup stays on the server, for a month if no other phone uses it. */
  turnOff(vault: Vault, code: string | null): Promise<void> {
    return this.#alone(async () => {
      if (code !== null) {
        // The code of another backup would delete that one.
        const auth = await this.#t.keys.signIn(code); if (!auth || !(await this.#t.keys.proves(code, (await this.#state()).envelope))) throw new BackupError('wrong-code');
        await this.#call('DELETE', '/account', undefined, auth);
      } else try { await this.#call('DELETE', '/devices/me'); } catch (e) { if (!(e instanceof BackupError && (e.problem === 'revoked' || e.problem === 'gone'))) throw e; }
      await this.#t.keys.forget(); await this.#forget(vault);
    });
  }
}

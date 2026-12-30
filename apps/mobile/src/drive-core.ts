/**
 * Google Drive for files the person picked in Google's own window, and for nothing else. Read only.
 * No build can start this today: Google's sign-in on Android needs its own library and an app registered with Google, and neither is here.
 * It is written and tested against a stand-in, so that only the window is missing.
 */
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file', MAX_DRIVE_FILE = 10 * 1024 * 1024;
const API = 'https://www.googleapis.com/drive/v3', REVOKE = 'https://oauth2.googleapis.com/revoke', FIELDS = 'id,name,mimeType,trashed,modifiedTime,md5Checksum,size,capabilities/canDownload', MAX_JSON = 1024 * 1024;

export interface Grant { token: string; scopes: string[]; picked: string[] }
/** Google's own window. `quiet` gets a new token for what was already agreed, without a window, or null. */
export interface DriveDoor { pick: () => Promise<Grant | null>; quiet: () => Promise<Grant | null> }
/** Fails when there is no answer or it is longer than `max`. It follows no redirect to another site. */
export type Http = (r: { method: 'GET' | 'POST'; url: string; token: string | null; max: number }) => Promise<{ status: number; body: Uint8Array }>;
/** A place in the vault. The names of files are private. */
export interface Keep { read: () => Promise<string | null>; write: (text: string) => Promise<void>; wipe: () => Promise<void> }
export type FileState = 'same' | 'changed' | 'renamed' | 'trashed' | 'gone' | 'no-access';
export interface DriveFile { id: string; name: string; state: FileState; /** The new name that waits for an answer. */ newName: string | null; /** The version that is saved here or was picked. */ version: string }
export type Later = 'off' | 'not-connected' | 'sign-in' | 'later';
export type FetchResult = { ok: true; name: string; type: string; bytes: Uint8Array } | { ok: false; problem: Later | 'not-picked' | 'gone' | 'no-access' | 'ask-name' | 'too-large' | 'not-a-file' | 'damaged' };

interface Kept { files: DriveFile[]; place: string }
interface About { id: string; name: string; mimeType: string; trashed: boolean; version: string; md5: string | null; size: number; canDownload: boolean }
class Stop extends Error { readonly why: Later | 'gone' | 'no-access' | 'lost-place'; constructor(why: Stop['why']) { super(why); this.why = why; } }

const obj = (x: unknown): Record<string, unknown> => { if (typeof x !== 'object' || x === null || Array.isArray(x)) throw new Stop('later'); return x as Record<string, unknown>; };
const str = (x: unknown): string => { if (typeof x !== 'string' || !x) throw new Stop('later'); return x; };
const later = (e: unknown): Later => (e instanceof Stop && (e.why === 'off' || e.why === 'not-connected' || e.why === 'sign-in') ? e.why : 'later');
const ID = /^[\w-]{1,200}$/;
function aboutOf(x: unknown): About {
  const f = obj(x), md5 = typeof f.md5Checksum === 'string' ? f.md5Checksum : null;
  return { id: str(f.id), name: str(f.name), mimeType: str(f.mimeType), trashed: f.trashed === true, version: md5 ?? str(f.modifiedTime), md5, size: Number(f.size ?? 0), canDownload: obj(f.capabilities).canDownload === true };
}
/** Where a file stands. A folder is not looked at, so a moved file stays the same file. */
function standing(old: DriveFile, now: About): DriveFile {
  const newName = now.name === old.name ? null : now.name;
  return { ...old, newName, state: now.trashed ? 'trashed' : !now.canDownload ? 'no-access' : newName ? 'renamed' : now.version === old.version ? 'same' : 'changed' };
}

export class Drive {
  readonly #door: DriveDoor | null; readonly #http: Http; readonly #keep: Keep; readonly #md5: (b: Uint8Array) => Promise<string>;
  /** Only in memory. It is never written anywhere. */
  #token: string | null = null;
  /** Goes up when Drive is disconnected. Work that began before it may not write or return anything. */
  #turn = 0;
  #last: Promise<unknown> = Promise.resolve();
  constructor(door: DriveDoor | null, http: Http, keep: Keep, md5: (b: Uint8Array) => Promise<string>) { this.#door = door; this.#http = http; this.#keep = keep; this.#md5 = md5; }

  /** Reading and writing what is kept, one after the other, so that nothing is written after it was wiped. */
  #alone<T>(work: () => Promise<T>): Promise<T> { const job = this.#last.then(work); this.#last = job.catch(() => undefined); return job; }
  #still(turn: number) { if (turn !== this.#turn) throw new Stop('not-connected'); }
  async #read(): Promise<Kept | null> { return this.#alone(async () => { const t = await this.#keep.read(); return t ? (JSON.parse(t) as Kept) : null; }); }
  #change(turn: number, f: (k: Kept) => Kept): Promise<void> {
    return this.#alone(async () => { this.#still(turn); const t = await this.#keep.read(); await this.#keep.write(JSON.stringify(f(t ? (JSON.parse(t) as Kept) : { files: [], place: '' }))); });
  }
  async #giveBack(token: string): Promise<boolean> { try { return (await this.#http({ method: 'POST', url: `${REVOKE}?token=${encodeURIComponent(token)}`, token: null, max: MAX_JSON })).status === 200; } catch { return false; } }
  /** Takes a permission only if it is for picked files and nothing else. Anything more is given back. */
  async #take(turn: number, g: Grant): Promise<'ok' | 'too-wide'> {
    if (g.scopes.length !== 1 || g.scopes[0] !== DRIVE_SCOPE) { await this.#giveBack(g.token); return 'too-wide'; }
    if (turn !== this.#turn) { await this.#giveBack(g.token); throw new Stop('not-connected'); }
    this.#token = g.token; return 'ok';
  }
  async #quiet(turn: number): Promise<void> { this.#token = null; const g = await this.#door!.quiet().catch(() => null); if (!g || (await this.#take(turn, g)) !== 'ok') throw new Stop('sign-in'); }

  async #ask(turn: number, path: string, max = MAX_JSON): Promise<Uint8Array> {
    for (let renewed = false; ; renewed = true) {
      if (!this.#token) { await this.#quiet(turn); renewed = true; }
      let r: { status: number; body: Uint8Array };
      try { r = await this.#http({ method: 'GET', url: API + path, token: this.#token, max }); } catch { this.#still(turn); throw new Stop('later'); }
      this.#still(turn);
      if (r.status === 200) return r.body;
      if (r.status === 401) { this.#token = null; if (renewed) throw new Stop('sign-in'); continue; }
      if (r.status === 404) throw new Stop('gone');
      if (r.status === 410 || r.status === 400) throw new Stop('lost-place');
      // Google says 403 both for "too fast" and for "not allowed".
      if (r.status === 403) { let why = ''; try { why = new TextDecoder().decode(r.body); } catch { /* no reason given */ } throw new Stop(/rateLimitExceeded|quotaExceeded|userRateLimit|dailyLimit/i.test(why) || !why.includes('reason') ? 'later' : 'no-access'); }
      throw new Stop('later');
    }
  }
  async #json(turn: number, path: string): Promise<Record<string, unknown>> { const b = await this.#ask(turn, path); try { return obj(JSON.parse(new TextDecoder().decode(b))); } catch { throw new Stop('later'); } }
  #about(turn: number, id: string): Promise<About> { return this.#json(turn, `/files/${id}?fields=${encodeURIComponent(FIELDS)}&supportsAllDrives=true`).then(aboutOf); }
  async #place(turn: number): Promise<string> { return str((await this.#json(turn, '/changes/startPageToken?supportsAllDrives=true')).startPageToken); }

  /** Opens Google's window. The files picked there join the ones from before. */
  async connect(): Promise<'connected' | 'cancelled' | 'too-wide' | 'nothing-picked' | Later> {
    if (!this.#door) return 'off';
    const turn = this.#turn;
    try {
      const g = await this.#door.pick();
      if (!g) return 'cancelled';
      if ((await this.#take(turn, g)) !== 'ok') return 'too-wide';
      const ids = [...new Set(g.picked)].filter((id) => ID.test(id)), found: DriveFile[] = [];
      if (!ids.length) return 'nothing-picked';
      const place = await this.#place(turn); // first the place, so that a change in between is seen by the next look
      for (const id of ids) { const a = await this.#about(turn, id); found.push(standing({ id, name: a.name, state: 'same', newName: null, version: a.version }, a)); }
      await this.#change(turn, (k) => ({ place: k.place || place, files: [...k.files.filter((f) => !ids.includes(f.id)), ...found] }));
      return 'connected';
    } catch (e) { return later(e); }
  }

  /** Asks what changed since the last look. If Google no longer knows the place, every picked file is looked at. */
  async look(): Promise<'looked' | Later> {
    if (!this.#door) return 'off';
    const turn = this.#turn;
    try {
      const k = await this.#read();
      if (!k) return 'not-connected';
      const news = new Map<string, About | 'gone'>(), known = new Set(k.files.map((f) => f.id));
      let place = k.place;
      try {
        for (let page = 0, next: string | null = place; next; page++) {
          if (page > 500) throw new Stop('lost-place');
          const r = await this.#json(turn, `/changes?pageToken=${encodeURIComponent(next)}&includeRemoved=true&supportsAllDrives=true&includeItemsFromAllDrives=true&fields=${encodeURIComponent(`nextPageToken,newStartPageToken,changes(fileId,removed,file(${FIELDS}))`)}`);
          if (!Array.isArray(r.changes)) throw new Stop('later');
          for (const x of r.changes) { const c = obj(x), id = str(c.fileId); if (known.has(id)) news.set(id, c.removed === true || !c.file ? 'gone' : aboutOf(c.file)); }
          next = typeof r.nextPageToken === 'string' ? r.nextPageToken : null;
          if (!next) place = str(r.newStartPageToken);
        }
      } catch (e) {
        if (!(e instanceof Stop) || (e.why !== 'lost-place' && e.why !== 'gone')) throw e;
        news.clear(); place = await this.#place(turn);
        for (const id of known) news.set(id, await this.#about(turn, id).catch((x: unknown) => { if (x instanceof Stop && x.why === 'gone') return 'gone' as const; throw x; }));
      }
      await this.#change(turn, (now) => ({ place, files: now.files.map((f) => { const n = news.get(f.id); return !n ? f : n === 'gone' ? { ...f, state: 'gone', newName: null } : standing(f, n); }) }));
      return 'looked';
    } catch (e) { return later(e); }
  }

  /** The person said that the file with the new name is still the right one. */
  async acceptName(id: string): Promise<void> { await this.#change(this.#turn, (k) => ({ ...k, files: k.files.map((f) => (f.id === id && f.state === 'renamed' && f.newName ? { ...f, name: f.newName, newName: null, state: 'changed' } : f)) })); }

  /** The content of one picked file, only if it is exactly what Drive announced just before. */
  async fetch(id: string): Promise<FetchResult> {
    if (!this.#door) return { ok: false, problem: 'off' };
    const turn = this.#turn, no = (problem: Exclude<FetchResult, { ok: true }>['problem']): FetchResult => ({ ok: false, problem });
    try {
      const k = await this.#read(), file = k?.files.find((f) => f.id === id);
      if (!k) return no('not-connected');
      if (!file) return no('not-picked');
      const a = await this.#about(turn, id), now = standing(file, a), save = (f: DriveFile) => this.#change(turn, (x) => ({ ...x, files: x.files.map((y) => (y.id === id ? f : y)) }));
      if (now.state === 'trashed' || now.state === 'no-access' || now.state === 'renamed') { await save(now); return no(now.state === 'trashed' ? 'gone' : now.state === 'renamed' ? 'ask-name' : 'no-access'); }
      if (!a.md5) return no('not-a-file'); // a Google document has no bytes of its own
      if (!(a.size <= MAX_DRIVE_FILE)) return no('too-large');
      const bytes = await this.#ask(turn, `/files/${id}?alt=media&supportsAllDrives=true`, MAX_DRIVE_FILE);
      if (bytes.length !== a.size || (await this.#md5(bytes)) !== a.md5) return no('damaged');
      await save({ ...file, version: a.version, state: 'same', newName: null });
      return { ok: true, name: a.name, type: a.mimeType, bytes };
    } catch (e) { return no(e instanceof Stop && (e.why === 'gone' || e.why === 'no-access') ? e.why : later(e)); }
  }

  /** Ends the access here at once, and then at Google. `only-here`: Google could not be told, so the person has to remove the app in the Google account too. */
  async disconnect(): Promise<'disconnected' | 'only-here' | 'off'> {
    if (!this.#door) return 'off';
    this.#turn++;
    const token = this.#token; this.#token = null;
    await this.#alone(() => this.#keep.wipe());
    const last = token ?? (await this.#door.quiet().catch(() => null))?.token ?? null;
    return last && (await this.#giveBack(last)) ? 'disconnected' : 'only-here';
  }
  async state(): Promise<{ connected: boolean; files: DriveFile[] }> { const k = this.#door ? await this.#read() : null; return { connected: !!k, files: k?.files ?? [] }; }
}

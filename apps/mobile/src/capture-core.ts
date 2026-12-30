/**
 * Pure TypeScript core for document capture: resource limits, the one-page-at-a-time reading job,
 * and the quarantine queue for shares waiting before a goal exists.
 * No react-native, expo, Node, or native imports: everything native is injected so PC tests run directly.
 */
import {
  acceptResult,
  begin,
  next,
  type HiddenText,
  type Job,
  type PageBox,
  type PageMeasures,
  type PageTransform,
  type RawPage,
  type Reading,
  type Result,
  type State,
} from '@unfoldit/core';
import {
  StoreError,
  type CaptureToken,
  type StagedPage,
  type StoredFile,
  type Vault,
} from '@unfoldit/store';

const KB = 1024;
const MB = 1024 * KB;

/** Provisional capture, reading, OCR and queue limits (Phase 5 section 4). */
export const LIMITS = {
  /** One imported file: 25 MB. */
  fileBytes: 25 * MB,
  /** One document case: 40 pages, 100 MB of files. */
  casePages: 40,
  caseBytes: 100 * MB,
  /** Pasted or shared text: 20,000 characters, 80 KB strict UTF-8. */
  textChars: 20_000,
  textBytes: 80 * KB,
  /** Shares waiting before a goal exists: 5 items, 50 MB together. */
  shareCount: 5,
  shareBytes: 50 * MB,
  /** Free space required to start reading: 2x file size plus 50 MB. */
  freeSpaceFactor: 2,
  freeSpaceBufferBytes: 50 * MB,
  /** Pause reading when battery is below 10% and not charging. */
  minBattery: 10,
  /** One decoded page: 2,000 px wide, 3,000 px high, 6 million pixels. */
  pageMaxWidth: 2_000,
  pageMaxHeight: 3_000,
  pageMaxPixels: 6_000_000,
  /** Picture header limit before decoding. */
  imageMaxHeaderPixels: 100_000_000,
  /** OCR output cap per page: 5,000 words and 256 KB. */
  ocrMaxWords: 5_000,
  ocrMaxBytes: 256 * KB,
  /** Max consecutive stale results for one (pageId, reading) before pausing. */
  maxStaleRetries: 3,
} as const;

// Part 1: Resources and limits

export type Heat = 'normal' | 'warm' | 'severe';
export interface Resources {
  freeBytes: number;
  heat: Heat;
  battery: number;
  charging: boolean;
  saver: boolean;
  memoryLow: boolean;
}
export type StopReason = 'heat' | 'battery' | 'memory' | 'space';
export type GoDecision = { ok: true } | { ok: false; why: StopReason };

/** Whether reading may go on to the next page. */
export function mayGoOn(r: Resources): GoDecision {
  if (r.heat === 'severe') return { ok: false, why: 'heat' };
  if (r.battery < LIMITS.minBattery && !r.charging) return { ok: false, why: 'battery' };
  if (r.memoryLow) return { ok: false, why: 'memory' };
  return { ok: true };
}

/** Whether there is enough free space to start: at least twice the file size plus 50 MB. */
export function mayStart(freeBytes: number, fileBytes: number): { ok: true } | { ok: false; why: 'space' } {
  if (
    !Number.isFinite(freeBytes) ||
    !Number.isFinite(fileBytes) ||
    fileBytes < 0 ||
    freeBytes < LIMITS.freeSpaceFactor * fileBytes + LIMITS.freeSpaceBufferBytes
  ) {
    return { ok: false, why: 'space' };
  }
  return { ok: true };
}

// Validation of RawPage returned by the isolated reader process

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isFiniteNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isBox = (v: unknown): v is PageBox =>
  Array.isArray(v) &&
  v.length === 4 &&
  isFiniteNumber(v[0]) &&
  isFiniteNumber(v[1]) &&
  isFiniteNumber(v[2]) &&
  isFiniteNumber(v[3]);

const isTransform = (v: unknown): v is PageTransform => {
  if (!isRecord(v)) return false;
  const turn = v['turn'];
  if (turn !== 0 && turn !== 90 && turn !== 180 && turn !== 270) return false;
  const corners = v['corners'];
  if (corners === null) return true;
  if (!Array.isArray(corners) || corners.length !== 4) return false;
  return corners.every(
    (pt) => Array.isArray(pt) && pt.length === 2 && isFiniteNumber(pt[0]) && isFiniteNumber(pt[1]),
  );
};

const isReading = (v: unknown): v is Reading => {
  if (!isRecord(v)) return false;
  const state = v['state'];
  if (state === 'failed' || state === 'too-much-text') return true;
  if (state !== 'done' || !Array.isArray(v['lines'])) return false;
  return v['lines'].every((line) => {
    if (!isRecord(line)) return false;
    if (typeof line['text'] !== 'string' || !isBox(line['box']) || !isFiniteNumber(line['angle'])) return false;
    const words = line['words'];
    if (!Array.isArray(words)) return false;
    return words.every(
      (w) =>
        isRecord(w) &&
        typeof w['text'] === 'string' &&
        isBox(w['box']) &&
        (w['confidence'] === null || isFiniteNumber(w['confidence'])),
    );
  });
};

const isHidden = (v: unknown): v is HiddenText => {
  if (!isRecord(v)) return false;
  const state = v['state'];
  if (state === 'none' || state === 'not-available') return true;
  if (state !== 'found' || typeof v['text'] !== 'string') return false;
  const spans = v['spans'];
  if (spans === null) return true;
  if (!Array.isArray(spans)) return false;
  return spans.every((s) => isRecord(s) && typeof s['text'] === 'string' && isBox(s['box']));
};

const isMeasures = (v: unknown): v is PageMeasures => {
  if (!isRecord(v)) return false;
  if (!isFiniteNumber(v['sharpness']) || !isFiniteNumber(v['glare']) || !isFiniteNumber(v['dark'])) return false;
  const textHeight = v['textHeight'];
  if (textHeight !== null && !isFiniteNumber(textHeight)) return false;
  const tiles = v['tiles'];
  if (!isRecord(tiles)) return false;
  if (!isFiniteNumber(tiles['columns']) || !isFiniteNumber(tiles['rows'])) return false;
  if (!Array.isArray(tiles['light']) || !tiles['light'].every(isFiniteNumber)) return false;
  if (!Array.isArray(tiles['ink']) || !tiles['ink'].every(isFiniteNumber)) return false;
  return true;
};

/** Checks that a native RawPage result has the expected identity and all required fields. */
export function validRawPage(value: unknown, expected: Pick<CaptureToken, 'pageId' | 'reading'>): value is RawPage {
  if (!isRecord(value)) return false;
  if (value['pageId'] !== expected.pageId) return false;
  const reading = value['reading'];
  if (typeof reading !== 'number' || !Number.isInteger(reading) || reading !== expected.reading) return false;
  if (!isFiniteNumber(value['width']) || value['width'] <= 0) return false;
  if (!isFiniteNumber(value['height']) || value['height'] <= 0) return false;
  if (!isTransform(value['transform'])) return false;
  if (!isReading(value['latin']) || !isReading(value['devanagari'])) return false;
  if (!isHidden(value['hidden'])) return false;
  if (!isMeasures(value['measures'])) return false;
  return true;
}

// Part 2: ReadingJob

export interface ReadingTools {
  recognise(fileId: string, page: number, token: CaptureToken, transform: PageTransform): Promise<RawPage>;
  resources(): Resources;
  optional?: { pause(): void };
}
export type JobOutcome = 'read' | 'paused' | 'cancelled';

/**
 * Per-(vault, stagingId) serialization lock so two ReadingJob instances for the same draft
 * never run or keep a `recognise` call open at the same time.
 */
const draftLocks = new WeakMap<Vault, Map<string, Promise<unknown>>>();

function withDraftLock<T>(vault: Vault, stagingId: string, work: () => Promise<T>): Promise<T> {
  const existing = draftLocks.get(vault);
  const perVault = existing ?? new Map<string, Promise<unknown>>();
  if (!existing) draftLocks.set(vault, perVault);
  const prev = perVault.get(stagingId) ?? Promise.resolve();
  const run = prev.then(work, work);
  const guard = run.then(
    () => undefined,
    () => undefined,
  );
  perVault.set(stagingId, guard);
  return run.finally(() => {
    if (perVault.get(stagingId) === guard) perVault.delete(stagingId);
  });
}

const isClosed = (e: unknown): boolean => e instanceof StoreError && e.reason === 'closed';

/**
 * Reads the waiting pages of a draft in position order, one at a time, following the Phase 1 controller.
 * All writes go through `vault.savePage`, whose token check inside the transaction is the last word.
 *
 * Concurrency guarantee:
 * - Calling `run()` twice on the same job returns the active run promise.
 * - Multiple `ReadingJob` instances for the same `(vault, stagingId)` are serialized via `withDraftLock`,
 *   releasing the lock only after any in-flight `recognise` call has settled.
 */
export class ReadingJob {
  readonly #tools: ReadingTools;
  readonly #vault: Vault;
  readonly #job: Job;
  readonly #stagingId: string;
  #state: State;
  #pausedFor: StopReason | 'busy' | null = null;
  #cancelled = false;
  #running: Promise<JobOutcome> | null = null;
  readonly pageStates = new Map<string, 'read' | 'invalid-proposal'>();

  constructor(tools: ReadingTools, vault: Vault, job: Job, stagingId: string) {
    this.#tools = tools;
    this.#vault = vault;
    this.#job = job;
    this.#stagingId = stagingId;
    this.#state = begin('import');
  }

  get state(): State {
    return this.#state;
  }

  /** Why the last run stopped before the end, for the screen to say. Null while it runs, and after it finished or was cancelled. `busy`: results kept going stale. */
  get pausedFor(): StopReason | 'busy' | null {
    return this.#pausedFor;
  }

  get cancelled(): boolean {
    return this.#cancelled || this.#job.cancelled;
  }

  cancel(): void {
    this.#cancelled = true;
    this.#transitionCancel('user-cancelled');
  }

  run(onPage: (done: number, of: number) => void): Promise<JobOutcome> {
    if (this.#running) return this.#running;
    if (this.cancelled) {
      this.#transitionCancel('user-cancelled');
      return Promise.resolve('cancelled');
    }
    if (this.#vault.closed) {
      this.#transitionCancel('case-closed');
      return Promise.resolve('cancelled');
    }
    const p = withDraftLock(this.#vault, this.#stagingId, () => this.#execute(onPage)).finally(() => {
      this.#running = null;
    });
    this.#running = p;
    return p;
  }

  #transitionCancel(event: 'user-cancelled' | 'case-closed' | 'case-deleted' | 'permission-withdrawn'): void {
    const moved = next(this.#state, event);
    if (!('error' in moved)) this.#state = moved;
  }

  #checkAccept() {
    const result: Result = {
      jobId: this.#job.id,
      attempt: this.#job.attempt,
      caseRevision: this.#job.caseRevision,
      sourceVersions: this.#job.sourceVersions,
      permissionEpoch: this.#job.permissionEpoch,
      versions: this.#job.versions,
      operation: 'read',
    };
    return acceptResult(this.#job, result, {
      job: this.#job,
      caseRevision: this.#job.caseRevision,
      caseDeleted: false,
      sourceVersions: this.#job.sourceVersions,
    });
  }

  #enterRead(): void {
    if (this.#state.at === 'deferred') {
      const resumed = next(this.#state, 'resumed');
      if (!('error' in resumed)) this.#state = resumed;
      return;
    }
    if (this.#state.at === 'import') {
      const classified = next(this.#state, 'done');
      if (!('error' in classified)) this.#state = classified;
    }
    if (this.#state.at === 'classify') {
      const reading = next(this.#state, 'done');
      if (!('error' in reading)) this.#state = reading;
      return;
    }
    if (this.#state.at === 'verify') {
      this.#state = { at: 'read', resume: null, retried: false };
    }
  }

  async #save(token: CaptureToken, state: 'read' | 'problem', raw: RawPage | null): Promise<'saved' | 'stale' | 'closed'> {
    try {
      return await this.#vault.savePage(token, state, raw);
    } catch (e) {
      if (isClosed(e)) return 'closed';
      throw e;
    }
  }

  #pause(why: StopReason | 'busy'): 'paused' {
    this.#tools.optional?.pause();
    this.#pausedFor = why;
    const paused = next(this.#state, why === 'memory' || why === 'busy' ? 'budget-spent' : 'low-power');
    if (!('error' in paused)) this.#state = paused;
    return 'paused';
  }

  async #execute(onPage: (done: number, of: number) => void): Promise<JobOutcome> {
    this.#pausedFor = null;
    if (this.cancelled) {
      this.#transitionCancel('user-cancelled');
      return 'cancelled';
    }
    if (this.#vault.closed) {
      this.#transitionCancel('case-closed');
      return 'cancelled';
    }
    const initialAccept = this.#checkAccept();
    if (!initialAccept.accepted) {
      this.#transitionCancel(initialAccept.reason === 'case-deleted' ? 'case-deleted' : 'permission-withdrawn');
      return 'cancelled';
    }

    this.#enterRead();
    const staleCounts = new Map<string, number>();

    while (true) {
      if (this.cancelled) {
        this.#transitionCancel('user-cancelled');
        return 'cancelled';
      }
      if (this.#vault.closed) {
        this.#transitionCancel('case-closed');
        return 'cancelled';
      }

      let snapshot: { generation: number; pages: StagedPage[] };
      try {
        snapshot = await this.#vault.stagedPages(this.#stagingId);
      } catch (e) {
        if (isClosed(e)) {
          this.#transitionCancel('case-closed');
          return 'cancelled';
        }
        throw e;
      }

      if (snapshot.generation === 0) {
        this.#transitionCancel('case-deleted');
        return 'cancelled';
      }

      const waiting = snapshot.pages.find((p) => p.state === 'waiting');
      const total = snapshot.pages.length;
      const done = snapshot.pages.filter((p) => p.state !== 'waiting').length;
      if (!waiting) {
        const finished = next(this.#state, 'done');
        if (!('error' in finished)) this.#state = finished;
        return 'read';
      }

      const token: CaptureToken = {
        stagingId: this.#stagingId,
        generation: snapshot.generation,
        pageId: waiting.pageId,
        reading: waiting.reading,
      };
      const staleKey = `${token.pageId}/${token.reading}`;
      let pageState: State = { at: 'read', resume: null, retried: false };

      // A page that does not know its file cannot be drawn. It is a problem of that page, and the reader is never asked.
      if (waiting.fileId === null) {
        const saved = await this.#save(token, 'problem', null);
        if (saved === 'closed') {
          this.#transitionCancel('case-closed');
          return 'cancelled';
        }
        if (saved === 'saved') {
          this.pageStates.set(waiting.pageId, 'invalid-proposal');
          onPage(done + 1, total);
        }
        continue;
      }

      while (true) {
        if (this.cancelled) {
          this.#transitionCancel('user-cancelled');
          return 'cancelled';
        }
        if (this.#vault.closed) {
          this.#transitionCancel('case-closed');
          return 'cancelled';
        }

        const res = this.#tools.resources();
        if (res.saver || res.heat === 'warm') this.#tools.optional?.pause();
        const go = mayGoOn(res);
        if (!go.ok) return this.#pause(go.why);

        let raw: unknown;
        let failed = false;
        try {
          raw = await this.#tools.recognise(waiting.fileId, waiting.filePage, token, waiting.transform);
        } catch {
          failed = true;
        }

        if (this.cancelled) {
          this.#transitionCancel('user-cancelled');
          return 'cancelled';
        }
        if (this.#vault.closed) {
          this.#transitionCancel('case-closed');
          return 'cancelled';
        }

        const accept = this.#checkAccept();
        if (!accept.accepted) {
          this.#transitionCancel(accept.reason === 'case-deleted' ? 'case-deleted' : 'permission-withdrawn');
          return 'cancelled';
        }

        if (failed || !validRawPage(raw, token)) {
          const moved = next(pageState, 'bad-output');
          if (!('error' in moved) && moved.at === 'read' && moved.retried) {
            pageState = moved;
            continue;
          }
          const saved = await this.#save(token, 'problem', null);
          if (saved === 'closed') {
            this.#transitionCancel('case-closed');
            return 'cancelled';
          }
          if (saved === 'stale') {
            const count = (staleCounts.get(staleKey) ?? 0) + 1;
            staleCounts.set(staleKey, count);
            if (count > LIMITS.maxStaleRetries) return this.#pause('busy');
            break;
          }
          this.pageStates.set(waiting.pageId, 'invalid-proposal');
          onPage(done + 1, total);
          break;
        }

        const saved = await this.#save(token, 'read', raw);
        if (saved === 'closed') {
          this.#transitionCancel('case-closed');
          return 'cancelled';
        }
        if (saved === 'stale') {
          const count = (staleCounts.get(staleKey) ?? 0) + 1;
          staleCounts.set(staleKey, count);
          if (count > LIMITS.maxStaleRetries) return this.#pause('busy');
          break;
        }
        this.pageStates.set(waiting.pageId, 'read');
        onPage(done + 1, total);
        break;
      }
    }
  }
}

// Part 3: ShareQueue (quarantine before a goal exists)

export type ShareKind = 'pdf' | 'image' | 'text';
export type Refused =
  | 'too-large'
  | 'too-many-pages'
  | 'type'
  | 'damaged'
  | 'password'
  | 'needs-android-11'
  | 'low-space'
  | 'unreadable'
  | 'queue-full'
  | 'not-text';

export type Took = { ok: true; files: StoredFile[] } | { ok: false; why: Refused | 'cancelled' };
export type TakeResult = Took | { ok: true; text: string };
export type ShareRefusal = 'stale' | 'locked';
export type ShareTakeResult = TakeResult | { ok: false; why: ShareRefusal };
export type ShareDropResult = { ok: true } | { ok: false; why: ShareRefusal };

export interface ShareItem {
  id: string;
  kind: ShareKind;
  bytes: number;
}

export type Offer =
  | { state: 'empty' }
  | { state: 'waiting' }
  | { state: 'offered'; id: string; kind: ShareKind; bytes: number; generation: number }
  | { state: 'lost' };

export interface ShareNative {
  take(id: string): Promise<TakeResult>;
  drop(id: string): Promise<void>;
  /** True if the native side found unreadable quarantine copies left by an interrupted process. */
  interrupted?(): boolean;
}

/**
 * Pure state machine over an injected native side for shares waiting BEFORE a goal exists.
 * Holds at most 5 items and 50 MB together, FIFO. While locked, `offer()` reveals only that something waits.
 * After a restart, nothing survives in memory and `lost` is reported once if the native side reports an interruption.
 */
export class ShareQueue {
  readonly #native: ShareNative;
  #locked: boolean;
  #generation: number;
  #items: ShareItem[] = [];
  #offered: { id: string; generation: number } | null = null;
  #inFlight = new Map<string, { cancelled: boolean }>();
  #lostPending: boolean;
  #epoch = 0;

  constructor(native: ShareNative, initial: { locked: boolean; generation: number } = { locked: true, generation: 0 }) {
    this.#native = native;
    this.#locked = initial.locked;
    this.#generation = initial.generation;
    this.#lostPending = native.interrupted?.() === true;
  }

  get size(): number {
    return this.#items.length;
  }

  get totalBytes(): number {
    return this.#items.reduce((sum, item) => sum + item.bytes, 0);
  }

  get locked(): boolean {
    return this.#locked;
  }

  get generation(): number {
    return this.#generation;
  }

  lock(generation = this.#generation + 1): void {
    this.#locked = true;
    this.#generation = generation;
    this.#offered = null;
  }

  unlock(generation: number): void {
    this.#locked = false;
    this.#generation = generation;
    this.#offered = null;
  }

  sync(locked: boolean, generation: number): void {
    if (locked !== this.#locked || generation !== this.#generation) {
      this.#locked = locked;
      this.#generation = generation;
      this.#offered = null;
    }
  }

  restart(): void {
    this.#epoch++;
    this.#items = [];
    this.#offered = null;
    this.#lostPending = this.#native.interrupted?.() === true;
  }

  add(item: ShareItem): { ok: true } | { ok: false; why: 'queue-full' | 'unreadable' } {
    if (!item.id || !Number.isFinite(item.bytes) || item.bytes < 0) return { ok: false, why: 'unreadable' };
    if (this.#items.some((existing) => existing.id === item.id)) return { ok: false, why: 'unreadable' };
    if (this.#items.length >= LIMITS.shareCount || this.totalBytes + item.bytes > LIMITS.shareBytes) {
      return { ok: false, why: 'queue-full' };
    }
    this.#items.push({ id: item.id, kind: item.kind, bytes: item.bytes });
    return { ok: true };
  }

  offer(): Offer {
    if (this.#lostPending) {
      this.#lostPending = false;
      return { state: 'lost' };
    }
    if (this.#items.length === 0) return { state: 'empty' };
    if (this.#locked) return { state: 'waiting' };
    if (this.#offered !== null) return { state: 'empty' };
    const first = this.#items[0]!;
    this.#offered = { id: first.id, generation: this.#generation };
    return {
      state: 'offered',
      id: first.id,
      kind: first.kind,
      bytes: first.bytes,
      generation: this.#generation,
    };
  }

  async take(id: string, generation: number): Promise<ShareTakeResult> {
    if (this.#locked) {
      this.#removeItem(id);
      await this.#native.drop(id);
      return { ok: false, why: 'locked' };
    }
    if (
      generation !== this.#generation ||
      this.#offered === null ||
      this.#offered.id !== id ||
      this.#offered.generation !== generation ||
      this.#inFlight.has(id)
    ) {
      if (!this.#inFlight.has(id)) {
        this.#removeItem(id);
        await this.#native.drop(id);
      }
      return { ok: false, why: 'stale' };
    }
    const startEpoch = this.#epoch;
    const startGen = this.#generation;
    const active = { cancelled: false };
    this.#offered = null;
    this.#removeItem(id);
    this.#inFlight.set(id, active);
    try {
      const result = await this.#native.take(id);
      if (active.cancelled || this.#epoch !== startEpoch || this.#locked || this.#generation !== startGen) {
        await this.#native.drop(id);
        return { ok: false, why: this.#locked ? 'locked' : 'stale' };
      }
      return result;
    } catch {
      const invalidated = active.cancelled || this.#epoch !== startEpoch || this.#locked || this.#generation !== startGen;
      if (invalidated) {
        await this.#native.drop(id).catch(() => undefined);
        return { ok: false, why: this.#locked ? 'locked' : 'stale' };
      }
      return { ok: false, why: 'unreadable' };
    } finally {
      this.#inFlight.delete(id);
    }
  }

  async drop(id: string, generation: number): Promise<ShareDropResult> {
    const active = this.#inFlight.get(id);
    if (active) {
      active.cancelled = true;
      return { ok: false, why: this.#locked ? 'locked' : 'stale' };
    }
    if (this.#locked) {
      this.#removeItem(id);
      await this.#native.drop(id);
      return { ok: false, why: 'locked' };
    }
    if (
      generation !== this.#generation ||
      this.#offered === null ||
      this.#offered.id !== id ||
      this.#offered.generation !== generation
    ) {
      this.#removeItem(id);
      await this.#native.drop(id);
      return { ok: false, why: 'stale' };
    }
    this.#offered = null;
    this.#removeItem(id);
    await this.#native.drop(id);
    return { ok: true };
  }

  #removeItem(id: string): void {
    const idx = this.#items.findIndex((item) => item.id === id);
    if (idx !== -1) this.#items.splice(idx, 1);
  }
}

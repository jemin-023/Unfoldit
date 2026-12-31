/** Everything that is saved for the user. Each change is one transaction and one new revision; nothing is edited in place. */
import { type CivilDate, type Handoff, type PlanStep, type Reply, expiryOf, matchReceipt, unresolved, type Approval, type Field, type PageBox, type PageTransform, type RawPage, type Asked, type Attempt, type Ended, type FeedEvent, type FeedRelease, type Link, type LinkChoice, type OfficeContent, type Receipt, type ReceiptAnswer, type Use } from '@unfoldit/core';
import { StoreError, type Connection, type Db, type Param } from './db.ts';
import { addAlert, openAlerts, type AlertGroup } from './alerts.ts';
import { dumpCase, giveBack, missingTexts, putCase, type CaseDump, type Digest, type Level, type PutOptions } from './backup.ts';
import { insertHandoff, patchStep, readHandoffs, readPlan, readReplies, waitingHandoffs, writePlan, type SavedPlan, type StepPatch } from './plan.ts';
import type { Gap } from './public.ts';
import * as files from './files.ts';
import type { CaptureToken, Keep, PageChange, StagedPage, StoredFile } from './files.ts';
import { literalQuery, spelled } from './search.ts';

export type CaseKind = 'du' | 'ons' | 'text' | 'compare';
/** What two compared texts are to each other. */
export type Pair = 'promise' | 'invoice' | 'checklist';
export type CaseForm = 'text' | 'document';
export type Goal = 'explain' | 'check';
export interface SavedFact { name: string; state: 'known' | 'absent' | 'unread' | 'unavailable' | 'disputed' | 'inapplicable'; type: 'number' | 'date' | 'boolean' | 'text' | null; value: string | null; standing: 'actual' | 'hypothetical'; source: string }
/**
 * `lineId`, `source`, `state` and `detail` are for the lines of a page. An uncertain line holds no text, as an unread one does not,
 * so that nothing older can take a doubtful reading for a certain one. Its readings are in `detail`.
 */
export interface SavedLine { line: number; text: string | null; box: string | null; lineId?: string; source?: 'page' | 'user'; state?: 'read' | 'uncertain' | 'unread'; detail?: unknown }
/** What was found on a page. The fields are those of a `ReadClaim`, so one can be passed as it is. */
export interface SavedClaim {
  id: string; occurrence: number; kind: string; raw: string;
  value: Field<unknown>; label: Field<unknown>; group: Field<unknown>; period: Field<unknown>;
  lines: readonly string[]; block: unknown; box: PageBox | null; doubts: readonly unknown[]; source: string;
}
/**
 * `pageId` and what follows it are for a page of a paper. One page has one `pageId` and a new `id` for each version, and position belongs to the version.
 * A version that only moved has no lines of its own: `contentOf` names the version whose lines and claims it shows.
 */
export interface SavedDocument {
  id: string; kind: 'notice' | 'text'; sourceId: string | null; sourceDigest: string | null; title: string; lines: SavedLine[];
  pageId?: string; position?: number; reading?: number; transform?: PageTransform | null; fileId?: string | null; filePage?: number; detail?: unknown; contentOf?: string; claims?: SavedClaim[];
  /** Of a text read from an Office file: what was not read. Its `fileId` names that file, not a picture. */
  unread?: string[];
}
export interface FileInfo { id: string; name: string; format: 'docx' | 'xlsx' | 'pptx' }
export interface OfficeFile extends FileInfo { bytes: Uint8Array; sha256: string }
/** A source the user added, with every version of it. It is the user's word that it is the source, nobody else's. */
export interface SuppliedSource { id: string; title: string; removed: boolean; versions: { number: number; text: string; addedOn: string; fileId: string | null }[] }
export type SuppliedChange = { id: string; title: string; text: string; addedOn: string; fileId?: string } | { id: string; remove: true }
export interface SavedEvaluation { checkedOn: string; rulesVersion: string; sourceVersions: Record<string, string>; status: string; attention: boolean; result: unknown }
/** What changed, as a code and values. It is put into words only on the screen. */
export interface ChangeNote { kind: 'created' | 'fact' | 'pages' | 'link' | 'update' | 'source-news' | 'accept' | 'decline' | 'undo' | 'edit' | 'source-added' | 'source-newer' | 'source-removed' | 'compared'; [value: string]: string | number | null }

export interface NewCase { id: string; kind: CaseKind; goal: Goal; title: string; documents: SavedDocument[]; facts: SavedFact[]; evaluation: SavedEvaluation; uses?: SavedUse[]; links?: Link[]; stagingId?: string;
  /** The demo set it belongs to. Only such a case ever takes in made-up updates. */
  scenarioId?: string;
  /** Updates that were already here when the case was made. */
  events?: EventRecord[]; reviews?: PassageReview[];
  /** `document`: a paper of pages. Left out: text. */
  form?: CaseForm;
  /** Which of the draft's files go with the case. Left out: none, only the words. */
  keep?: Keep;
  files?: OfficeFile[]; pair?: Pair }
export interface Change {
  note: ChangeNote; evaluation: SavedEvaluation;
  /** All facts of the new revision. Left out: the same as before. */
  facts?: SavedFact[];
  /** All documents of the new revision. Left out: the same as before. */
  documents?: SavedDocument[];
  asked?: Asked;
  links?: Link[]; reviews?: PassageReview[];
  /** Every figure of the text as it is read now. One that is not saved yet is added. */
  uses?: SavedUse[];
  /** Pages that are no longer part of the paper. */
  removed?: readonly string[];
  files?: OfficeFile[]; supplied?: SuppliedChange;
  /** Of an update: it leaves something for the user to look at. Only then is there an alert. */
  asks?: boolean;
}
export interface Relinked { links: Link[]; evaluation: SavedEvaluation; uses?: SavedUse[]; reviews?: PassageReview[] }
export interface SavedUse {
  id: string; documentId: string; start: number; end: number; operation: string; words: string; statement: string;
  /** The same figure in every version of the text. Left out for a new one. */
  passageId?: string;
  /** How the passage read before the user changed it by hand. */
  before?: string;
}
/** One update, as a case took it in. The public text is kept with it, so the case can be worked out again on its own. */
export interface EventRecord { key: string; bundle: string; seq: number; digest: string; event: FeedEvent; release: FeedRelease; releaseText: string }
export interface AppliedEvent extends EventRecord { outcome: 'reviewed' | 'irrelevant'; revision: number }
export type ReviewState = 'open' | 'accepted' | 'declined' | 'none';
/** This passage was checked with this evidence, and this is where it stands. */
export interface PassageReview { passageId: string; eventId: string; evidence: string; state: ReviewState }
export interface EditRow { seq: number; useId: string | null; passageId: string; evidenceVersionId: string; claimId: string; fromVersion: string; part: 'figure' | 'side'; oldText: string; newText: string; revision: number; undone: boolean }
export type NewEdit = Omit<EditRow, 'seq' | 'revision' | 'undone' | 'useId'> & { useId: string };
/** A new version of the text with everything that belongs to it. */
export interface TextChange { note: ChangeNote; document: SavedDocument; uses: SavedUse[]; links: Link[]; reviews: PassageReview[]; evaluation: SavedEvaluation; edit?: NewEdit; undo?: number }
export interface CaseRow { id: string; kind: CaseKind; goal: Goal; title: string; revision: number; attention: boolean; pinned: boolean; createdAt: string; updatedAt: string; status: string; scenarioId: string | null; basis: 'feed' | 'corrected';
  /** A paper of photographed or shared pages. Always private. Everything else is text. */
  form: CaseForm; pair: Pair | null }
export interface RevisionRow { revision: number; note: ChangeNote; createdAt: string; evaluation: SavedEvaluation }
export interface OpenCase extends CaseRow { documents: SavedDocument[]; facts: SavedFact[]; asked: Asked[]; evaluation: SavedEvaluation; uses: SavedUse[]; links: Link[]; choices: Map<string, LinkChoice[]>; events: AppliedEvent[]; edits: EditRow[]; declined: { useId: string; evidenceVersionId: string }[]; reviews: PassageReview[]; files: FileInfo[]; supplied: SuppliedSource[];
  /** How many of its texts were not in the backup it came from. Until they are given again, it can be read but not worked out anew. */
  missing: number;
  /** It came from a backup of this time, and the user has not said yet whether anything was sent after it. */
  restored: { cutoff: string } | null }
export type Filter = 'all' | 'attention' | 'examples' | 'mine';
export type Saved = { ok: true; revision: number } | { ok: false; reason: 'conflict' | 'gone' | 'text-missing' };
export interface UpdateLogRow { caseId: string; at: string; outcome: AppliedEvent['outcome']; event: FeedEvent; release: FeedRelease; title: string; kind: CaseKind; scenarioId: string | null; attention: number }
/** What a watch tells about: corrections of the edition itself, and newer editions. */
export interface WatchKinds { corrections: boolean; releases: boolean }
export interface WatchRow extends WatchKinds { source: string; coverage: 'exact' | 'approximate'; chosenAt: string; stoppedAt: string | null; pausedAt: string | null }
export interface Scenario { id: string; bundle: string; position: number }
/** The question to the office as it stands, and everything that happened to it. What the user says and what the office says stay apart. */
export interface OfficeState {
  draft: (OfficeContent & { generation: number; consent: number }) | null;
  /** The last approval, with the reason why it ended, if it did. */
  approval: (Approval & { ended: Ended | null }) | null;
  attempts: Attempt[]; receipts: Receipt[];
}
export interface Staged<T> { id: string; payload: T; createdAt: number }

/** The place in the document is the identity. The same words anywhere else are another use. */
export const useId = (documentId: string, u: Pick<Use, 'start' | 'end' | 'operation'>): string => `${documentId}:${u.start}-${u.end}:${u.operation}`;
export const DRAFT_HOURS = 24;
/** The content of a case when this phone and the backup last agreed. A restored case is never quite the same as in the backup: its approval has ended. */
export interface Agreed { here: string; there: string }

const CASE = `SELECT c.id, c.kind, c.goal, c.title, c.revision, c.attention, c.pinned, c.created_at AS createdAt, c.updated_at AS updatedAt, c.scenario_id AS scenarioId, c.basis, c.form, c.pair, e.status
  FROM case_ c JOIN evaluation e ON e.case_id = c.id AND e.revision = c.revision`;
type RawCase = Omit<CaseRow, 'attention' | 'pinned'> & { attention: number; pinned: number };
const caseRow = (r: RawCase): CaseRow => ({ ...r, kind: r.pair ? 'compare' : r.kind, attention: r.attention === 1, pinned: r.pinned === 1 });
interface RawEvaluation { checkedOn: string; rulesVersion: string; sourceVersions: string; status: string; result: string }
const evaluationRow = (r: RawEvaluation, attention: boolean): SavedEvaluation => ({ checkedOn: r.checkedOn, rulesVersion: r.rulesVersion, sourceVersions: JSON.parse(r.sourceVersions) as Record<string, string>, status: r.status, attention, result: JSON.parse(r.result) });

/** Runs before anything of the user's is read. A library without the cipher would quietly write plain text. */
export async function prepareVault(db: Db, cipherNeeded: boolean): Promise<string | null> {
  const version = (await db.all<{ cipher_version: string }>('PRAGMA cipher_version'))[0]?.cipher_version ?? null;
  if (cipherNeeded && !version) throw new StoreError('no-cipher');
  // Reading the first page is what proves the key.
  await db.all('SELECT count(*) AS n FROM sqlite_master');
  await db.exec('PRAGMA foreign_keys = ON; PRAGMA temp_store = MEMORY; PRAGMA secure_delete = ON; PRAGMA synchronous = FULL; PRAGMA trusted_schema = OFF');
  await db.all('PRAGMA journal_mode = DELETE');
  const on = async (name: string) => Number(Object.values((await db.all(`PRAGMA ${name}`))[0] ?? {})[0]);
  if ((await on('foreign_keys')) !== 1 || (await on('secure_delete')) !== 1 || (await on('temp_store')) !== 2) throw new Error('database settings were refused');
  return version;
}

export class Vault {
  readonly #db: Connection;
  readonly #now: () => Date;
  constructor(db: Connection, now: () => Date) { this.#db = db; this.#now = now; }
  get closed() { return this.#db.closed; }
  close() { return this.#db.close(); }
  #stamp() { return this.#now().toISOString(); }

  // Watching: a choice of the user for one saved paper. It is written here and nowhere else.

  /** Corrections are on and new editions off, unless something else is said. */
  async watch(caseId: string, source: string, coverage: WatchRow['coverage'], kinds: WatchKinds = { corrections: true, releases: false }): Promise<void> {
    await this.#db.run('INSERT INTO watch (case_id, source_id, coverage, chosen_at, corrections, releases) VALUES (?,?,?,?,?,?) ON CONFLICT (case_id, source_id) DO UPDATE SET coverage = excluded.coverage, chosen_at = excluded.chosen_at, stopped_at = NULL, paused_at = NULL, corrections = excluded.corrections, releases = excluded.releases', caseId, source, coverage, this.#stamp(), kinds.corrections ? 1 : 0, kinds.releases ? 1 : 0);
  }
  /** Also for a source the user says is not theirs. */
  async stopWatch(caseId: string, source: string): Promise<void> {
    await this.#db.run("INSERT INTO watch (case_id, source_id, coverage, chosen_at, stopped_at) VALUES (?,?,'approximate',?,?) ON CONFLICT (case_id, source_id) DO UPDATE SET stopped_at = excluded.stopped_at", caseId, source, this.#stamp(), this.#stamp());
  }
  /** What an active watch tells about. At least one kind; to hear nothing at all there is `stopWatch`. */
  async chooseWatch(caseId: string, source: string, kinds: WatchKinds): Promise<void> {
    if (!kinds.corrections && !kinds.releases) throw new Error('a watch needs one kind');
    await this.#db.run('UPDATE watch SET corrections = ?, releases = ? WHERE case_id = ? AND source_id = ? AND stopped_at IS NULL', kinds.corrections ? 1 : 0, kinds.releases ? 1 : 0, caseId, source);
  }
  async pauseWatch(caseId: string, source: string): Promise<void> {
    await this.#db.run('UPDATE watch SET paused_at = ? WHERE case_id = ? AND source_id = ? AND stopped_at IS NULL AND paused_at IS NULL', this.#stamp(), caseId, source);
  }
  /** `waiting`: the updates that came during the pause. With `from-now` they are noted as skipped and never taken in. */
  async resumeWatch(caseId: string, source: string, how: 'catch-up' | 'from-now', waiting: readonly string[]): Promise<void> {
    await this.#db.transaction(async (tx) => {
      if (!(await tx.run('UPDATE watch SET paused_at = NULL WHERE case_id = ? AND source_id = ? AND stopped_at IS NULL AND paused_at IS NOT NULL', caseId, source)) || how === 'catch-up') return;
      for (const key of waiting) await tx.run('INSERT OR IGNORE INTO skipped_event (case_id, event_id, at) VALUES (?,?,?)', caseId, key, this.#stamp());
    });
  }
  async pausedWatches(): Promise<{ caseId: string; source: string }[]> { return this.#db.all<{ caseId: string; source: string }>('SELECT case_id AS caseId, source_id AS source FROM watch WHERE paused_at IS NOT NULL AND stopped_at IS NULL'); }
  async skipped(caseId: string): Promise<string[]> { return (await this.#db.all<{ key: string }>('SELECT event_id AS key FROM skipped_event WHERE case_id = ? ORDER BY at, event_id', caseId)).map((r) => r.key); }
  async watches(caseId: string): Promise<WatchRow[]> {
    const rows = await this.#db.all<Omit<WatchRow, 'corrections' | 'releases'> & { corrections: number; releases: number }>('SELECT source_id AS source, coverage, chosen_at AS chosenAt, stopped_at AS stoppedAt, corrections, releases, paused_at AS pausedAt FROM watch WHERE case_id = ? ORDER BY chosen_at, source_id', caseId);
    return rows.map((r) => ({ ...r, corrections: r.corrections === 1, releases: r.releases === 1 }));
  }

  /** Active watches that were chosen before some updates were missed, and that the user has not read about yet. */
  async missed(bundle: string, gaps: readonly Pick<Gap, 'from' | 'to' | 'notedAt'>[]): Promise<{ caseId: string; source: string; from: number; to: number }[]> {
    if (!gaps.length) return [];
    const rows = await this.#db.all<{ caseId: string; source: string; chosenAt: string; read: number | null }>('SELECT w.case_id AS caseId, w.source_id AS source, w.chosen_at AS chosenAt, g.to_seq AS read FROM watch w LEFT JOIN gap_read g ON g.case_id = w.case_id AND g.source_id = w.source_id AND g.bundle = ? WHERE w.stopped_at IS NULL ORDER BY w.chosen_at, w.case_id', bundle);
    return rows.flatMap((r) => { const own = gaps.filter((g) => g.to > (r.read ?? 0) && r.chosenAt < g.notedAt); return own.length ? [{ caseId: r.caseId, source: r.source, from: own[0]!.from, to: own.at(-1)!.to }] : []; });
  }
  async readMissed(caseId: string, source: string, bundle: string, to: number): Promise<void> { await this.#db.run('INSERT INTO gap_read (case_id, source_id, bundle, to_seq, at) VALUES (?,?,?,?,?) ON CONFLICT (case_id, source_id, bundle) DO UPDATE SET to_seq = max(to_seq, excluded.to_seq), at = excluded.at', caseId, source, bundle, to, this.#stamp()); }

  // Alerts, and how far all cases were looked at

  alerts(): Promise<AlertGroup[]> { return openAlerts(this.#db); }
  async seen(caseId: string): Promise<void> { await this.#db.run('UPDATE alert SET seen_at = ? WHERE case_id = ? AND seen_at IS NULL', this.#stamp(), caseId); }
  async evaluated(bundle: string): Promise<{ seq: number; at: string } | null> { return (await this.#db.all<{ seq: number; at: string }>('SELECT seq, at FROM evaluated WHERE bundle = ?', bundle))[0] ?? null; }
  /** Only after every case was looked at. */
  async markEvaluated(bundle: string, seq: number): Promise<void> { await this.#db.run('INSERT INTO evaluated (bundle, seq, at) VALUES (?,?,?) ON CONFLICT (bundle) DO UPDATE SET seq = excluded.seq, at = excluded.at', bundle, seq, this.#stamp()); }

  // Cases

  async createCase(c: NewCase): Promise<Saved> { return this.#db.transaction((tx) => this.#create(tx, c)); }
  /** A demo set: its own position in the made-up updates, and its cases, all together. */
  async createDemo(scenario: Scenario, cases: readonly NewCase[]): Promise<void> {
    await this.#db.transaction(async (tx) => {
      await tx.run('INSERT INTO scenario (id, bundle, position, created_at) VALUES (?,?,?,?)', scenario.id, scenario.bundle, scenario.position, this.#stamp());
      for (const c of cases) await this.#create(tx, { ...c, scenarioId: scenario.id });
    });
  }
  async scenarios(): Promise<Scenario[]> { return this.#db.all<Scenario & Record<string, never>>('SELECT id, bundle, position FROM scenario ORDER BY created_at, id'); }
  /** The next made-up update may now reach the cases of this demo. Never goes back. */
  async advance(id: string, from: number): Promise<boolean> { return (await this.#db.run('UPDATE scenario SET position = position + 1 WHERE id = ? AND position = ?', id, from)) === 1; }

  async #create(tx: Db, c: NewCase): Promise<Saved> {
    const at = this.#stamp();
    // An update is used up only by a linker, and a paper has none yet. Whoever calls this, the updates stay waiting.
    if (c.form === 'document' && c.events?.length) throw new Error('a paper takes in no update yet');
    // The draft becomes the case. If it was cancelled in the meantime, there is nothing to save. It is deleted last: its files would go with it.
    if (c.stagingId && !(await tx.all('SELECT 1 AS n FROM staging WHERE id = ?', c.stagingId)).length) return { ok: false, reason: 'gone' };
    await tx.run('INSERT INTO case_ (id, kind, goal, title, revision, attention, created_at, updated_at, scenario_id, form, pair) VALUES (?,?,?,?,1,?,?,?,?,?,?)', c.id, c.kind === 'compare' ? 'text' : c.kind, c.goal, c.title, c.evaluation.attention ? 1 : 0, at, at, c.scenarioId ?? null, c.form ?? 'text', c.pair ?? null);
    await this.#revision(tx, c.id, 1, { kind: 'created' }, at, c.evaluation);
    await this.#files(tx, c.id, c.files ?? []);
    await this.#documents(tx, c.id, 1, c.documents, c.stagingId);
    await this.#facts(tx, c.id, 1, c.facts);
    await this.#uses(tx, c.id, c.uses ?? []);
    await this.#links(tx, c.links ?? []);
    for (const e of c.events ?? []) await this.#event(tx, c.id, e, 'reviewed', 1);
    await this.#reviews(tx, 1, c.reviews ?? []);
    await this.#index(tx, c.id);
    if (c.stagingId) {
      await files.adoptFiles(tx, c.stagingId, c.id, c.keep ?? 'words'); await tx.run('DELETE FROM staging WHERE id = ?', c.stagingId);
      // Only the page pictures were kept: each page is page 1 of its own picture, and not page n of an original that is gone.
      if (c.keep === 'pages') await tx.run("UPDATE document SET file_id = f.id, file_page = 1 FROM stored_file f WHERE document.case_id = ? AND document.page_id IS NOT NULL AND f.case_id = document.case_id AND f.kind = 'page' AND f.page_id = document.page_id AND f.state = 'ready'", c.id);
    }
    return { ok: true, revision: 1 };
  }

  /** Refused when the case moved on since `expected` was read, so nothing is overwritten unseen. */
  async saveRevision(caseId: string, expected: number, change: Change): Promise<Saved> {
    return this.#next(caseId, expected, change.note, (tx, revision) => this.#body(tx, caseId, expected, revision, change));
  }

  /**
   * A new version of a paper. Only the pages in `changed` get new rows, and only they are closed; every other page stays as it is.
   * A page that keeps its place keeps its position, and one that moved says so in `position`.
   */
  async savePages(caseId: string, expected: number, changed: readonly SavedDocument[], change: Change): Promise<Saved> {
    return this.#next(caseId, expected, change.note, async (tx, revision) => {
      if (changed.some((d) => d.pageId === undefined)) throw new Error('a page needs its page ID');
      const was = new Map((await tx.all<{ pageId: string; position: number; fileId: string | null; filePage: number }>('SELECT page_id AS pageId, position, file_id AS fileId, file_page AS filePage FROM document WHERE case_id = ? AND page_id IS NOT NULL AND until IS NULL', caseId)).map((r) => [r.pageId, r]));
      let next = Math.max(-1, ...[...was.values()].map((r) => r.position)) + 1;
      for (const pageId of [...(change.removed ?? []), ...changed.map((d) => d.pageId!)]) await tx.run('UPDATE document SET until = ? WHERE case_id = ? AND page_id = ? AND until IS NULL', revision, caseId, pageId);
      await this.#documents(tx, caseId, revision, changed.map((d) => { const w = was.get(d.pageId!); return { ...d, position: d.position ?? w?.position ?? next++, fileId: d.fileId === undefined ? (w?.fileId ?? null) : d.fileId, filePage: d.filePage ?? (d.fileId === undefined ? w?.filePage : undefined) ?? 1 }; }));
      if ((await tx.all('SELECT 1 AS n FROM document WHERE case_id = ? AND page_id IS NOT NULL AND until IS NULL GROUP BY position HAVING count(*) > 1', caseId)).length) throw new Error('two pages have the same position');
      const { documents: _, ...rest } = change;
      return this.#body(tx, caseId, expected, revision, rest);
    });
  }

  /**
   * Adds one decision about one use. `relink` works out every link again from all current decisions, inside the same transaction,
   * so what is saved always belongs to what was decided.
   */
  async decideLink(caseId: string, expected: number, use: string, choice: LinkChoice, relink: (choices: Map<string, LinkChoice[]>) => Relinked): Promise<Saved> {
    const words = (await this.#db.all<{ words: string }>('SELECT u.words FROM statement_use u JOIN document d ON d.id = u.document_id WHERE u.id = ? AND d.case_id = ?', use, caseId))[0]?.words;
    if (words === undefined) return { ok: false, reason: 'gone' };
    return this.#next(caseId, expected, { kind: 'link', choice: choice.choice, words }, async (tx, revision) => {
      const [claim, version] = choice.choice === 'reset' ? [null, null] : [choice.claimId, choice.evidenceVersionId];
      await tx.run('INSERT INTO link_decision (use_id, revision, choice, claim_id, evidence_version_id, created_at) VALUES (?,?,?,?,?,?)', use, revision, choice.choice, claim, version, this.#stamp());
      const next = relink(await this.#choices(tx, caseId));
      // A newer reader may have found a figure that was not there when the case was saved.
      await this.#uses(tx, caseId, await this.#missing(tx, caseId, next.uses ?? []));
      await this.#links(tx, next.links); await this.#reviews(tx, revision, next.reviews ?? []);
      return next.evaluation;
    });
  }

  // Updates and edits

  /** Takes in one update, once. With a change it makes a new version; without one it is only noted that nothing here depends on it. */
  async applyEvent(caseId: string, expected: number, e: EventRecord, change: Change | null, alert = false): Promise<Saved & { already?: true }> {
    const seen = async (tx: Db) => (await tx.all('SELECT 1 AS n FROM applied_event WHERE event_id = ? AND case_id = ?', e.key, caseId)).length > 0;
    if (!change) return this.#db.transaction(async (tx) => {
      const now = (await tx.all<{ revision: number }>('SELECT revision FROM case_ WHERE id = ?', caseId))[0]?.revision;
      if (now === undefined) return { ok: false, reason: 'gone' };
      if (await seen(tx)) return { ok: true, revision: now, already: true };
      if (now !== expected) return { ok: false, reason: 'conflict' };
      await this.#event(tx, caseId, e, 'irrelevant', now);
      return { ok: true, revision: now };
    });
    return this.#next(caseId, expected, change.note, async (tx, revision) => {
      if (await seen(tx)) throw new Error('taken in already'); // the version check comes first, so this cannot happen without a fault
      if (change.uses) await this.#uses(tx, caseId, await this.#missing(tx, caseId, change.uses));
      await this.#event(tx, caseId, e, 'reviewed', revision);
      if (alert) await addAlert(tx, caseId, e.key, revision, this.#stamp());
      return this.#body(tx, caseId, expected, revision, change);
    });
  }
  /** Every update every case has taken in, newest first. */
  async updateLog(): Promise<UpdateLogRow[]> {
    const rows = await this.#db.all<Omit<UpdateLogRow, 'event' | 'release'> & { event: string; release: string }>(`SELECT a.case_id AS caseId, a.applied_at AS at, a.outcome, a.event, a.release, c.title, c.kind, c.scenario_id AS scenarioId, c.attention FROM applied_event a JOIN case_ c ON c.id = a.case_id WHERE a.bundle IS NOT NULL ORDER BY a.applied_at DESC, a.seq DESC, c.updated_at DESC`);
    return rows.map((x) => ({ ...x, event: JSON.parse(x.event) as FeedEvent, release: JSON.parse(x.release) as FeedRelease }));
  }
  /** New text, places, links, decisions, result, search and History, all in one. */
  async saveText(caseId: string, expected: number, c: TextChange): Promise<Saved> {
    return this.#next(caseId, expected, c.note, async (tx, revision) => {
      await tx.run('UPDATE document SET until = ? WHERE case_id = ? AND until IS NULL', revision, caseId);
      await this.#documents(tx, caseId, revision, [c.document]);
      await tx.run('INSERT INTO fact SELECT case_id, ?, name, state, type, value, standing, source FROM fact WHERE case_id = ? AND revision = ?', revision, caseId, expected);
      await this.#uses(tx, caseId, c.uses); await this.#links(tx, c.links);
      if (c.edit) await this.#edit(tx, revision, c.edit, 'accept');
      if (c.undo !== undefined && !(await tx.run("UPDATE edit_decision SET undone_revision = ? WHERE seq = ? AND choice = 'accept' AND undone_revision IS NULL AND passage_id IN (SELECT id FROM passage WHERE case_id = ?)", revision, c.undo, caseId))) throw new Error('nothing to undo');
      await this.#reviews(tx, revision, c.reviews);
      return c.evaluation;
    });
  }
  /** The text stays as it is, and this proposal does not come back for this evidence. */
  async declineEdit(caseId: string, expected: number, edit: NewEdit, change: Pick<Change, 'note' | 'evaluation' | 'reviews' | 'links'>): Promise<Saved> {
    return this.#next(caseId, expected, change.note, async (tx, revision) => { await this.#edit(tx, revision, edit, 'decline'); return this.#body(tx, caseId, expected, revision, change); });
  }
  resetLink(caseId: string, expected: number, use: string, relink: Parameters<Vault['decideLink']>[4]) { return this.decideLink(caseId, expected, use, { choice: 'reset' }, relink); }

  // The question to the office

  async #office(tx: Db, id: string): Promise<OfficeState> {
    const d = (await tx.all<{ generation: number; consent: number; content: string }>('SELECT generation, consent, content FROM office_draft WHERE case_id = ?', id))[0];
    const a = (await tx.all<{ content: string; reason: Ended | null }>('SELECT a.content, e.reason FROM approval a LEFT JOIN approval_end e ON e.approval_id = a.id WHERE a.case_id = ? ORDER BY a.rowid DESC LIMIT 1', id))[0];
    return {
      draft: d ? { ...(JSON.parse(d.content) as OfficeContent), generation: d.generation, consent: d.consent } : null, approval: a ? { ...(JSON.parse(a.content) as Approval), ended: a.reason } : null,
      attempts: await tx.all<Attempt & Record<string, never>>('SELECT id, approval_id AS approvalId, case_id AS caseId, subject, reference, office, user_said AS userSaid, created_at AS createdAt FROM attempt WHERE case_id = ? ORDER BY rowid', id),
      // Receipts from before Phase 3 name no attempt. They stay in the vault and settle nothing here.
      receipts: (await tx.all<{ detail: string }>('SELECT detail FROM receipt WHERE case_id = ? AND attempt_id IS NOT NULL ORDER BY rowid', id)).map((r) => JSON.parse(r.detail) as Receipt),
    };
  }
  office(id: string): Promise<OfficeState> { return this.#db.transaction((tx) => this.#office(tx, id)); }
  async #end(tx: Db, id: string, reason: Ended) { await tx.run('INSERT INTO approval_end (approval_id, reason, ended_at) SELECT id, ?, ? FROM approval WHERE case_id = ? AND id NOT IN (SELECT approval_id FROM approval_end)', reason, this.#stamp(), id); }

  /** Every change of the draft ends an approval in the same save, so changing it back later does not bring the approval back. */
  async saveOffice(id: string, content: OfficeContent, reason: Ended, consentChanged = false): Promise<boolean> {
    return this.#db.transaction(async (tx) => {
      if (!(await tx.all('SELECT 1 AS n FROM case_ WHERE id = ?', id)).length) return false;
      await tx.run('INSERT INTO office_draft (case_id, generation, consent, content, updated_at) VALUES (?,1,1,?,?) ON CONFLICT (case_id) DO UPDATE SET generation = generation + 1, consent = consent + ?, content = excluded.content, updated_at = excluded.updated_at', id, JSON.stringify(content), this.#stamp(), consentChanged ? 1 : 0);
      await this.#end(tx, id, reason);
      return true;
    });
  }
  /** The approval names the exact draft and version that were on the screen. */
  async approve(approval: Omit<Approval, 'approvedAt' | 'expiresAt'>): Promise<'approved' | 'changed' | 'unresolved' | 'restored'> {
    return this.#db.transaction(async (tx) => {
      const now = await this.#office(tx, approval.caseId), revision = (await tx.all<{ revision: number }>('SELECT revision FROM case_ WHERE id = ?', approval.caseId))[0]?.revision;
      if ((await this.#restored(tx, approval.caseId))) return 'restored';
      if (now.attempts.some((a) => a.subject === approval.subject && unresolved(a))) return 'unresolved';
      if ((await readHandoffs(tx, approval.caseId)).some((h) => h.subject === approval.subject && h.userSaid === null)) return 'unresolved';
      if (!now.draft || revision !== approval.revision || now.draft.generation !== approval.generation || now.draft.consent !== approval.consent) return 'changed';
      await this.#end(tx, approval.caseId, 'replaced');
      const approvedAt = this.#stamp(), whole: Approval = { ...approval, approvedAt, expiresAt: expiryOf(approvedAt) };
      await tx.run('INSERT INTO approval (id, case_id, content, approved_at, expires_at) VALUES (?,?,?,?,?)', whole.id, whole.caseId, JSON.stringify(whole), whole.approvedAt, whole.expiresAt);
      return 'approved';
    });
  }
  async withdrawApproval(id: string): Promise<void> { await this.#db.transaction((tx) => this.#end(tx, id, 'withdrawn')); }
  /**
   * The last check, the use of the approval and the attempt, in one transaction. `check` gets the state from inside it.
   * Afterwards the attempt stands, whatever happens to the app.
   */
  async reserve(id: string, attempt: { id: string; reference: string }, check: (now: { office: OfficeState; revision: number; evidence: Record<string, string>; time: string }) => { valid: true } | { valid: false; ended: Ended }): Promise<{ ok: true; attempt: Attempt } | { ok: false; reason: Ended | 'none' }> {
    return this.#db.transaction(async (tx) => {
      const office = await this.#office(tx, id), a = office.approval, at = this.#stamp();
      if (!a) return { ok: false, reason: 'none' };
      if (a.ended) return { ok: false, reason: a.ended };
      const c = (await tx.all<{ revision: number; versions: string }>('SELECT c.revision, e.source_versions AS versions FROM case_ c JOIN evaluation e ON e.case_id = c.id AND e.revision = c.revision WHERE c.id = ?', id))[0]!;
      const r = check({ office, revision: c.revision, evidence: JSON.parse(c.versions) as Record<string, string>, time: at });
      if (!r.valid) { await this.#end(tx, id, r.ended); return { ok: false, reason: r.ended }; }
      const made: Attempt = { ...attempt, approvalId: a.id, caseId: id, subject: a.subject, office: 'unknown', userSaid: null, createdAt: at };
      await this.#end(tx, id, 'used');
      await tx.run('INSERT INTO attempt (id, approval_id, case_id, subject, reference, office, created_at) VALUES (?,?,?,?,?,?,?)', made.id, made.approvalId, id, made.subject, made.reference, made.office, at);
      return { ok: true, attempt: made };
    });
  }
  /**
   * Like `reserve`, for the user's own email or dialler app: the last check, the use of the approval and the record are one save.
   * The record is made before the app is opened, so a killed app never leaves a copy outside that nobody knows of.
   */
  async handOver(id: string, handoffId: string, check: (now: { office: OfficeState; handoffs: Handoff[]; revision: number; evidence: Record<string, string>; time: string }) => { valid: true } | { valid: false; ended: Ended }): Promise<{ ok: true; handoff: Handoff } | { ok: false; reason: Ended | 'none' }> {
    return this.#db.transaction(async (tx) => {
      const office = await this.#office(tx, id), a = office.approval, at = this.#stamp();
      if (!a) return { ok: false, reason: 'none' };
      if (a.ended) return { ok: false, reason: a.ended };
      if (a.channel !== 'email' && a.channel !== 'dialler') return { ok: false, reason: 'channel' };
      const c = (await tx.all<{ revision: number; versions: string }>('SELECT c.revision, e.source_versions AS versions FROM case_ c JOIN evaluation e ON e.case_id = c.id AND e.revision = c.revision WHERE c.id = ?', id))[0]!;
      const evidence = JSON.parse(c.versions) as Record<string, string>, r = check({ office, handoffs: await readHandoffs(tx, id), revision: c.revision, evidence, time: at });
      if (!r.valid) { await this.#end(tx, id, r.ended); return { ok: false, reason: r.ended }; }
      const made: Handoff = { id: handoffId, approvalId: a.id, caseId: id, subject: a.subject, action: a.action, channel: a.channel, reference: a.reference ?? '', evidence, createdAt: at, userSaid: null };
      await this.#end(tx, id, 'used');
      await insertHandoff(tx, made);
      return { ok: true, handoff: made };
    });
  }
  handoffs(id: string): Promise<Handoff[]> { return readHandoffs(this.#db, id); }
  waitingHandoffs(): Promise<Handoff[]> { return waitingHandoffs(this.#db); }
  async saySent(id: string, handoffId: string, said: 'sent' | 'not-sent'): Promise<boolean> {
    return (await this.#db.run('UPDATE handoff SET user_said = ?, said_at = ? WHERE id = ? AND case_id = ? AND user_said IS NULL', said, this.#stamp(), handoffId, id)) === 1;
  }
  /** No app could take it, so it never left. */
  async neverLeft(id: string, handoffId: string): Promise<void> { await this.#db.run('DELETE FROM handoff WHERE id = ? AND case_id = ? AND user_said IS NULL', handoffId, id); }
  async addReply(r: Reply): Promise<void> { await this.#db.run('INSERT INTO reply (id, case_id, handoff_id, text, label, added_at) VALUES (?,?,?,?,?,?)', r.id, r.caseId, r.about, r.text, r.label, r.addedAt); }
  replies(id: string): Promise<Reply[]> { return readReplies(this.#db, id); }

  /** What the user found out. It never becomes the word of the office. */
  async sayWhatHappened(id: string, attemptId: string, said: 'arrived' | 'not-arrived'): Promise<boolean> {
    return (await this.#db.run('UPDATE attempt SET user_said = ?, said_at = ? WHERE id = ? AND case_id = ? AND user_said IS NULL', said, this.#stamp(), attemptId, id)) === 1;
  }
  async takeReceipt(r: Receipt): Promise<ReceiptAnswer> {
    return this.#db.transaction(async (tx) => {
      const attempts: Attempt[] = [], known: Receipt[] = [];
      for (const { id } of await tx.all<{ id: string }>('SELECT DISTINCT case_id AS id FROM attempt')) { const o = await this.#office(tx, id); attempts.push(...o.attempts); known.push(...o.receipts); }
      const answer = matchReceipt(r, attempts, known);
      if (answer.taken !== 'new') return answer;
      const revision = (await tx.all<{ revision: number }>('SELECT revision FROM case_ WHERE id = ?', r.caseId))[0]!.revision;
      await tx.run("INSERT INTO receipt (id, case_id, revision, state, detail, created_at, attempt_id) VALUES (?,?,?,'acknowledged',?,?,?)", `office:${r.id}`, r.caseId, revision, JSON.stringify(r), this.#stamp(), answer.attempt.id);
      await tx.run("UPDATE attempt SET office = 'arrived' WHERE id = ?", answer.attempt.id);
      return answer;
    });
  }

  async listCases(filter: Filter = 'all'): Promise<CaseRow[]> {
    const where = { all: '', attention: 'WHERE c.attention = 1', examples: "WHERE c.kind <> 'text' OR c.scenario_id IS NOT NULL", mine: "WHERE c.kind = 'text' AND c.scenario_id IS NULL" }[filter];
    return (await this.#db.all<RawCase>(`${CASE} ${where} ORDER BY c.pinned DESC, c.updated_at DESC, c.id`)).map(caseRow);
  }

  /** What kind of case this is, without reading any of it. Null: there is no such case. */
  async formOf(id: string): Promise<CaseForm | null> { return (await this.#db.all<{ form: CaseForm }>('SELECT form FROM case_ WHERE id = ?', id))[0]?.form ?? null; }

  async openCase(id: string): Promise<OpenCase | null> {
    return this.#db.transaction(async (tx) => {
      const row = (await tx.all<RawCase>(`${CASE} WHERE c.id = ?`, id))[0];
      if (!row) return null;
      const c = caseRow(row), evaluation = (await tx.all<RawEvaluation>('SELECT checked_on AS checkedOn, rules_version AS rulesVersion, source_versions AS sourceVersions, status, result FROM evaluation WHERE case_id = ? AND revision = ?', id, c.revision))[0]!;
      const uses = await tx.all<SavedUse>('SELECT u.id, u.document_id AS documentId, u.start, u.end, u.operation, u.words, u.statement, p.id AS passageId, p.words AS before FROM statement_use u JOIN document d ON d.id = u.document_id JOIN passage_place pp ON pp.use_id = u.id JOIN passage p ON p.id = pp.passage_id WHERE d.case_id = ? AND d.until IS NULL ORDER BY u.start, u.end', id);
      const links = await tx.all<{ link: string }>('SELECT l.link FROM use_link l JOIN statement_use u ON u.id = l.use_id JOIN document d ON d.id = u.document_id WHERE d.case_id = ? AND d.until IS NULL ORDER BY u.start, u.end', id);
      const edits = await tx.all<Omit<EditRow, 'undone'> & { undone: number; choice: string }>(
        `SELECT e.seq, cur.id AS useId, e.passage_id AS passageId, e.evidence_version_id AS evidenceVersionId, e.claim_id AS claimId, e.from_version AS fromVersion, e.part, e.old_text AS oldText, e.new_text AS newText, e.revision, e.choice, e.undone_revision IS NOT NULL AS undone
         FROM edit_decision e JOIN passage p ON p.id = e.passage_id LEFT JOIN (SELECT u.id, pp.passage_id FROM statement_use u JOIN passage_place pp ON pp.use_id = u.id JOIN document d ON d.id = u.document_id WHERE d.until IS NULL) cur ON cur.passage_id = p.id
         WHERE p.case_id = ? ORDER BY e.seq`, id);
      return {
        events: await this.#events(tx, id), edits: edits.filter((e) => e.choice === 'accept').map(({ choice: _, ...e }) => ({ ...e, undone: e.undone === 1 })),
        declined: edits.flatMap((e) => (e.choice === 'decline' && e.useId ? [{ useId: e.useId, evidenceVersionId: e.evidenceVersionId }] : [])),
        reviews: await tx.all<PassageReview & Record<string, never>>('SELECT r.passage_id AS passageId, r.event_id AS eventId, r.evidence, r.state FROM passage_review r JOIN passage p ON p.id = r.passage_id WHERE p.case_id = ? ORDER BY r.event_id, r.passage_id', id),
        ...c, missing: await missingTexts(tx, id), restored: await this.#restored(tx, id), evaluation: evaluationRow(evaluation, c.attention), uses, links: links.map((l) => JSON.parse(l.link) as Link), choices: await this.#choices(tx, id),
        documents: await this.#readDocuments(tx, id, c.revision),
        files: await tx.all<FileInfo & Record<string, never>>('SELECT id, name, format FROM file WHERE case_id = ? ORDER BY rowid', id), supplied: await this.#supplied(tx, id),
        facts: await tx.all<SavedFact>('SELECT name, state, type, value, standing, source FROM fact WHERE case_id = ? AND revision = ? ORDER BY name', id, c.revision),
        asked: await tx.all<Asked>('SELECT fact, reply FROM question_asked WHERE case_id = ? ORDER BY seq', id),
      };
    });
  }

  /** Newest first. Each entry holds the result as it was shown then. */
  async history(id: string): Promise<RevisionRow[]> {
    const rows = await this.#db.all<RawEvaluation & { revision: number; change: string; createdAt: string }>(
      `SELECT r.revision, r.change, r.created_at AS createdAt, e.checked_on AS checkedOn, e.rules_version AS rulesVersion, e.source_versions AS sourceVersions, e.status, e.result
       FROM case_revision r JOIN evaluation e ON e.case_id = r.case_id AND e.revision = r.revision WHERE r.case_id = ? ORDER BY r.revision DESC`, id);
    return rows.map((r) => ({ revision: r.revision, note: JSON.parse(r.change) as ChangeNote, createdAt: r.createdAt, evaluation: evaluationRow(r, false) }));
  }
  /** The documents as they were in one revision. */
  documentsAt(id: string, revision: number): Promise<SavedDocument[]> { return this.#db.transaction((tx) => this.#readDocuments(tx, id, revision)); }
  /** The original file. It is read only when it is needed, because it can be large. */
  async file(id: string): Promise<OfficeFile | null> { return (await this.#db.all<OfficeFile & Record<string, never>>('SELECT id, name, format, bytes, sha256 FROM file WHERE id = ?', id))[0] ?? null; }
  async pin(id: string, on: boolean): Promise<void> { await this.#db.run('UPDATE case_ SET pinned = ? WHERE id = ?', on ? 1 : 0, id); }

  /** Whole words, exactly as spelled. Whatever is typed is only ever looked for, never run. */
  async search(text: string): Promise<CaseRow[]> {
    const query = literalQuery(text);
    if (!query) return [];
    return (await this.#db.all<RawCase>(`${CASE} WHERE c.id IN (SELECT case_id FROM search_index WHERE search_index MATCH ?) ORDER BY c.updated_at DESC, c.id`, query)).map(caseRow);
  }

  /** Only the ID and the time are kept, so a later restore knows not to bring it back. */
  async deleteCase(id: string): Promise<boolean> {
    return this.#db.transaction(async (tx) => {
      await tx.run('DELETE FROM search_index WHERE case_id = ?', id);
      if (!(await tx.run('DELETE FROM case_ WHERE id = ?', id))) return false;
      await tx.run('DELETE FROM setting WHERE name = ?', `web-watch.${id}`);
      await tx.run('DELETE FROM scenario WHERE id NOT IN (SELECT scenario_id FROM case_ WHERE scenario_id IS NOT NULL)');
      await tx.run('INSERT OR REPLACE INTO deletion (id, deleted_at) VALUES (?,?)', id, this.#stamp());
      return true;
    });
  }

  /** Of one demo set: its cases and its position. */
  async deleteScenario(id: string): Promise<void> { for (const c of await this.#db.all<{ id: string }>('SELECT id FROM case_ WHERE scenario_id = ?', id)) await this.deleteCase(c.id); }
  /** On this phone only: when each update was taken in, announced and seen. */
  async delays(): Promise<{ key: string; appliedAt: string; alertAt: string | null; seenAt: string | null }[]> {
    return this.#db.all<{ key: string; appliedAt: string; alertAt: string | null; seenAt: string | null }>("SELECT e.event_id AS key, e.applied_at AS appliedAt, a.made_at AS alertAt, a.seen_at AS seenAt FROM applied_event e LEFT JOIN alert a ON a.case_id = e.case_id AND a.event_id = e.event_id WHERE e.outcome = 'reviewed' ORDER BY e.applied_at DESC LIMIT 50");
  }

  // The plan

  plan(caseId: string): Promise<SavedPlan> { return this.#db.transaction((tx) => readPlan(tx, caseId)); }
  savePlan(caseId: string, steps: readonly PlanStep[]): Promise<void> { return this.#db.transaction((tx) => writePlan(tx, caseId, steps, this.#stamp())); }
  setStep(caseId: string, stepId: string, patch: StepPatch): Promise<boolean> { return this.#db.transaction((tx) => patchStep(tx, caseId, stepId, patch, this.#stamp())); }
  async setPlanFact(caseId: string, name: string, date: CivilDate): Promise<void> { await this.#db.run('INSERT INTO plan_fact (case_id, name, date) VALUES (?,?,?) ON CONFLICT (case_id, name) DO UPDATE SET date = excluded.date', caseId, name, date); }
  async achieveGoal(caseId: string, on: boolean): Promise<void> {
    if (on) await this.#db.run('INSERT OR IGNORE INTO plan_goal (case_id, achieved_at) VALUES (?,?)', caseId, this.#stamp());
    else await this.#db.run('DELETE FROM plan_goal WHERE case_id = ?', caseId);
  }
  /** Every case that has a plan, in the order the cases were made. */
  allPlans(): Promise<(SavedPlan & { caseId: string })[]> {
    return this.#db.transaction(async (tx) => {
      const out: (SavedPlan & { caseId: string })[] = [];
      for (const { id } of await tx.all<{ id: string }>('SELECT c.id FROM case_ c WHERE EXISTS (SELECT 1 FROM plan_step s WHERE s.case_id = c.id) ORDER BY c.rowid')) out.push({ caseId: id, ...(await readPlan(tx, id)) });
      return out;
    });
  }

  // Backup

  async #restored(tx: Db, id: string): Promise<{ cutoff: string } | null> { return (await tx.all<{ cutoff: string }>('SELECT cutoff FROM restored_note WHERE case_id = ? AND said_at IS NULL', id))[0] ?? null; }
  /** The user has looked: what was sent after the backup is settled, as far as they know. */
  async sayNothingSince(id: string): Promise<void> { await this.#db.run('UPDATE restored_note SET said_at = ? WHERE case_id = ? AND said_at IS NULL', this.#stamp(), id); }
  exportCase(id: string, level: Level, digest: Digest): Promise<CaseDump | null> { return this.#db.transaction((tx) => dumpCase(tx, id, level, digest)); }
  /** All of them or none. A case that is here stays as it is, and one that was deleted here does not come back. */
  async restore(cases: readonly CaseDump[], o: PutOptions): Promise<{ added: string[]; here: string[]; deleted: string[] }> {
    const added: string[] = [], here: string[] = [], deleted: string[] = [];
    await this.#db.transaction(async (tx) => {
      for (const d of cases) {
        if ((await tx.all('SELECT 1 AS n FROM deletion WHERE id = ?', d.id)).length) deleted.push(d.id);
        else if ((await tx.all('SELECT 1 AS n FROM case_ WHERE id = ?', d.id)).length) here.push(d.id);
        else { await putCase(tx, d, o, this.#stamp()); await this.#index(tx, d.id); added.push(d.id); }
      }
    });
    return { added, here, deleted };
  }
  /** The user chose the version of another phone for one case. */
  replaceCase(d: CaseDump, o: PutOptions): Promise<void> {
    return this.#db.transaction(async (tx) => {
      await tx.run('DELETE FROM search_index WHERE case_id = ?', d.id); await tx.run('DELETE FROM case_ WHERE id = ?', d.id);
      await putCase(tx, d, o, this.#stamp()); await this.#index(tx, d.id);
      // The same files again: they must not be wiped as those of a deleted case.
      await tx.run('DELETE FROM file_removal WHERE id IN (SELECT id FROM stored_file)');
    });
  }
  /** Only exactly the same words: what was linked and decided belongs to them. */
  reconnect(id: string, text: string, digest: Digest): Promise<'done' | 'some-left' | 'other-text'> {
    return this.#db.transaction(async (tx) => { const r = await giveBack(tx, id, text, digest); if (r !== 'other-text') await this.#index(tx, id); return r; });
  }
  async lastBackup(): Promise<{ number: number; digest: string; made: string } | null> {
    const r = (await this.#db.all<{ id: string; digest: string; made: string }>('SELECT id, manifest_digest AS digest, created_at AS made FROM backup_checkpoint ORDER BY CAST(id AS INTEGER) DESC LIMIT 1'))[0];
    return r ? { number: Number(r.id), digest: r.digest, made: r.made } : null;
  }
  async backedUp(): Promise<Map<string, Agreed>> { return new Map((await this.#db.all<Agreed & { id: string }>('SELECT case_id AS id, here, there FROM backup_base ORDER BY case_id')).map(({ id, here, there }) => [id, { here, there }])); }
  async noteAgreed(id: string, a: Agreed): Promise<void> { await this.#db.run('INSERT INTO backup_base (case_id, here, there) VALUES (?,?,?) ON CONFLICT (case_id) DO UPDATE SET here = excluded.here, there = excluded.there', id, a.here, a.there); }
  /** After the server confirmed it. `cases`: the content of every case that this phone and the backup now agree on. */
  async noteBackup(b: { number: number; digest: string; made: string; cases: ReadonlyMap<string, Agreed> }): Promise<void> {
    await this.#db.transaction(async (tx) => {
      await tx.run('DELETE FROM backup_checkpoint'); await tx.run('INSERT INTO backup_checkpoint (id, manifest_digest, created_at, confirmed_at) VALUES (?,?,?,?)', String(b.number), b.digest, b.made, this.#stamp());
      await tx.run('DELETE FROM backup_base');
      for (const [id, a] of b.cases) await tx.run('INSERT INTO backup_base (case_id, here, there) SELECT id, ?, ? FROM case_ WHERE id = ?', a.here, a.there, id);
    });
  }
  async forgetBackup(): Promise<void> { await this.#db.transaction(async (tx) => { await tx.exec('DELETE FROM backup_checkpoint'); await tx.exec('DELETE FROM backup_base'); await tx.exec('UPDATE deletion SET told_at = NULL'); }); }
  async deletedCases(): Promise<string[]> { return (await this.#db.all<{ id: string }>('SELECT id FROM deletion ORDER BY deleted_at, id')).map((r) => r.id); }
  async untoldDeletions(): Promise<string[]> { return (await this.#db.all<{ id: string }>('SELECT id FROM deletion WHERE told_at IS NULL ORDER BY deleted_at, id')).map((r) => r.id); }
  async deletionsTold(ids: readonly string[]): Promise<void> { for (const id of ids) await this.#db.run('UPDATE deletion SET told_at = ? WHERE id = ?', this.#stamp(), id); }

  // Unfinished text

  async stage(id: string, payload: unknown): Promise<void> {
    const at = this.#now().getTime();
    await this.#db.run('INSERT INTO staging (id, payload, created_at, expires_at) VALUES (?,?,?,?) ON CONFLICT (id) DO UPDATE SET payload = excluded.payload', id, JSON.stringify(payload), at, at + DRAFT_HOURS * 3_600_000);
  }
  /** Old drafts go first, so an expired one is never offered. A clock set back does not make a draft last longer. */
  async staged<T>(): Promise<Staged<T>[]> {
    return this.#db.transaction(async (tx) => {
      const at = this.#now().getTime();
      await tx.run('DELETE FROM staging WHERE expires_at <= ? OR created_at > ?', at, at);
      return (await tx.all<{ id: string; payload: string; createdAt: number }>('SELECT id, payload, created_at AS createdAt FROM staging ORDER BY created_at DESC')).map((r) => ({ ...r, payload: JSON.parse(r.payload) as T }));
    });
  }
  async cancelStaged(id: string): Promise<void> { await this.#db.run('DELETE FROM staging WHERE id = ?', id); }

  // Sealed files and the pages of a draft

  beginFile(owner: { stagingId: string }, f: Pick<StoredFile, 'id' | 'kind' | 'mime' | 'pageId'>): Promise<void> { return files.beginFile(this.#db, owner, f, this.#stamp()); }
  /** False: its owner is gone, and the file is on the removal list. */
  fileReady(f: StoredFile): Promise<boolean> { return files.fileReady(this.#db, f); }
  savePage(token: CaptureToken, state: 'read' | 'problem', raw: RawPage | null): Promise<'saved' | 'stale'> { return files.savePage(this.#db, token, state, raw); }
  /** Gives the generation of the draft after the change, and 0 when it is gone. */
  changePages(stagingId: string, change: PageChange): Promise<number> { return files.changePages(this.#db, stagingId, change); }
  stagedPages(stagingId: string): Promise<{ generation: number; pages: StagedPage[] }> { return files.stagedPages(this.#db, stagingId); }
  filesOf(caseId: string): Promise<StoredFile[]> { return files.filesOf(this.#db, caseId); }
  /** Files that must be wiped from the disk, and then reported with `removed`. */
  removals(): Promise<string[]> { return files.removals(this.#db); }
  removed(ids: string[]): Promise<void> { return files.removed(this.#db, ids); }

  // Settings

  async settings(): Promise<Record<string, string>> { return Object.fromEntries((await this.#db.all<{ name: string; value: string }>('SELECT name, value FROM setting')).map((r) => [r.name, r.value])); }
  async set(name: string, value: string): Promise<void> { await this.#db.run('INSERT INTO setting (name, value) VALUES (?,?) ON CONFLICT (name) DO UPDATE SET value = excluded.value', name, value); }

  // Parts of a transaction

  async #files(tx: Db, caseId: string, files: readonly OfficeFile[]) {
    for (const f of files) await tx.run('INSERT INTO file (id, case_id, name, format, bytes, sha256, created_at) VALUES (?,?,?,?,?,?,?)', f.id, caseId, f.name, f.format, f.bytes, f.sha256, this.#stamp());
  }
  async #supplied(tx: Db, caseId: string): Promise<SuppliedSource[]> {
    const rows = await tx.all<{ id: string; title: string; removed: number | null; number: number; text: string; addedOn: string; fileId: string | null }>('SELECT s.id, s.title, s.removed, v.number, v.text, v.added_on AS addedOn, v.file_id AS fileId FROM supplied_source s JOIN supplied_version v ON v.source_id = s.id WHERE s.case_id = ? ORDER BY s.rowid, v.number', caseId), out = new Map<string, SuppliedSource>();
    for (const { id, title, removed, ...v } of rows) { const s = out.get(id) ?? { id, title, removed: removed !== null, versions: [] }; s.versions.push(v); out.set(id, s); }
    return [...out.values()];
  }
  /** A new source, a newer version of one, or the end of one. What was linked to it is worked out again in the same save. */
  async #supply(tx: Db, caseId: string, revision: number, s: SuppliedChange) {
    if ('remove' in s) { if (!(await tx.run('UPDATE supplied_source SET removed = ? WHERE id = ? AND case_id = ? AND removed IS NULL', revision, s.id, caseId))) throw new Error('no such source'); return; }
    await tx.run('INSERT INTO supplied_source (id, case_id, title) VALUES (?,?,?) ON CONFLICT (id) DO NOTHING', s.id, caseId, s.title);
    const n = Number((await tx.all<{ n: number }>('SELECT count(*) AS n FROM supplied_version v JOIN supplied_source s ON s.id = v.source_id WHERE s.id = ? AND s.case_id = ? AND s.removed IS NULL', s.id, caseId))[0]!.n);
    await tx.run('INSERT INTO supplied_version (source_id, number, revision, file_id, text, added_on) VALUES (?,?,?,?,?,?)', s.id, n + 1, revision, s.fileId ?? null, s.text, s.addedOn);
  }
  async #uses(tx: Db, caseId: string, uses: readonly SavedUse[]) {
    for (const u of uses) {
      const passage = u.passageId ?? u.id;
      await tx.run('INSERT INTO statement_use (id, document_id, start, end, operation, words, statement) VALUES (?,?,?,?,?,?,?)', u.id, u.documentId, u.start, u.end, u.operation, u.words, u.statement);
      await tx.run('INSERT INTO passage (id, case_id, words) VALUES (?,?,?) ON CONFLICT (id) DO UPDATE SET words = excluded.words', passage, caseId, u.before ?? u.words);
      await tx.run('INSERT INTO passage_place (use_id, passage_id, document_id) VALUES (?,?,?)', u.id, passage, u.documentId);
    }
  }
  async #missing(tx: Db, caseId: string, uses: readonly SavedUse[]): Promise<SavedUse[]> {
    const known = new Set((await tx.all<{ id: string }>('SELECT u.id FROM statement_use u JOIN document d ON d.id = u.document_id WHERE d.case_id = ?', caseId)).map((u) => u.id));
    return uses.filter((u) => !known.has(u.id));
  }
  async #event(tx: Db, caseId: string, e: EventRecord, outcome: AppliedEvent['outcome'], revision: number) {
    await tx.run('INSERT INTO applied_event (event_id, case_id, applied_at, bundle, seq, digest, outcome, revision, event, release) VALUES (?,?,?,?,?,?,?,?,?,?)', e.key, caseId, this.#stamp(), e.bundle, e.seq, e.digest, outcome, revision, JSON.stringify(e.event), e.releaseText);
  }
  /** Only updates from a feed. A row from before Phase 3 has no feed. */
  async #events(tx: Db, caseId: string): Promise<AppliedEvent[]> {
    const rows = await tx.all<{ key: string; bundle: string; seq: number; digest: string; outcome: AppliedEvent['outcome']; revision: number; event: string; release: string }>('SELECT event_id AS key, bundle, seq, digest, outcome, revision, event, release FROM applied_event WHERE case_id = ? AND bundle IS NOT NULL ORDER BY bundle, seq', caseId);
    return rows.map((r) => ({ ...r, event: JSON.parse(r.event) as FeedEvent, release: JSON.parse(r.release) as FeedRelease, releaseText: r.release }));
  }
  async #reviews(tx: Db, revision: number, list: readonly PassageReview[]) {
    for (const r of list) await tx.run('INSERT INTO passage_review (passage_id, event_id, evidence, state, revision) VALUES (?,?,?,?,?) ON CONFLICT (passage_id, event_id) DO UPDATE SET evidence = excluded.evidence, state = excluded.state, revision = excluded.revision', r.passageId, r.eventId, r.evidence, r.state, revision);
  }
  async #edit(tx: Db, revision: number, e: NewEdit, choice: 'accept' | 'decline') {
    await tx.run('INSERT INTO edit_decision (use_id, evidence_version_id, new_text, choice, created_at, passage_id, revision, old_text, part, claim_id, from_version) VALUES (?,?,?,?,?,?,?,?,?,?,?)', e.useId, e.evidenceVersionId, e.newText, choice, this.#stamp(), e.passageId, revision, e.oldText, e.part, e.claimId, e.fromVersion);
  }
  async #body(tx: Db, caseId: string, expected: number, revision: number, change: Partial<Change> & Pick<Change, 'evaluation'>): Promise<SavedEvaluation> {
    await this.#files(tx, caseId, change.files ?? []);
    if (change.supplied) await this.#supply(tx, caseId, revision, change.supplied);
    if (change.documents) {
      await tx.run('UPDATE document SET until = ? WHERE case_id = ? AND until IS NULL', revision, caseId);
      await this.#documents(tx, caseId, revision, change.documents);
    }
    if (change.facts) await this.#facts(tx, caseId, revision, change.facts);
    else await tx.run('INSERT INTO fact SELECT case_id, ?, name, state, type, value, standing, source FROM fact WHERE case_id = ? AND revision = ?', revision, caseId, expected);
    if (change.asked) await tx.run('INSERT INTO question_asked (case_id, revision, fact, reply, created_at) VALUES (?,?,?,?,?)', caseId, revision, change.asked.fact, change.asked.reply, this.#stamp());
    await this.#links(tx, change.links ?? []); await this.#reviews(tx, revision, change.reviews ?? []);
    return change.evaluation;
  }

  async #next(caseId: string, expected: number, note: ChangeNote, work: (tx: Db, revision: number) => Promise<SavedEvaluation>): Promise<Saved> {
    return this.#db.transaction(async (tx) => {
      const now = (await tx.all<{ revision: number }>('SELECT revision FROM case_ WHERE id = ?', caseId))[0]?.revision;
      if (now === undefined) return { ok: false, reason: 'gone' };
      if (now !== expected) return { ok: false, reason: 'conflict' };
      // Worked out without the words, everything would look as if it had been removed.
      if (await missingTexts(tx, caseId)) return { ok: false, reason: 'text-missing' };
      const revision = expected + 1, at = this.#stamp();
      await tx.run('INSERT INTO case_revision (case_id, revision, change, created_at) VALUES (?,?,?,?)', caseId, revision, JSON.stringify(note), at);
      const e = await work(tx, revision);
      await this.#evaluation(tx, caseId, revision, e);
      await tx.run('UPDATE case_ SET revision = ?, attention = ?, updated_at = ? WHERE id = ?', revision, e.attention ? 1 : 0, at, caseId);
      await this.#index(tx, caseId);
      // An approval was for the version before this one.
      await this.#end(tx, caseId, note.kind === 'update' ? 'evidence' : 'case');
      return { ok: true, revision };
    });
  }
  async #revision(tx: Db, id: string, revision: number, note: ChangeNote, at: string, e: SavedEvaluation) {
    await tx.run('INSERT INTO case_revision (case_id, revision, change, created_at) VALUES (?,?,?,?)', id, revision, JSON.stringify(note), at);
    await this.#evaluation(tx, id, revision, e);
  }
  async #evaluation(tx: Db, id: string, revision: number, e: SavedEvaluation) {
    await tx.run('INSERT INTO evaluation (case_id, revision, checked_on, rules_version, source_versions, status, result) VALUES (?,?,?,?,?,?,?)', id, revision, e.checkedOn, e.rulesVersion, JSON.stringify(e.sourceVersions), e.status, JSON.stringify(e.result));
  }
  async #documents(tx: Db, id: string, revision: number, list: readonly SavedDocument[], staging?: string) {
    for (const [i, d] of list.entries()) {
      // A moved page shows the words of the version that first held them, never of another move.
      const holder = d.contentOf === undefined ? null : (await tx.all<{ root: string; pageId: string | null }>('SELECT r.id AS root, r.page_id AS pageId FROM document c JOIN document r ON r.id = COALESCE(c.content_of, c.id) WHERE c.id = ? AND c.case_id = ?', d.contentOf, id))[0];
      if (holder === undefined || (holder !== null && (d.pageId === undefined || holder.pageId !== d.pageId))) throw new Error('a page may only show the words of an earlier version of its own page');
      const root = holder?.root ?? null;
      // A picture is of this case, or of the draft it is made from, and is finished.
      if (d.fileId && d.pageId !== undefined && !(await tx.all('SELECT 1 AS n FROM stored_file WHERE id = ? AND state = \'ready\' AND (case_id = ? OR staging_id = ?)', d.fileId, id, staging ?? null)).length) throw new Error('a page names a file that is not a finished file of its own case');
      if (root !== null && (d.lines.length || d.claims?.length)) throw new Error('a page that moved holds no words of its own');
      await tx.run('INSERT INTO document (id, case_id, position, kind, source_id, source_digest, title, since, page_id, reading, transform, file_id, file_page, detail, content_of, office_file_id, unread) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        d.id, id, d.position ?? i, d.kind, d.sourceId, d.sourceDigest, d.title, revision, d.pageId ?? null, d.reading ?? null, d.transform === undefined ? null : JSON.stringify(d.transform), d.pageId === undefined ? null : d.fileId ?? null, d.filePage ?? 1, d.detail === undefined ? null : JSON.stringify(d.detail), root, d.pageId === undefined ? d.fileId ?? null : null, d.unread?.length ? JSON.stringify(d.unread) : null);
      for (const l of d.lines) await this.#line(tx, d.id, l);
      for (const k of d.claims ?? []) await this.#claim(tx, d.id, k);
    }
  }
  async #line(tx: Db, documentId: string, l: SavedLine) {
    if (l.state === 'uncertain' && l.text !== null) throw new Error('an uncertain line holds no text');
    if (l.state === 'read' && l.text === null) throw new Error('a line that was read holds its text');
    const envelope = l.state === 'uncertain' || l.detail !== undefined ? JSON.stringify({ state: l.state ?? (l.text === null ? 'unread' : 'read'), data: l.detail ?? null }) : null;
    await tx.run('INSERT INTO document_line (document_id, line, state, text, box, line_id, source, detail) VALUES (?,?,?,?,?,?,?,?)', documentId, l.line, l.text === null ? 'unread' : 'read', l.text, l.box, l.lineId ?? null, l.source ?? 'page', envelope);
  }
  async #claim(tx: Db, documentId: string, k: SavedClaim) {
    const body = (f: Field<unknown>) => (f.state === 'known' ? JSON.stringify({ value: f.value, evidence: f.evidence }) : null);
    await tx.run('INSERT INTO read_claim (id, document_id, occurrence, kind, raw, value_state, value_body, label_state, label_body, group_state, group_body, period_state, period_body, doubts, source, lines, block, box) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      k.id, documentId, k.occurrence, k.kind, k.raw, k.value.state, body(k.value), k.label.state, body(k.label), k.group.state, body(k.group), k.period.state, body(k.period), JSON.stringify(k.doubts), k.source, JSON.stringify(k.lines), JSON.stringify(k.block ?? null), JSON.stringify(k.box));
  }
  async #readDocuments(tx: Db, id: string, revision: number): Promise<SavedDocument[]> {
    const docs = await tx.all<Omit<SavedDocument, 'lines' | 'transform' | 'detail' | 'unread'> & { pageId: string | null; position: number; reading: number | null; transform: string | null; fileId: string | null; filePage: number; detail: string | null; contentOf: string | null; officeFileId: string | null; unread: string | null }>(
      'SELECT id, kind, source_id AS sourceId, source_digest AS sourceDigest, title, page_id AS pageId, position, reading, transform, file_id AS fileId, file_page AS filePage, detail, content_of AS contentOf, office_file_id AS officeFileId, unread FROM document WHERE case_id = ? AND since <= ? AND (until IS NULL OR until > ?) ORDER BY position, rowid', id, revision, revision);
    return Promise.all(docs.map(async (d) => {
      const content = d.contentOf ?? d.id;
      const lines = (await tx.all<{ line: number; text: string | null; box: string | null; lineId: string | null; source: 'page' | 'user'; detail: string | null }>('SELECT line, text, box, line_id AS lineId, source, detail FROM document_line WHERE document_id = ? ORDER BY line', content)).map((l): SavedLine => {
        if (l.lineId === null && l.detail === null && l.source === 'page') return { line: l.line, text: l.text, box: l.box };
        const e = l.detail === null ? null : (JSON.parse(l.detail) as { state: 'read' | 'uncertain' | 'unread'; data: unknown });
        return { line: l.line, text: l.text, box: l.box, ...(l.lineId === null ? {} : { lineId: l.lineId }), source: l.source, state: e?.state ?? (l.text === null ? 'unread' : 'read'), ...(e && e.data !== null ? { detail: e.data } : {}) };
      });
      const base = { id: d.id, kind: d.kind, sourceId: d.sourceId, sourceDigest: d.sourceDigest, title: d.title, lines };
      if (d.pageId === null) return { ...base, ...(d.officeFileId ? { fileId: d.officeFileId } : {}), ...(d.unread ? { unread: JSON.parse(d.unread) as string[] } : {}) };
      return {
        ...base, pageId: d.pageId, position: d.position, ...(d.reading === null ? {} : { reading: d.reading }), transform: d.transform === null ? null : (JSON.parse(d.transform) as PageTransform), fileId: d.fileId, filePage: d.filePage,
        ...(d.detail === null ? {} : { detail: JSON.parse(d.detail) as unknown }), ...(d.contentOf === null ? {} : { contentOf: d.contentOf }), claims: await this.#claims(tx, content),
      };
    }));
  }
  async #claims(tx: Db, documentId: string): Promise<SavedClaim[]> {
    const rows = await tx.all<Record<string, string | number | null>>('SELECT * FROM read_claim WHERE document_id = ? ORDER BY rowid', documentId);
    const field = (state: string, body: string | null): Field<unknown> => (state === 'known' ? ({ state: 'known', ...(JSON.parse(body!) as { value: unknown; evidence: string[] }) }) : ({ state } as Field<unknown>));
    return rows.map((r) => ({
      id: r['id'] as string, occurrence: r['occurrence'] as number, kind: r['kind'] as string, raw: r['raw'] as string,
      value: field(r['value_state'] as string, r['value_body'] as string | null), label: field(r['label_state'] as string, r['label_body'] as string | null),
      group: field(r['group_state'] as string, r['group_body'] as string | null), period: field(r['period_state'] as string, r['period_body'] as string | null),
      lines: JSON.parse(r['lines'] as string) as string[], block: JSON.parse(r['block'] as string) as unknown, box: JSON.parse(r['box'] as string) as PageBox | null, doubts: JSON.parse(r['doubts'] as string) as unknown[], source: r['source'] as string,
    }));
  }
  async #facts(tx: Db, id: string, revision: number, facts: readonly SavedFact[]) {
    for (const f of facts) await tx.run('INSERT INTO fact (case_id, revision, name, state, type, value, standing, source) VALUES (?,?,?,?,?,?,?,?)', id, revision, f.name, f.state, f.type, f.value, f.standing, f.source);
  }
  async #links(tx: Db, links: readonly Link[]) {
    for (const l of links) await tx.run('INSERT INTO use_link (use_id, status, link) VALUES (?,?,?) ON CONFLICT (use_id) DO UPDATE SET status = excluded.status, link = excluded.link', l.useId, l.status, JSON.stringify(l));
  }
  async #choices(tx: Db, id: string): Promise<Map<string, LinkChoice[]>> {
    const rows = await tx.all<{ use: string; choice: 'confirm' | 'reject' | 'reset'; claimId: string | null; evidenceVersionId: string | null }>(
      // A decision was made about a place in one version. It belongs to the passage, wherever that is now.
      `SELECT cur.use_id AS use, l.choice, l.claim_id AS claimId, l.evidence_version_id AS evidenceVersionId
       FROM link_decision l JOIN passage_place was ON was.use_id = l.use_id JOIN passage_place cur ON cur.passage_id = was.passage_id JOIN document d ON d.id = cur.document_id
       WHERE d.case_id = ? AND d.until IS NULL ORDER BY l.seq`, id);
    const out = new Map<string, LinkChoice[]>();
    for (const r of rows) out.set(r.use, [...(out.get(r.use) ?? []), r.choice === 'reset' ? { choice: 'reset' } : { choice: r.choice, claimId: r.claimId!, evidenceVersionId: r.evidenceVersionId! }]);
    return out;
  }
  /** Only what the current pages say. A covered line has no words, so it cannot be found. */
  async #index(tx: Db, id: string) {
    await tx.run('DELETE FROM search_index WHERE case_id = ?', id);
    const title = (await tx.all<{ title: string }>('SELECT title FROM case_ WHERE id = ?', id))[0]!.title;
    const docs = await this.#readDocuments(tx, id, (await tx.all<{ n: number }>('SELECT max(revision) AS n FROM case_revision WHERE case_id = ?', id))[0]!.n);
    for (const words of [title, ...docs.map((d) => [d.title, ...d.lines.map((l) => l.text ?? '')].join('\n'))]) await tx.run('INSERT INTO search_index (words, case_id) VALUES (?,?)', spelled(words), id);
  }
}

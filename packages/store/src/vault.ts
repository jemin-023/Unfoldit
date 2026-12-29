/** Everything that is saved for the user. Each change is one transaction and one new revision; nothing is edited in place. */
import type { Asked, Link, LinkChoice, Use } from '@unfoldit/core';
import { StoreError, type Connection, type Db, type Param } from './db.ts';
import { literalQuery, spelled } from './search.ts';

export type CaseKind = 'du' | 'ons' | 'text';
export type Goal = 'explain' | 'check';
export interface SavedFact { name: string; state: 'known' | 'absent' | 'unread' | 'unavailable' | 'disputed' | 'inapplicable'; type: 'number' | 'date' | 'boolean' | 'text' | null; value: string | null; standing: 'actual' | 'hypothetical'; source: string }
export interface SavedLine { line: number; text: string | null; box: string | null }
export interface SavedDocument { id: string; kind: 'notice' | 'text'; sourceId: string | null; sourceDigest: string | null; title: string; lines: SavedLine[] }
export interface SavedEvaluation { checkedOn: string; rulesVersion: string; sourceVersions: Record<string, string>; status: string; attention: boolean; result: unknown }
/** What changed, as a code and values. It is put into words only on the screen. */
export interface ChangeNote { kind: 'created' | 'fact' | 'pages' | 'link'; [value: string]: Param }

export interface NewCase { id: string; kind: CaseKind; goal: Goal; title: string; documents: SavedDocument[]; facts: SavedFact[]; evaluation: SavedEvaluation; uses?: SavedUse[]; links?: Link[]; stagingId?: string }
export interface Change {
  note: ChangeNote; evaluation: SavedEvaluation;
  /** All facts of the new revision. Left out: the same as before. */
  facts?: SavedFact[];
  /** All documents of the new revision. Left out: the same as before. */
  documents?: SavedDocument[];
  asked?: Asked;
}
export interface SavedUse { id: string; documentId: string; start: number; end: number; operation: string; words: string; statement: string }
export interface CaseRow { id: string; kind: CaseKind; goal: Goal; title: string; revision: number; attention: boolean; pinned: boolean; createdAt: string; updatedAt: string; status: string }
export interface RevisionRow { revision: number; note: ChangeNote; createdAt: string; evaluation: SavedEvaluation }
export interface OpenCase extends CaseRow { documents: SavedDocument[]; facts: SavedFact[]; asked: Asked[]; evaluation: SavedEvaluation; uses: SavedUse[]; links: Link[]; choices: Map<string, LinkChoice[]> }
export type Filter = 'all' | 'attention' | 'examples' | 'mine';
export type Saved = { ok: true; revision: number } | { ok: false; reason: 'conflict' | 'gone' };
export interface Staged<T> { id: string; payload: T; createdAt: number }

/** The place in the document is the identity. The same words anywhere else are another use. */
export const useId = (documentId: string, u: Pick<Use, 'start' | 'end' | 'operation'>): string => `${documentId}:${u.start}-${u.end}:${u.operation}`;
export const DRAFT_HOURS = 24;

const CASE = `SELECT c.id, c.kind, c.goal, c.title, c.revision, c.attention, c.pinned, c.created_at AS createdAt, c.updated_at AS updatedAt, e.status
  FROM case_ c JOIN evaluation e ON e.case_id = c.id AND e.revision = c.revision`;
type RawCase = Omit<CaseRow, 'attention' | 'pinned'> & { attention: number; pinned: number };
const caseRow = (r: RawCase): CaseRow => ({ ...r, attention: r.attention === 1, pinned: r.pinned === 1 });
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

  // Cases

  async createCase(c: NewCase): Promise<Saved> {
    const at = this.#stamp();
    return this.#db.transaction(async (tx) => {
      if (c.stagingId) {
        // The draft becomes the case. If it was cancelled in the meantime, there is nothing to save.
        if (!(await tx.run('DELETE FROM staging WHERE id = ?', c.stagingId))) return { ok: false, reason: 'gone' };
      }
      await tx.run('INSERT INTO case_ (id, kind, goal, title, revision, attention, created_at, updated_at) VALUES (?,?,?,?,1,?,?,?)', c.id, c.kind, c.goal, c.title, c.evaluation.attention ? 1 : 0, at, at);
      await this.#revision(tx, c.id, 1, { kind: 'created' }, at, c.evaluation);
      await this.#documents(tx, c.id, 1, c.documents);
      await this.#facts(tx, c.id, 1, c.facts);
      for (const u of c.uses ?? []) await tx.run('INSERT INTO statement_use (id, document_id, start, end, operation, words, statement) VALUES (?,?,?,?,?,?,?)', u.id, u.documentId, u.start, u.end, u.operation, u.words, u.statement);
      await this.#links(tx, c.links ?? []);
      await this.#index(tx, c.id);
      return { ok: true, revision: 1 };
    });
  }

  /** Refused when the case moved on since `expected` was read, so nothing is overwritten unseen. */
  async saveRevision(caseId: string, expected: number, change: Change): Promise<Saved> {
    return this.#next(caseId, expected, change.note, async (tx, revision) => {
      if (change.documents) {
        await tx.run('UPDATE document SET until = ? WHERE case_id = ? AND until IS NULL', revision, caseId);
        await this.#documents(tx, caseId, revision, change.documents);
      }
      if (change.facts) await this.#facts(tx, caseId, revision, change.facts);
      else await tx.run('INSERT INTO fact SELECT case_id, ?, name, state, type, value, standing, source FROM fact WHERE case_id = ? AND revision = ?', revision, caseId, expected);
      if (change.asked) await tx.run('INSERT INTO question_asked (case_id, revision, fact, reply, created_at) VALUES (?,?,?,?,?)', caseId, revision, change.asked.fact, change.asked.reply, this.#stamp());
      return change.evaluation;
    });
  }

  /**
   * Adds one decision about one use. `relink` works out every link again from all current decisions, inside the same transaction,
   * so what is saved always belongs to what was decided.
   */
  async decideLink(caseId: string, expected: number, use: string, choice: LinkChoice, relink: (choices: Map<string, LinkChoice[]>) => { links: Link[]; evaluation: SavedEvaluation }): Promise<Saved> {
    const words = (await this.#db.all<{ words: string }>('SELECT u.words FROM statement_use u JOIN document d ON d.id = u.document_id WHERE u.id = ? AND d.case_id = ?', use, caseId))[0]?.words;
    if (words === undefined) return { ok: false, reason: 'gone' };
    return this.#next(caseId, expected, { kind: 'link', choice: choice.choice, words }, async (tx, revision) => {
      const [claim, version] = choice.choice === 'reset' ? [null, null] : [choice.claimId, choice.evidenceVersionId];
      await tx.run('INSERT INTO link_decision (use_id, revision, choice, claim_id, evidence_version_id, created_at) VALUES (?,?,?,?,?,?)', use, revision, choice.choice, claim, version, this.#stamp());
      const next = relink(await this.#choices(tx, caseId));
      await this.#links(tx, next.links);
      return next.evaluation;
    });
  }
  resetLink(caseId: string, expected: number, use: string, relink: Parameters<Vault['decideLink']>[4]) { return this.decideLink(caseId, expected, use, { choice: 'reset' }, relink); }

  async listCases(filter: Filter = 'all'): Promise<CaseRow[]> {
    const where = { all: '', attention: 'WHERE c.attention = 1', examples: "WHERE c.kind <> 'text'", mine: "WHERE c.kind = 'text'" }[filter];
    return (await this.#db.all<RawCase>(`${CASE} ${where} ORDER BY c.pinned DESC, c.updated_at DESC, c.id`)).map(caseRow);
  }

  async openCase(id: string): Promise<OpenCase | null> {
    return this.#db.transaction(async (tx) => {
      const row = (await tx.all<RawCase>(`${CASE} WHERE c.id = ?`, id))[0];
      if (!row) return null;
      const c = caseRow(row), evaluation = (await tx.all<RawEvaluation>('SELECT checked_on AS checkedOn, rules_version AS rulesVersion, source_versions AS sourceVersions, status, result FROM evaluation WHERE case_id = ? AND revision = ?', id, c.revision))[0]!;
      const uses = await tx.all<SavedUse>('SELECT u.id, u.document_id AS documentId, u.start, u.end, u.operation, u.words, u.statement FROM statement_use u JOIN document d ON d.id = u.document_id WHERE d.case_id = ? AND d.until IS NULL ORDER BY u.start, u.end', id);
      const links = await tx.all<{ link: string }>('SELECT l.link FROM use_link l JOIN statement_use u ON u.id = l.use_id JOIN document d ON d.id = u.document_id WHERE d.case_id = ? AND d.until IS NULL ORDER BY u.start, u.end', id);
      return {
        ...c, evaluation: evaluationRow(evaluation, c.attention), uses, links: links.map((l) => JSON.parse(l.link) as Link), choices: await this.#choices(tx, id),
        documents: await this.#readDocuments(tx, id, c.revision),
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
      await tx.run('INSERT OR REPLACE INTO deletion (id, deleted_at) VALUES (?,?)', id, this.#stamp());
      return true;
    });
  }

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

  // Settings

  async settings(): Promise<Record<string, string>> { return Object.fromEntries((await this.#db.all<{ name: string; value: string }>('SELECT name, value FROM setting')).map((r) => [r.name, r.value])); }
  async set(name: string, value: string): Promise<void> { await this.#db.run('INSERT INTO setting (name, value) VALUES (?,?) ON CONFLICT (name) DO UPDATE SET value = excluded.value', name, value); }

  // Parts of a transaction

  async #next(caseId: string, expected: number, note: ChangeNote, work: (tx: Db, revision: number) => Promise<SavedEvaluation>): Promise<Saved> {
    return this.#db.transaction(async (tx) => {
      const now = (await tx.all<{ revision: number }>('SELECT revision FROM case_ WHERE id = ?', caseId))[0]?.revision;
      if (now === undefined) return { ok: false, reason: 'gone' };
      if (now !== expected) return { ok: false, reason: 'conflict' };
      const revision = expected + 1, at = this.#stamp();
      await tx.run('INSERT INTO case_revision (case_id, revision, change, created_at) VALUES (?,?,?,?)', caseId, revision, JSON.stringify(note), at);
      const e = await work(tx, revision);
      await this.#evaluation(tx, caseId, revision, e);
      await tx.run('UPDATE case_ SET revision = ?, attention = ?, updated_at = ? WHERE id = ?', revision, e.attention ? 1 : 0, at, caseId);
      await this.#index(tx, caseId);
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
  async #documents(tx: Db, id: string, revision: number, list: readonly SavedDocument[]) {
    for (const [i, d] of list.entries()) {
      await tx.run('INSERT INTO document (id, case_id, position, kind, source_id, source_digest, title, since) VALUES (?,?,?,?,?,?,?,?)', d.id, id, i, d.kind, d.sourceId, d.sourceDigest, d.title, revision);
      for (const l of d.lines) await tx.run('INSERT INTO document_line (document_id, line, state, text, box) VALUES (?,?,?,?,?)', d.id, l.line, l.text === null ? 'unread' : 'read', l.text, l.box);
    }
  }
  async #readDocuments(tx: Db, id: string, revision: number): Promise<SavedDocument[]> {
    const docs = await tx.all<Omit<SavedDocument, 'lines'>>('SELECT id, kind, source_id AS sourceId, source_digest AS sourceDigest, title FROM document WHERE case_id = ? AND since <= ? AND (until IS NULL OR until > ?) ORDER BY position', id, revision, revision);
    return Promise.all(docs.map(async (d) => ({ ...d, lines: await tx.all<SavedLine>('SELECT line, text, box FROM document_line WHERE document_id = ? ORDER BY line', d.id) })));
  }
  async #facts(tx: Db, id: string, revision: number, facts: readonly SavedFact[]) {
    for (const f of facts) await tx.run('INSERT INTO fact (case_id, revision, name, state, type, value, standing, source) VALUES (?,?,?,?,?,?,?,?)', id, revision, f.name, f.state, f.type, f.value, f.standing, f.source);
  }
  async #links(tx: Db, links: readonly Link[]) {
    for (const l of links) await tx.run('INSERT INTO use_link (use_id, status, link) VALUES (?,?,?) ON CONFLICT (use_id) DO UPDATE SET status = excluded.status, link = excluded.link', l.useId, l.status, JSON.stringify(l));
  }
  async #choices(tx: Db, id: string): Promise<Map<string, LinkChoice[]>> {
    const rows = await tx.all<{ use: string; choice: 'confirm' | 'reject' | 'reset'; claimId: string | null; evidenceVersionId: string | null }>(
      'SELECT l.use_id AS use, l.choice, l.claim_id AS claimId, l.evidence_version_id AS evidenceVersionId FROM link_decision l JOIN statement_use u ON u.id = l.use_id JOIN document d ON d.id = u.document_id WHERE d.case_id = ? ORDER BY l.seq', id);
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

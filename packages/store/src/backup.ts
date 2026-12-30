/**
 * One case as plain data, and back. Everything that belongs to a case is named here once, so that a new table cannot be forgotten: a test compares
 * this list with the database. Nothing is encrypted here; that is done before a byte leaves the app.
 */
import { StoreError, type Db, type Param, type Row } from './db.ts';

/** `index`: links, decisions, watches and the sentences they are about. `evidence`: also the whole text. `originals`: also the files. */
export type Level = 'index' | 'evidence' | 'originals';
export type Digest = (text: string) => Promise<string>;
type Cell = string | number | null;
/** `office`: a Word, Excel or PowerPoint file, kept in the database. `sealed`: a PDF or picture, kept beside it. */
export interface DumpFile { place: 'office' | 'sealed'; id: string; bytes: number; sha256: string }
export interface CaseDump { schema: 1; id: string; revision: number; level: Level; tables: Record<string, { columns: string[]; rows: Cell[][] }>; files: DumpFile[] }

const DOCS = 'document_id IN (SELECT id FROM document WHERE case_id = ?)', USES = `use_id IN (SELECT id FROM statement_use WHERE ${DOCS})`, OWN = 'case_id = ?';
/** In the order in which they are put back. `drop`: numbers that only count rows, and are counted anew. */
export const CASE_TABLES: Readonly<Record<string, { where: string; drop?: string }>> = {
  scenario: { where: 'id IN (SELECT scenario_id FROM case_ WHERE id = ?)' }, case_: { where: 'id = ?' }, case_revision: { where: OWN }, file: { where: OWN, drop: 'bytes' }, stored_file: { where: `${OWN} AND state = 'ready'` },
  document: { where: OWN }, document_line: { where: DOCS }, read_claim: { where: DOCS }, missing_text: { where: OWN }, fact: { where: OWN }, evaluation: { where: OWN },
  statement_use: { where: DOCS }, use_link: { where: USES }, link_decision: { where: USES, drop: 'seq' }, question_asked: { where: OWN, drop: 'seq' },
  passage: { where: OWN }, passage_place: { where: DOCS }, applied_event: { where: OWN }, passage_review: { where: 'passage_id IN (SELECT id FROM passage WHERE case_id = ?)' }, edit_decision: { where: USES, drop: 'seq' },
  watch: { where: OWN }, gap_read: { where: OWN }, skipped_event: { where: OWN }, alert: { where: OWN }, supplied_source: { where: OWN }, supplied_version: { where: 'source_id IN (SELECT id FROM supplied_source WHERE case_id = ?)' },
  office_draft: { where: OWN }, approval: { where: OWN }, approval_end: { where: 'approval_id IN (SELECT id FROM approval WHERE case_id = ?)' }, attempt: { where: OWN }, receipt: { where: OWN }, handoff: { where: OWN }, reply: { where: OWN },
  plan_step: { where: OWN }, plan_fact: { where: OWN }, plan_goal: { where: OWN }, restored_note: { where: OWN },
};
/** Settings of this phone, unfinished drafts, lists of work for this phone, and what this phone knows about its own backup. */
export const NOT_IN_A_CASE = ['setting', 'staging', 'staged_page', 'file_removal', 'deletion', 'evaluated', 'backup_checkpoint', 'backup_base'] as const;

/** The text of a document as the app reads it: its lines, one below the other. */
const joined = (lines: readonly { text: string | null }[]) => lines.map((l) => l.text ?? '').join('\n');

export async function dumpCase(db: Db, id: string, level: Level, digest: Digest): Promise<CaseDump | null> {
  const row = (await db.all<{ revision: number }>('SELECT revision FROM case_ WHERE id = ?', id))[0];
  if (!row) return null;
  const tables = new Map<string, Row[]>();
  for (const [name, { where, drop }] of Object.entries(CASE_TABLES)) {
    const columns = (await db.all<{ name: string }>(`PRAGMA table_info(${name})`)).map((c) => c.name).filter((c) => c !== drop);
    // The original order matters: the newest approval, for example, is the last one written.
    tables.set(name, (await db.all(`SELECT ${columns.join()} FROM ${name} WHERE ${where} ORDER BY rowid`, id)).map((r) => ({ ...r })));
  }
  const files: DumpFile[] = [];
  if (level === 'originals') {
    for (const f of await db.all<{ id: string; bytes: number; sha256: string }>('SELECT id, length(bytes) AS bytes, sha256 FROM file WHERE case_id = ? ORDER BY rowid', id)) files.push({ place: 'office', ...f });
    for (const f of tables.get('stored_file')!) files.push({ place: 'sealed', id: f['id'] as string, bytes: f['bytes'] as number, sha256: f['sha256'] as string });
  } else {
    tables.set('file', []); tables.set('stored_file', []);
    for (const d of tables.get('document')!) { d['file_id'] = null; d['office_file_id'] = null; }
    for (const v of tables.get('supplied_version')!) v['file_id'] = null;
  }
  if (level === 'index') await withoutWords(tables, id, digest);
  return {
    schema: 1, id, revision: row.revision, level, files,
    tables: Object.fromEntries([...tables].filter(([, rows]) => rows.length).map(([name, rows]) => { const columns = Object.keys(rows[0]!); return [name, { columns, rows: rows.map((r) => columns.map((c) => r[c] as Cell)) }]; })),
  };
}

/** Takes the words of the papers out and writes down which text is missing. The public notices are the same for everybody and stay. */
async function withoutWords(tables: Map<string, Row[]>, id: string, digest: Digest): Promise<void> {
  const missing = tables.get('missing_text')!, known = new Set(missing.map((m) => m['id'])), miss = (what: string, place: string, sha256: string) => { if (!known.has(what)) missing.push({ id: what, case_id: id, place, sha256 }); };
  const lines = new Map<string, Row[]>();
  for (const l of tables.get('document_line')!) { const of = l['document_id'] as string; const list = lines.get(of); if (list) list.push(l); else lines.set(of, [l]); }
  for (const d of tables.get('document')!) {
    if (d['kind'] !== 'text' || d['content_of'] !== null) continue;
    const own = lines.get(d['id'] as string) ?? [];
    // The words of a photographed page cannot be typed in again exactly, so nothing is promised for it.
    miss(d['id'] as string, 'document', d['page_id'] === null ? await digest(joined(own.map((l) => ({ text: l['text'] as string | null })))) : '');
    for (const l of own) { l['text'] = null; l['state'] = 'unread'; l['detail'] = null; }
  }
  for (const v of tables.get('supplied_version')!) { const what = `${v['source_id']}#${v['number']}`; miss(what, 'source', await digest(v['text'] as string)); v['text'] = ''; }
}

/** Current texts of a case that were left out of the backup it came from. Older versions do not count: nothing is worked out from them. */
export const MISSING = `SELECT count(*) AS n FROM missing_text m WHERE m.case_id = ? AND (m.id IN (SELECT id FROM document WHERE case_id = m.case_id AND until IS NULL UNION SELECT content_of FROM document WHERE case_id = m.case_id AND until IS NULL)
  OR m.id IN (SELECT v.source_id || '#' || v.number FROM supplied_version v JOIN supplied_source s ON s.id = v.source_id WHERE s.case_id = m.case_id AND s.removed IS NULL))`;
export async function missingTexts(db: Db, id: string): Promise<number> { return Number((await db.all<{ n: number }>(MISSING, id))[0]!.n); }

/** Gives back every missing text of the case that has exactly these words. */
export async function giveBack(tx: Db, id: string, text: string, digest: Digest): Promise<'done' | 'some-left' | 'other-text'> {
  const found = await tx.all<{ id: string; place: string }>("SELECT id, place FROM missing_text WHERE case_id = ? AND sha256 <> '' AND sha256 = ?", id, await digest(text));
  if (!found.length) return 'other-text';
  for (const m of found) {
    if (m.place === 'source') { const at = m.id.lastIndexOf('#'); await tx.run('UPDATE supplied_version SET text = ? WHERE source_id = ? AND number = ?', text, m.id.slice(0, at), Number(m.id.slice(at + 1))); }
    else for (const [i, line] of (await tx.all<{ line: number }>('SELECT line FROM document_line WHERE document_id = ? ORDER BY line', m.id)).entries()) await tx.run("UPDATE document_line SET text = ?, state = 'read' WHERE document_id = ? AND line = ?", text.split('\n')[i]!, m.id, line.line);
    await tx.run('DELETE FROM missing_text WHERE id = ?', m.id);
  }
  return (await missingTexts(tx, id)) ? 'some-left' : 'done';
}

/** `cutoff`: when the backup was made. `files`: the bytes of the Office files, by ID. The sealed files are on the disk before this is called. */
export interface PutOptions { cutoff: string; files: ReadonlyMap<string, Uint8Array> }

/** Writes one case. The caller makes sure that it is not here, and that all of it is one transaction. */
export async function putCase(tx: Db, d: CaseDump, o: PutOptions, at: string): Promise<void> {
  if (d.schema !== 1 || d.tables['case_']?.rows.length !== 1 || Object.keys(d.tables).some((t) => !Object.hasOwn(CASE_TABLES, t))) throw new StoreError('newer-database');
  // Texts and their versions name each other. All of it is checked at the end of the transaction instead of row by row.
  await tx.exec('PRAGMA defer_foreign_keys = ON');
  for (const name of Object.keys(CASE_TABLES)) {
    const t = d.tables[name];
    if (!t) continue;
    const known = new Set((await tx.all<{ name: string }>(`PRAGMA table_info(${name})`)).map((c) => c.name));
    if (t.columns.some((c) => !known.has(c))) throw new StoreError('newer-database');
    const columns = name === 'file' ? [...t.columns, 'bytes'] : t.columns, id = t.columns.indexOf('id');
    for (const row of t.rows) {
      const values: Param[] = [...row];
      if (name === 'file') { const bytes = o.files.get(row[id] as string); if (!bytes) throw new Error('an original file is missing'); values.push(bytes); }
      await tx.run(`INSERT ${name === 'scenario' ? 'OR IGNORE ' : ''}INTO ${name} (${columns.join()}) VALUES (${columns.map(() => '?').join()})`, ...values);
    }
  }
  if ((await tx.all('SELECT 1 AS n FROM case_ WHERE id = ?', d.id)).length !== 1) throw new StoreError('broken-link');
  // An approval was given on another phone, for what was true there.
  await tx.run("INSERT INTO approval_end (approval_id, reason, ended_at) SELECT id, 'restored', ? FROM approval WHERE case_id = ? AND id NOT IN (SELECT approval_id FROM approval_end)", at, d.id);
  // What was sent after the backup is not in it. Only a case that can send something has to ask.
  await tx.run("INSERT INTO restored_note (case_id, cutoff) SELECT id, ? FROM case_ WHERE id = ? AND kind = 'du' ON CONFLICT (case_id) DO UPDATE SET cutoff = excluded.cutoff, said_at = NULL", o.cutoff, d.id);
}

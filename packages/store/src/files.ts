/**
 * Rows for the sealed files of a draft or a case, the pages of a draft, and the list of files that must be wiped.
 * The files themselves are written by native code. Here is only what the database must know so that the two cannot drift apart.
 */
import type { PageTransform, RawPage } from '@unfoldit/core';
import type { Db } from './db.ts';

/** What the user chose to keep: the original files, only the pictures of the pages, or only the words. */
export type Keep = 'original' | 'pages' | 'words';
export interface StoredFile { id: string; kind: 'original' | 'page'; mime: string; bytes: number; sha256: string; pageId: string | null }
export interface StagedPage { pageId: string; position: number; reading: number; transform: PageTransform; fileId: string | null; filePage: number; state: 'waiting' | 'read' | 'problem'; raw: RawPage | null; failed: number }
/** What the work was started for. Compared inside the same transaction that writes. */
export interface CaptureToken { stagingId: string; generation: number; pageId: string; reading: number }
/**
 * `add` puts a page at the end. `order` lists the pages in their new order, and pages it leaves out follow in their old order.
 * `add` and `retake` name the file and the page of it (a retake is page 1 unless said). A new crop or turn, a retake with a new file and a removal start the page again, and make work that is still running stale.
 */
export type PageChange = { add: string; transform?: PageTransform; fileId?: string; filePage?: number } | { order: string[] } | { remove: string } | { pageId: string; transform: PageTransform } | { retake: string; fileId: string; filePage?: number };

export const NO_TURN: PageTransform = { turn: 0, corners: null };
type RawStaged = Omit<StagedPage, 'transform' | 'raw'> & { transform: string; raw: string | null };
const staged = (r: RawStaged): StagedPage => ({ ...r, transform: JSON.parse(r.transform) as PageTransform, raw: r.raw === null ? null : (JSON.parse(r.raw) as RawPage) });
const generationOf = async (tx: Db, stagingId: string) => (await tx.all<{ generation: number }>('SELECT generation FROM staging WHERE id = ?', stagingId))[0]?.generation ?? 0;

/** A file starts as `writing`, so a crash between the file and its row leaves something the sweep can find. */
export async function beginFile(db: Db, owner: { stagingId: string }, f: Pick<StoredFile, 'id' | 'kind' | 'mime' | 'pageId'>, at: string): Promise<void> {
  await db.transaction(async (tx) => {
    // An ID that is waiting to be wiped may still have bytes on the disk, and the wipe would take the new file with it.
    if ((await tx.all('SELECT 1 AS n FROM file_removal WHERE id = ?', f.id)).length) throw new Error('that file ID is on the removal list');
    await tx.run("INSERT INTO stored_file (id, staging_id, kind, mime, page_id, state, created_at) VALUES (?,?,?,?,?,'writing',?)", f.id, owner.stagingId, f.kind, f.mime, f.pageId, at);
  });
}
/** False when the owner is gone in the meantime. The file is then on the removal list already, and the caller wipes it. */
export async function fileReady(db: Db, f: StoredFile): Promise<boolean> {
  if (await db.run("UPDATE stored_file SET state = 'ready', bytes = ?, sha256 = ? WHERE id = ? AND state = 'writing'", f.bytes, f.sha256, f.id)) return true;
  const now = (await db.all<{ sha256: string | null; bytes: number | null }>("SELECT sha256, bytes FROM stored_file WHERE id = ? AND state = 'ready'", f.id))[0];
  return now?.sha256 === f.sha256 && now.bytes === f.bytes;
}
export async function filesOf(db: Db, caseId: string): Promise<StoredFile[]> {
  return db.all<StoredFile & Record<string, never>>("SELECT id, kind, mime, bytes, sha256, page_id AS pageId FROM stored_file WHERE case_id = ? AND state = 'ready' ORDER BY rowid", caseId);
}
export async function removals(db: Db): Promise<string[]> { return (await db.all<{ id: string }>('SELECT id FROM file_removal ORDER BY asked_at, id')).map((r) => r.id); }
/** The files are gone from the disk. */
export async function removed(db: Db, ids: readonly string[]): Promise<void> { for (const id of ids) await db.run('DELETE FROM file_removal WHERE id = ?', id); }

export async function stagedPages(db: Db, stagingId: string): Promise<{ generation: number; pages: StagedPage[] }> {
  return db.transaction(async (tx) => ({
    generation: await generationOf(tx, stagingId),
    pages: (await tx.all<RawStaged>('SELECT page_id AS pageId, position, reading, transform, file_id AS fileId, file_page AS filePage, state, raw, failed FROM staged_page WHERE staging_id = ? ORDER BY position', stagingId)).map(staged),
  }));
}

/** The file goes on the removal list (by the trigger) when no page of the draft names it any more. */
async function freeIfUnused(tx: Db, stagingId: string, fileId: string | null): Promise<void> {
  if (fileId) await tx.run('DELETE FROM stored_file WHERE id = ? AND staging_id = ? AND id NOT IN (SELECT file_id FROM staged_page WHERE staging_id = ? AND file_id IS NOT NULL)', fileId, stagingId, stagingId);
}

/** Gives the generation after the change, and 0 when the draft is gone. */
export function changePages(db: Db, stagingId: string, change: PageChange): Promise<number> {
  return db.transaction(async (tx) => {
    if (!(await generationOf(tx, stagingId))) return 0;
    const bump = () => tx.run('UPDATE staging SET generation = generation + 1 WHERE id = ?', stagingId);
    const again = (pageId: string, transform: PageTransform | null) => tx.run("UPDATE staged_page SET reading = reading + 1, state = 'waiting', raw = NULL, failed = 0, transform = COALESCE(?, transform) WHERE staging_id = ? AND page_id = ?", transform === null ? null : JSON.stringify(transform), stagingId, pageId);
    if ('add' in change) {
      const next = (await tx.all<{ n: number }>('SELECT COALESCE(max(position) + 1, 0) AS n FROM staged_page WHERE staging_id = ?', stagingId))[0]!.n;
      if (change.fileId !== undefined && !(await tx.all('SELECT 1 AS n FROM stored_file WHERE id = ? AND staging_id = ?', change.fileId, stagingId)).length) throw new Error('a page names a file that is not of this draft');
      await tx.run("INSERT OR IGNORE INTO staged_page (staging_id, page_id, position, reading, transform, file_id, file_page, state) VALUES (?,?,?,1,?,?,?,'waiting')", stagingId, change.add, next, JSON.stringify(change.transform ?? NO_TURN), change.fileId ?? null, change.filePage ?? 1);
    } else if ('order' in change) {
      const now = (await tx.all<{ pageId: string }>('SELECT page_id AS pageId FROM staged_page WHERE staging_id = ? ORDER BY position', stagingId)).map((r) => r.pageId);
      const first = change.order.filter((p, i) => now.includes(p) && change.order.indexOf(p) === i), all = [...first, ...now.filter((p) => !first.includes(p))];
      for (const [i, p] of all.entries()) await tx.run('UPDATE staged_page SET position = ? WHERE staging_id = ? AND page_id = ?', i, stagingId, p);
    } else if ('remove' in change) {
      const own = (await tx.all<{ fileId: string | null }>('SELECT file_id AS fileId FROM staged_page WHERE staging_id = ? AND page_id = ?', stagingId, change.remove))[0]?.fileId ?? null;
      if (!(await tx.run('DELETE FROM staged_page WHERE staging_id = ? AND page_id = ?', stagingId, change.remove))) return generationOf(tx, stagingId);
      await tx.run('DELETE FROM stored_file WHERE staging_id = ? AND page_id = ?', stagingId, change.remove);
      await freeIfUnused(tx, stagingId, own);
      for (const [i, r] of (await tx.all<{ pageId: string }>('SELECT page_id AS pageId FROM staged_page WHERE staging_id = ? ORDER BY position', stagingId)).entries()) await tx.run('UPDATE staged_page SET position = ? WHERE staging_id = ? AND page_id = ?', i, stagingId, r.pageId);
      await bump();
    } else if ('retake' in change) {
      const file = (await tx.all<{ kind: string }>('SELECT kind FROM stored_file WHERE id = ? AND staging_id = ?', change.fileId, stagingId))[0];
      const old = (await tx.all<{ fileId: string | null }>('SELECT file_id AS fileId FROM staged_page WHERE staging_id = ? AND page_id = ?', stagingId, change.retake))[0]?.fileId ?? null;
      if (!file || !(await again(change.retake, NO_TURN))) return generationOf(tx, stagingId);
      await tx.run('UPDATE staged_page SET file_id = ?, file_page = ? WHERE staging_id = ? AND page_id = ?', change.fileId, change.filePage ?? 1, stagingId, change.retake);
      // The older picture of this page is of no use any more, unless another page still needs it.
      await tx.run('UPDATE stored_file SET page_id = ? WHERE id = ? AND page_id IS NULL AND kind = ?', change.retake, change.fileId, 'page');
      const older = (await tx.all<{ id: string }>('SELECT id FROM stored_file WHERE staging_id = ? AND page_id = ? AND kind = ? AND id <> ?', stagingId, change.retake, file.kind, change.fileId)).map((r) => r.id);
      for (const id of [old, ...older]) if (id !== change.fileId) await freeIfUnused(tx, stagingId, id);
      await bump();
    } else {
      if (!(await again(change.pageId, change.transform))) return generationOf(tx, stagingId);
      await bump();
    }
    return generationOf(tx, stagingId);
  });
}

/**
 * Writes what was read, but only if the page, the reading and the generation are still those the work was started for.
 * The check and the write are one transaction, so a crop that comes in between can never be overwritten by an older result.
 */
export function savePage(db: Db, t: CaptureToken, state: 'read' | 'problem', raw: RawPage | null): Promise<'saved' | 'stale'> {
  return db.transaction(async (tx) => {
    if ((await generationOf(tx, t.stagingId)) !== t.generation) return 'stale';
    if (raw && (raw.pageId !== t.pageId || raw.reading !== t.reading)) return 'stale';
    const changed = await tx.run('UPDATE staged_page SET state = ?, raw = ?, failed = failed + ? WHERE staging_id = ? AND page_id = ? AND reading = ?', state, raw === null ? null : JSON.stringify(raw), state === 'problem' ? 1 : 0, t.stagingId, t.pageId, t.reading);
    return changed ? 'saved' : 'stale';
  });
}

/**
 * The draft becomes the case. Ready files go to the case, as far as `keep` says. The rest stays with the draft, which is deleted next,
 * and its cascade puts them on the removal list. Run this before the draft row goes, never after: the cascade would take the files with it.
 */
export async function adoptFiles(tx: Db, stagingId: string, caseId: string, keep: Keep): Promise<void> {
  const kinds = { original: ["'original'", "'page'"], pages: ["'page'"], words: [] }[keep];
  if (kinds.length) await tx.run(`UPDATE stored_file SET case_id = ?, staging_id = NULL WHERE staging_id = ? AND state = 'ready' AND kind IN (${kinds.join()})`, caseId, stagingId);
}

/** Between the native side that holds the files and the vault that knows about them. A file's row is written before its bytes, and finished after. */
import { createJob, readDocument, type PageTransform, type RawPage } from '@unfoldit/core';
import type { Goal, Keep, StagedPage, StoredFile, Vault } from '@unfoldit/store';
import native, { type Refused } from '../modules/vault/src/capture';
import { newDocumentCase } from './case/document';
import { LIMITS, ReadingJob, mayStart } from './capture-core';
import { localDay, newId, session } from './session';
import { createUnlessCancelled } from './session-core';

/** What a draft of a paper says about itself. Its pages and files are in tables of their own. */
export interface PaperDraft { paper: true; goal: Goal; text?: undefined }
export const isPaper = (payload: unknown): payload is PaperDraft => typeof payload === 'object' && payload !== null && (payload as { paper?: unknown }).paper === true;

/** Wipes the files that no case and no draft names any more. What cannot be deleted now is tried again after the next unlock. */
export async function sweep(vault: Vault): Promise<void> {
  const ids = await vault.removals();
  if (ids.length) await vault.removed(await native.removeFiles(ids));
}

/** Everything that was picked, photographed or shared becomes pages at the end of the draft. Gives the reason for the last thing that was refused. */
export async function bring(stagingId: string, picked: readonly string[]): Promise<Refused | null> {
  let refused: Refused | null = null;
  for (const id of picked) {
    const item = native.shares().find((s) => s.picked === id);
    if (!item || item.kind === 'text') continue;
    if (!mayStart(native.resources().freeBytes, item.bytes).ok) { refused = 'low-space'; break; }
    const have = (await session.run((v) => v.stagedPages(stagingId))).pages.length;
    const fileId = newId();
    await session.run((v) => v.beginFile({ stagingId }, { id: fileId, kind: 'original', mime: item.mime, pageId: null }));
    const made = await native.seal(id, fileId);
    if (!made.ok) { await native.letGo(id); if (made.why !== 'cancelled') refused = made.why; continue; }
    // A lock in the middle leaves the file to the sweep, because its row never became ready.
    if (!(await session.run((v) => v.fileReady(made.file)))) { await native.removeFiles([fileId]); continue; }
    if (have + made.pages > LIMITS.casePages) { refused = 'too-many-pages'; continue; }
    for (let p = 1; p <= made.pages; p++) await session.run((v) => v.changePages(stagingId, { add: newId(), fileId, filePage: p }));
  }
  return refused;
}
/** A better photo in place of one page. */
export async function retake(stagingId: string, pageId: string, picked: string): Promise<Refused | null> {
  const fileId = newId();
  await session.run((v) => v.beginFile({ stagingId }, { id: fileId, kind: 'original', mime: 'image/jpeg', pageId: null }));
  const made = await native.seal(picked, fileId);
  if (!made.ok) { await native.letGo(picked); return made.why === 'cancelled' ? null : made.why; }
  await session.run((v) => v.fileReady(made.file));
  await session.run((v) => v.changePages(stagingId, { retake: pageId, fileId }));
  await session.run(sweep);
  return null;
}

/** `better` gives a second reading of a page after the user's yes. If it does not come, the phone's own reading stays. */
export type Better = (fileId: string, page: number, raw: RawPage) => Promise<RawPage>;
export function readingJob(vault: Vault, stagingId: string, better: Better | null = null): ReadingJob {
  const job = createJob({
    id: newId(), trigger: 'user', request: 'add-document', caseRevision: '0', sourceVersions: {}, permission: true, permissionEpoch: 0,
    versions: { model: 'mlkit-text-16.0.1', schema: '1', rules: '1' }, limits: { pages: LIMITS.casePages, steps: 200, seconds: 600 },
  });
  if ('error' in job) throw new Error(job.error);
  return new ReadingJob({ recognise: better ? async (file, page, token, transform) => better(file, page, await native.recognise(file, page, token, transform)) : native.recognise, resources: native.resources }, vault, job, stagingId);
}

/** A page that could not be read stays in the paper as a page with nothing on it, so nobody thinks the paper is shorter. */
const nothing = (p: StagedPage): RawPage => ({
  pageId: p.pageId, reading: p.reading, transform: p.transform, width: 1, height: 1, latin: { state: 'failed' }, devanagari: { state: 'failed' }, hidden: { state: 'not-available' },
  measures: { sharpness: 1000, glare: 0, dark: 0, textHeight: null, tiles: { columns: 1, rows: 1, light: [1], ink: [0] } },
});

/** Stands for "already cropped": the kept picture is the cropped one, and the places of the lines no longer fit on it. */
const CROPPED: PageTransform = { turn: 0, corners: [[0, 0], [1, 0], [1, 1], [0, 1]] };
export const showAs = (t: PageTransform): PageTransform => (t.corners && !CROPPED.corners!.every((c, i) => c[0] === t.corners![i]![0] && c[1] === t.corners![i]![1]) ? { turn: t.turn, corners: null } : t);

export async function savePaper(stagingId: string, goal: Goal, keep: Keep, cancelled: () => boolean): Promise<{ id: string } | null> {
  const { pages } = await session.run((v) => v.stagedPages(stagingId));
  const files: StoredFile[] = [], transforms: Record<string, PageTransform> = {};
  for (const p of pages) {
    transforms[p.pageId] = p.transform;
    if (keep !== 'pages' || !p.fileId) continue;
    const id = newId();
    await session.run((v) => v.beginFile({ stagingId }, { id, kind: 'page', mime: 'image/jpeg', pageId: p.pageId }));
    const file = await native.renderKept(p.fileId, p.filePage, p.transform, id, p.pageId);
    await session.run((v) => v.fileReady(file));
    files.push(file); transforms[p.pageId] = p.transform.corners ? CROPPED : { turn: 0, corners: null };
  }
  const read = readDocument({ pages: pages.map((p) => p.raw ?? nothing(p)), typed: [], checkedOn: localDay(Date.now()) });
  const id = newId(), made = newDocumentCase({ id, goal, title: '', stagingId, read, files, keep, transforms });
  const documents = keep === 'original' ? made.documents.map((d) => { const p = pages.find((x) => x.pageId === d.pageId); return p ? { ...d, fileId: p.fileId, filePage: p.filePage } : d; }) : made.documents;
  const r = await createUnlessCancelled(session, { ...made, documents }, cancelled);
  await session.run(sweep);
  return r === 'saved' ? { id } : null;
}

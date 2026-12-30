/** Saving a copy outside the app. While Android's window is open the app may lock, so nothing of the text waits here: only which case and version, and that a place was chosen. */
import { StoreError, type OpenCase, type SavedDocument } from '@unfoldit/store';
import native from '../modules/vault/src';
import { textOf } from './case/build';
import { copyName, isAsMeant, planCopy, type Copy } from './case/files';
import { listOfChanges } from './case/list';
import { readable } from './case/readable';
import { translate, type Language } from './i18n';
import { session } from './session';
import { repack, unpack } from './office';

export type ExportResult = 'verified' | 'unverified' | 'failed' | 'cancelled' | 'locked' | 'changed';
export type ExportKind = 'text' | 'file' | 'list';
let pending: { caseId: string; revision: number; what: ExportKind; language: Language } | null = null;
/** A place was chosen, but the app locked before anything was written. */
export const waitingExport = (): string | null => pending?.caseId ?? null;
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** What the copy of a file would hold, worked out from the original in the vault and the text as it is now. */
export async function prepareCopy(c: OpenCase): Promise<{ copy: Copy; first: SavedDocument; bytes: Uint8Array } | null> {
  const id = c.documents[0]?.fileId, file = id ? await session.run((v) => v.file(id)) : null;
  if (!file) return null;
  const first = (await session.run((v) => v.documentsAt(c.id, 1)))[0]!, open = file.format === 'docx' ? await unpack(file.bytes) : null;
  return { copy: planCopy(file.format, open?.ok ? open.value : null, textOf([first]), textOf(c.documents), new Date().toISOString().replace(/\.\d+Z$/, 'Z')), first, bytes: file.bytes };
}
export async function saveCopy(c: OpenCase, what: ExportKind, language: Language): Promise<ExportResult> {
  if (c.form === 'document') throw new Error('export cannot be used on a document case');
  await dropExport();
  const name = c.files.find((f) => f.id === c.documents[0]?.fileId)?.name ?? '';
  if (!(await (what === 'file' ? native.choosePlace(copyName({ name }), DOCX) : native.choosePlace(what === 'list' ? `UnfoldIt ${translate(language, 'copy.listName')}.txt` : 'UnfoldIt copy.txt', 'text/plain')))) return 'cancelled';
  pending = { caseId: c.id, revision: c.revision, what, language };
  return finishExport();
}
/** Used once. A second copy always needs a new choice by the user. */
export async function finishExport(): Promise<ExportResult> {
  const p = pending;
  if (!p) return 'cancelled';
  if (session.phase.at !== 'open' || session.phase.mustProtect) return 'locked';
  let write: (() => ReturnType<typeof native.writeCopy>) | null = null;
  try {
    const c = await session.run((v) => v.openCase(p.caseId));
    if (pending !== p) return 'cancelled';
    if (!c || c.revision !== p.revision || c.form === 'document') { await dropExport(); return 'changed'; }
    if (p.what === 'text') { const text = textOf(c.documents); write = () => native.writeCopy(text); }
    else {
      const made = await prepareCopy(c), name = c.files.find((f) => f.id === c.documents[0]?.fileId)?.name ?? '';
      if (made && p.what === 'list') { const text = listOfChanges(name, made.first, made.copy.left, p.language); write = () => native.writeCopy(text); }
      else if (made?.copy.xml) {
        // Packed, opened again and read, before a single byte leaves the app.
        const packed = await repack(made.bytes, made.copy.xml), again = packed.ok ? await unpack(packed.value) : null;
        if (packed.ok && again?.ok && isAsMeant(again.value, made.copy)) write = () => native.writeFile(packed.value);
      }
    }
  } catch { return 'locked'; }
  if (pending !== p) return 'cancelled';
  if (!write) { await dropExport(); return 'failed'; }
  pending = null;
  const r = await write();
  return r === 'no-place' ? 'failed' : r;
}
// Everything, as one readable file. Only that it was asked for is remembered while Android asks for the place.
let all: Language | null = null;
export const waitingAll = () => all !== null;
export async function exportAll(language: Language): Promise<ExportResult> {
  await dropExport(); all = null;
  if (!(await native.choosePlace('UnfoldIt.json', 'application/json'))) return 'cancelled';
  all = language;
  return finishAll();
}
export async function finishAll(): Promise<ExportResult> {
  if (!all) return 'cancelled';
  if (session.phase.at !== 'open' || session.phase.mustProtect) return 'locked';
  let whole: string;
  try { whole = JSON.stringify(await session.run((v) => readable(v, new Date().toISOString(), async (t) => (await native.digestText(t)).sha256)), null, 1); } catch (e) { if (e instanceof StoreError && e.reason === 'closed') return 'locked'; all = null; await dropExport(); return 'failed'; }
  all = null;
  const r = await native.writeCopy(whole);
  return r === 'no-place' ? 'failed' : r;
}
export async function dropExport(): Promise<void> { pending = null; await native.dropPlace(); }

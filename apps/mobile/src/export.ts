/** Saving a copy outside the app. While Android's window is open the app may lock, so nothing of the text waits here: only which case and version, and that a place was chosen. */
import native from '../modules/vault/src';
import { textOf } from './case/build';
import { session } from './session';

export type ExportResult = 'verified' | 'unverified' | 'failed' | 'cancelled' | 'locked' | 'changed';
let pending: { caseId: string; revision: number } | null = null;
/** A place was chosen, but the app locked before anything was written. */
export const waitingExport = (): string | null => pending?.caseId ?? null;

export async function saveCopy(caseId: string, revision: number): Promise<ExportResult> {
  if ((await session.run((v) => v.formOf(caseId))) === 'document') throw new Error('export cannot be used on a document case');
  await dropExport();
  if (!(await native.choosePlace('UnfoldIt copy.txt'))) return 'cancelled';
  pending = { caseId, revision };
  return finishExport();
}
/** Used once. A second copy always needs a new choice by the user. */
export async function finishExport(): Promise<ExportResult> {
  const p = pending;
  if (!p) return 'cancelled';
  if (session.phase.at !== 'open' || session.phase.mustProtect) return 'locked';
  let c;
  try { c = await session.run((v) => v.openCase(p.caseId)); } catch { return 'locked'; }
  if (pending !== p) return 'cancelled';
  if (c?.form === 'document') { await dropExport(); throw new Error('export cannot be used on a document case'); }
  if (!c || c.revision !== p.revision) { await dropExport(); return 'changed'; }
  pending = null;
  const r = await native.writeCopy(textOf(c.documents));
  return r === 'no-place' ? 'failed' : r;
}
export async function dropExport(): Promise<void> { pending = null; await native.dropPlace(); }

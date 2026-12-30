/** Choosing a file. Android's own window may lock the app, so only what the file is for waits here, never anything of its content. */
import native from '../modules/office/src';
import vault from '../modules/vault/src';
import { readFile, type FileProblem, type ReadFile } from './case/files';
import type { FromFile } from './case/text';
import { newId } from './session';

export type Purpose = { for: 'case' } | { for: 'source'; caseId: string; sourceId?: string } | { for: 'paper'; caseId: string; side: 'a' | 'b' } | { for: 'pair'; pair: 'promise' | 'invoice' | 'checklist' };
let purpose: Purpose | null = null;
/** True when a file was chosen. It is read by `takeFile`, by whatever screen is there then. */
export async function chooseFile(p: Purpose): Promise<boolean> { purpose = p; const chosen = await native.pick(); if (!chosen) purpose = null; return chosen; }
/** What the file that still waits is for. */
export const waitingFile = (): Purpose | null => (native.waiting() ? purpose : null);
export function dropFile(): void { purpose = null; native.drop(); }
export const unpack = (bytes: Uint8Array) => native.unpack(bytes);
export const repack = (bytes: Uint8Array, xml: Record<string, string>) => native.repack(bytes, xml);

export interface Taken { read: ReadFile; from: FromFile }
export async function takeFile(): Promise<{ ok: true; value: Taken } | { ok: false; problem: FileProblem }> {
  const name = native.chosenName() || 'file', bytes = await native.take();
  purpose = null;
  if (!bytes.ok) return { ok: false, problem: bytes.failure };
  const r = await readFile(name, bytes.value, unpack);
  if (!r.ok) return r;
  return { ok: true, value: { read: r.file, from: { file: { id: newId(), name, format: r.file.format, bytes: bytes.value, sha256: await vault.digestBytes(bytes.value) }, boxes: r.file.boxes, unread: r.file.unread } } };
}

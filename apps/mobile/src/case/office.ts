/** The question to the office: a first draft written by code, what may go with it, and the simulated send. Nothing here can really send. */
import { SAMPLE_OFFICE, SUBJECT, checkApproval, type Approval, type Attachment, type Attempt, type Ended, type OfficeContent, type Receipt } from '@unfoldit/core';
import type { OfficeState, OpenCase, Vault } from '@unfoldit/store';
import type { Updates } from '../updates-core.ts';
import { factsOf } from './build.ts';
import { COVERED_ID, page } from './example.ts';

/** Made up. The notice names no address for this question, only "their respective departments". */
export const SAMPLE_RECIPIENT = 'Sample department office (made up)';
export const contactLine = (): string => { const p = page(COVERED_ID, false); return p.lines.filter((l) => p.fields['contact']!.includes(l.line)).map((l) => l.text).join(' '); };
export type FileDigest = (asset: string) => Promise<string>;
export const FILE_NAME = '2026-12-15 notice.pdf';
/** The file as it is now. Its digest is taken from its bytes each time. */
export const fileNow = async (digest: FileDigest): Promise<Attachment> => ({ id: COVERED_ID, name: FILE_NAME, digest: await digest(page(COVERED_ID, false).asset) });

const say = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m! - 1]} ${y}`; };
/** In English, from the case. It holds nothing about the user, and a covered date stays covered. */
const refuseDocument = (c: { form?: string }, fn: string): void => {
  if (c.form === 'document') throw new Error(`${fn} cannot be used on a document case`);
};
export function firstDraft(c: OpenCase): string {
  refuseDocument(c, 'firstDraft');
  const f = factsOf(c), moved = f.moved.at(-1), date = moved ? String(moved.fields['lastAdmissionDate']!.value.value) : f.covered ? null : '2026-12-20';
  return [
    'Dear Sir or Madam,', '',
    `The notice of ${say(moved?.issued ?? '2026-12-15')} says that the last date of admission to the Ph.D. Programme (Phase I) was extended for a few departments${date ? `, to ${say(date)}` : '. The new date cannot be read in my copy'}. It does not name these departments.`, '',
    'Could you please send me the official list of the departments that are covered, or tell me where it is published?', '',
    'Thank you.',
  ].join('\n');
}
export async function newContent(c: OpenCase, digest: FileDigest): Promise<OfficeContent> {
  refuseDocument(c, 'newContent');
  // A case with a covered page never attaches the clear one by itself.
  return { recipient: SAMPLE_RECIPIENT, text: firstDraft(c), attachments: factsOf(c).covered ? [] : [await fileNow(digest)], revealed: false };
}
/** Turning the file on or off is a new permission. For a covered case it also needs the user to have opened the clear page. */
export async function withFile(c: OpenCase, now: OfficeContent, on: boolean, revealed: boolean, digest: FileDigest): Promise<OfficeContent | null> {
  refuseDocument(c, 'withFile');
  if (on && factsOf(c).covered && !revealed) return null;
  return { ...now, attachments: on ? [await fileNow(digest)] : [], revealed: on && revealed };
}

export const approvalFor = (id: string, c: OpenCase, o: NonNullable<OfficeState['draft']>): Omit<Approval, 'approvedAt' | 'expiresAt'> => {
  refuseDocument(c, 'approvalFor');
  return {
    id, caseId: c.id, revision: c.revision, action: 'ask-office', subject: SUBJECT, recipient: o.recipient, text: o.text, attachments: o.attachments, evidence: c.evaluation.sourceVersions, generation: o.generation, consent: o.consent,
  };
};

export type SendResult = { ok: true; attempt: Attempt } | { ok: false; reason: Ended | 'none' };
/** Updates that wait are taken in first. Then the files are read again, and the check, the use of the approval and the attempt are one save. */
export async function reserveSend(vault: Vault, updates: Updates, caseId: string, attempt: { id: string; reference: string }, digest: FileDigest): Promise<SendResult> {
  if ((await vault.formOf(caseId)) === 'document') throw new Error('reserveSend cannot be used on a document case');
  return updates.afterWaiting(vault, caseId, async () => {
    const before = (await vault.office(caseId)).draft, files = before?.attachments.length ? [await fileNow(digest)] : [];
    return vault.reserve(caseId, attempt, ({ office, revision, evidence, time }) => checkApproval(office.approval!, { case: { id: caseId, revision }, action: 'ask-office', draft: office.draft!, attachments: files, evidence, consent: office.draft!.consent, attempts: office.attempts, time }));
  });
}
/** What the made-up office would answer. */
export const sampleReceipt = (id: string, a: Attempt, at: string): Receipt => ({ id, issuer: SAMPLE_OFFICE, operation: a.id, reference: a.reference, caseId: a.caseId, subject: a.subject, stage: 'received', at });

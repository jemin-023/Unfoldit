/** The question to the office: a first draft written by code, what may go with it, and the simulated send. Nothing here can really send. */
import { SAMPLE_OFFICE, SUBJECT, WEEKENDS, checkApproval, contactsIn, followUpDue, type Approval, type Attachment, type Attempt, type Channel, type CivilDate, type Contact, type Ended, type Handoff, type OfficeAction, type OfficeContent, type Receipt, type Reply } from '@unfoldit/core';
import type { OfficeState, OpenCase, Vault } from '@unfoldit/store';
import type { Updates } from '../updates-core.ts';
import { clockNow } from '../reminders.ts';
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

export const actionOf = (o: Pick<OfficeContent, 'followUpOf'>): OfficeAction => (o.followUpOf ? 'follow-up' : 'ask-office');
export const approvalFor = (id: string, c: OpenCase, o: NonNullable<OfficeState['draft']>): Omit<Approval, 'approvedAt' | 'expiresAt'> => {
  refuseDocument(c, 'approvalFor');
  return {
    id, caseId: c.id, revision: c.revision, action: actionOf(o), subject: SUBJECT, recipient: o.recipient, text: o.text, attachments: o.attachments, evidence: c.evaluation.sourceVersions, generation: o.generation, consent: o.consent,
    channel: o.channel ?? 'simulated', heading: o.heading ?? '', reference: o.reference ?? '',
  };
};

/** Addresses and numbers that the notices of this case print. A made-up notice gives none. */
export const officialContacts = (c: OpenCase): Contact[] => {
  refuseDocument(c, 'officialContacts');
  return contactsIn(page(COVERED_ID, factsOf(c).covered).lines);
};
/** The draft for one way of sending. In the test app no address is ever filled in, so a test cannot reach a real office. */
export function forChannel(c: OpenCase, now: OfficeContent, channel: Channel, o: { testApp: boolean; reference: string }): OfficeContent {
  if (channel === 'simulated') { const { heading: _, reference: __, ...rest } = now; return { ...rest, channel, recipient: SAMPLE_RECIPIENT }; }
  const reference = now.reference || o.reference, known = officialContacts(c).find((x) => x.kind === (channel === 'email' ? 'email' : 'phone'));
  return { ...now, channel, reference, heading: `Question about the Ph.D. admission notice [${reference}]`, recipient: o.testApp ? '' : (known?.value ?? '') };
}
/** One polite second question, about a handoff the user says was sent. */
export function followUpContent(now: OfficeContent, first: Handoff, sentOn: string): OfficeContent {
  const { generation: _, consent: __, ...content } = now as OfficeContent & { generation?: number; consent?: number };
  return {
    ...content, followUpOf: first.id, heading: `Reminder: question about the Ph.D. admission notice [${first.reference}]`,
    text: ['Dear Sir or Madam,', '', `On ${sentOn} I wrote to you (reference ${first.reference}) and asked for the official list of the departments covered by the extended last date of admission.`, '', 'I have not received the list. Could you please send it, or tell me where it is published?', '', 'Thank you.'].join('\n'),
  };
}

/** The day a follow-up is measured against: the next last day of the plan, or the one that just went. Null only when the plan has no date. */
export function followUpDeadline(steps: readonly { state: string; official: CivilDate | null }[], today: CivilDate): CivilDate | null {
  const days = steps.flatMap((s) => (s.official && (s.state === 'open' || s.state === 'done') ? [s.official] : [])).sort();
  return days.find((d) => d >= today) ?? days.at(-1) ?? null;
}

/** The one follow-up: after you say the question was sent, while no reply answers it, and before the deadline is over. */
export function followUpFor(handoffs: readonly Handoff[], replies: readonly Reply[], deadline: CivilDate | null, today: CivilDate): { first: Handoff; on: CivilDate } | null {
  const first = handoffs.find((h) => h.action === 'ask-office' && h.userSaid === 'sent');
  if (!first) return null;
  const on = followUpDue({ sent: clockNow(new Date(first.createdAt)).date, deadline, today, resolved: replies.some((r) => r.label === 'answered'), cancelled: false, made: handoffs.filter((h) => h.action === 'follow-up' && h.userSaid !== 'not-sent').length }, WEEKENDS);
  return on && { first, on };
}

export type SendResult = { ok: true; attempt: Attempt } | { ok: false; reason: Ended | 'none' };
/** Updates that wait are taken in first. Then the files are read again, and the check, the use of the approval and the attempt are one save. */
export async function reserveSend(vault: Vault, updates: Updates, caseId: string, attempt: { id: string; reference: string }, digest: FileDigest): Promise<SendResult> {
  if ((await vault.formOf(caseId)) === 'document') throw new Error('reserveSend cannot be used on a document case');
  return updates.afterWaiting(vault, caseId, async () => {
    const office = await vault.office(caseId);
    // The pretend send is only for the pretend way. An email draft is never "sent" by it.
    if (office.approval && !office.approval.ended && (office.approval.channel ?? 'simulated') !== 'simulated') return { ok: false, reason: 'channel' };
    const before = office.draft, files = before?.attachments.length ? [await fileNow(digest)] : [];
    return vault.reserve(caseId, attempt, ({ office, revision, evidence, time }) => checkApproval(office.approval!, { case: { id: caseId, revision }, action: 'ask-office', draft: office.draft!, attachments: files, evidence, consent: office.draft!.consent, attempts: office.attempts, time }));
  });
}
/** What the made-up office would answer. */
export const sampleReceipt = (id: string, a: Attempt, at: string): Receipt => ({ id, issuer: SAMPLE_OFFICE, operation: a.id, reference: a.reference, caseId: a.caseId, subject: a.subject, stage: 'received', at });

/**
 * The question to an office: one exact approval, one attempt, and receipts that belong to one attempt.
 * Everything here is simulated. Nothing in this file, or anywhere else in the app, can send.
 */
export const APPROVAL_HOURS = 24;
export type OfficeAction = 'ask-office' | 'follow-up';
/** How it leaves the app. Anything saved without it was the simulated send. */
export type Channel = 'simulated' | 'email' | 'dialler';
export const SUBJECT = 'covered-departments-list', SAMPLE_OFFICE = 'unfoldit-sample-office';
export interface Attachment { id: string; name: string; digest: string }
export interface OfficeContent {
  recipient: string; text: string; attachments: Attachment[];
  /** The user looked at the clear page and wants it attached, although this case has it covered. */
  revealed: boolean;
  channel?: Channel;
  /** Set on the one follow-up: the handoff it asks again about. */
  followUpOf?: string;
  /** The subject line, with the reference in it. */
  heading?: string;
  reference?: string;
}
export interface Approval {
  id: string; caseId: string; revision: number; action: OfficeAction; subject: string;
  recipient: string; text: string; attachments: Attachment[];
  /** The version of every paper the case rests on. */
  evidence: Readonly<Record<string, string>>;
  /** Counts of the draft and of the permission to attach. They only go up, so a change that was taken back is still a change. */
  generation: number; consent: number;
  approvedAt: string; expiresAt: string;
  channel?: Channel; heading?: string; reference?: string;
}
export type Ended = 'used' | 'restored' | 'unresolved' | 'expired' | 'clock' | 'channel' | 'recipient' | 'heading' | 'reference' | 'text' | 'attachments' | 'consent' | 'edited' | 'evidence' | 'case' | 'action' | 'replaced' | 'withdrawn';
export interface Attempt { id: string; approvalId: string; caseId: string; subject: string; reference: string; office: 'unknown' | 'arrived'; userSaid: 'arrived' | 'not-arrived' | null; createdAt: string }
export const unresolved = (a: Pick<Attempt, 'office' | 'userSaid'>): boolean => a.office === 'unknown' && a.userSaid === null;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (m: Readonly<Record<string, string>>) => Object.entries(m).sort(([a], [b]) => (a < b ? -1 : 1));

export interface NowState {
  case: { id: string; revision: number }; action: OfficeAction;
  draft: { recipient: string; text: string; attachments: readonly Attachment[]; generation: number; channel?: Channel; heading?: string; reference?: string };
  /** What the files are at this moment, read again and not taken from the draft. */
  attachments: readonly Attachment[];
  evidence: Readonly<Record<string, string>>; consent: number; attempts: readonly Attempt[]; time: string;
  /** Times the draft was given to the user's own app. */
  handoffs?: readonly { approvalId: string; caseId: string; subject: string; userSaid: string | null }[];
}
/** Everything as it stands now against what was approved. The first difference is the reason. */
export function checkApproval(a: Approval, now: NowState): { valid: true } | { valid: false; ended: Ended } {
  const no = (ended: Ended) => ({ valid: false, ended }) as const, time = Date.parse(now.time);
  const handoffs = now.handoffs ?? [];
  if (now.attempts.some((x) => x.approvalId === a.id) || handoffs.some((x) => x.approvalId === a.id)) return no('used');
  if (now.attempts.some((x) => x.caseId === a.caseId && x.subject === a.subject && unresolved(x)) || handoffs.some((x) => x.caseId === a.caseId && x.subject === a.subject && x.userSaid === null)) return no('unresolved');
  if (!(time < Date.parse(a.expiresAt))) return no('expired');
  if (time < Date.parse(a.approvedAt)) return no('clock');
  if (now.action !== a.action) return no('action');
  if ((now.draft.channel ?? 'simulated') !== (a.channel ?? 'simulated')) return no('channel');
  if (now.draft.recipient !== a.recipient) return no('recipient');
  if ((now.draft.heading ?? '') !== (a.heading ?? '')) return no('heading');
  if ((now.draft.reference ?? '') !== (a.reference ?? '')) return no('reference');
  if (now.draft.text !== a.text) return no('text');
  if (!same(now.draft.attachments, a.attachments) || !same(now.attachments, a.attachments)) return no('attachments');
  if (now.consent !== a.consent) return no('consent');
  if (now.draft.generation !== a.generation) return no('edited');
  if (!same(sorted(now.evidence), sorted(a.evidence))) return no('evidence');
  return now.case.id !== a.caseId || now.case.revision !== a.revision ? no('case') : { valid: true };
}
export const expiryOf = (approvedAt: string): string => new Date(Date.parse(approvedAt) + APPROVAL_HOURS * 3_600_000).toISOString();

export type Stage = 'received';
/** What an office says about one operation. */
export interface Receipt { id: string; issuer: string; operation: string; reference: string; caseId: string; subject: string; stage: string; at: string }
export type ReceiptAnswer = { taken: 'new' | 'repeat'; attempt: Attempt } | { taken: 'refused'; reason: 'other-office' | 'unknown-operation' | 'other-reference' | 'other-case' | 'other-subject' | 'other-stage' | 'changed-receipt' };
/** A receipt counts only for the attempt it names, however late it comes. */
export function matchReceipt(r: Receipt, attempts: readonly Attempt[], known: readonly Receipt[]): ReceiptAnswer {
  const no = (reason: Extract<ReceiptAnswer, { taken: 'refused' }>['reason']): ReceiptAnswer => ({ taken: 'refused', reason });
  const old = known.find((k) => k.id === r.id), a = attempts.find((x) => x.id === r.operation);
  if (r.issuer !== SAMPLE_OFFICE) return no('other-office');
  if (!a) return no('unknown-operation');
  if (r.reference !== a.reference) return no('other-reference');
  if (r.caseId !== a.caseId) return no('other-case');
  if (r.subject !== a.subject) return no('other-subject');
  if (r.stage !== 'received') return no('other-stage');
  if (old && !same(old, r)) return no('changed-receipt');
  return { taken: old || known.some((k) => k.operation === r.operation && k.stage === r.stage) ? 'repeat' : 'new', attempt: a };
}

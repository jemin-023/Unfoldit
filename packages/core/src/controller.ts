/** The contract every piece of work follows: what it may do, which state comes next, and when its result is still welcome. */

export type Purpose = 'import' | 'change' | 'action';
export type JobOperation = 'read' | 'link' | 'evaluate' | 'propose-edit' | 'fetch-public' | 'draft-message';
export interface Job {
  id: string; attempt: number;
  trigger: 'user' | 'schedule' | 'public-event';
  /** Set from what the user did. Never from the text of a document. */
  purpose: Purpose;
  caseRevision: string; sourceVersions: Readonly<Record<string, string>>;
  allowedOperations: readonly JobOperation[];
  permission: boolean;
  /** Goes up each time permission is taken away, so giving it back does not revive old work. */
  permissionEpoch: number;
  cancelled: boolean;
  versions: { model: string; schema: string; rules: string };
  limits: { pages: number; steps: number; seconds: number };
}

const PURPOSE: Readonly<Record<string, Purpose>> = { 'add-document': 'import', 'paste-text': 'import', 'source-changed': 'change', 'ask-office': 'action' };
const OPERATIONS: Readonly<Record<Purpose, readonly JobOperation[]>> = { import: ['read', 'link', 'evaluate'], change: ['link', 'evaluate', 'propose-edit'], action: ['draft-message'] };

export type JobRequest = Omit<Job, 'attempt' | 'purpose' | 'allowedOperations' | 'cancelled'> & {
  /** The button or event that started it. */
  request: string;
  /** Carried along only so that it is clear it is never looked at here. */
  documentText?: string;
};
export function createJob(r: JobRequest): Job | { error: 'unknown-request' } {
  const purpose = Object.hasOwn(PURPOSE, r.request) ? PURPOSE[r.request] : undefined;
  if (!purpose) return { error: 'unknown-request' };
  const { id, trigger, caseRevision, sourceVersions, permission, permissionEpoch, versions, limits } = r;
  return { id, attempt: 1, trigger, purpose, caseRevision, sourceVersions, allowedOperations: OPERATIONS[purpose], permission, permissionEpoch, cancelled: false, versions, limits };
}
export const retry = (job: Job): Job => ({ ...job, attempt: job.attempt + 1 });
export const cancel = (job: Job): Job => ({ ...job, cancelled: true });
export const withdrawPermission = (job: Job): Job => ({ ...job, permission: false, permissionEpoch: job.permissionEpoch + 1 });
/** Permission for new work. A cancelled job stays cancelled, and earlier attempts stay out of date. */
export const restorePermission = (job: Job): Job => ({ ...job, permission: true });

export type Step =
  | 'import' | 'classify' | 'read' | 'verify' | 'link' | 'evaluate' | 'present'
  | 'change' | 'match' | 'invalidate' | 'recompute' | 'review' | 'new-revision'
  | 'action' | 'preview' | 'approve' | 'attempt' | 'verify-effect' | 'close' | 'repair';
export type Failure = 'needs-evidence' | 'invalid-proposal' | 'disputed' | 'as-of-previous-check' | 'deferred' | 'cancelled' | 'approval-expired' | 'unknown-effect';
export interface State {
  at: Step | Failure;
  /** Where to go on after a pause. */
  resume: Step | null;
  /** One bad output may be tried again once. */
  retried: boolean;
}
export type ControllerEvent =
  | 'done' | 'unread' | 'evidence-added' | 'bad-output' | 'manual-entry' | 'two-readings' | 'reading-chosen' | 'source-unavailable' | 'source-back'
  | 'low-power' | 'budget-spent' | 'offline' | 'resumed' | 'permission-withdrawn' | 'case-closed' | 'case-deleted' | 'user-cancelled'
  | 'field-edited' | 'no-answer' | 'effect-found' | 'effect-absent';

const SEQUENCES: readonly (readonly Step[])[] = [
  ['import', 'classify', 'read', 'verify', 'link', 'evaluate', 'present'],
  ['change', 'match', 'invalidate', 'recompute', 'review', 'new-revision'],
  ['action', 'preview', 'approve', 'attempt', 'verify-effect', 'close'],
];
const LAST: readonly (Step | Failure)[] = ['present', 'new-revision', 'close', 'cancelled'];
export const begin = (purpose: Purpose): State => ({ at: purpose, resume: null, retried: false });

export function next(state: State, event: ControllerEvent): State | { error: 'not-allowed' } {
  const { at } = state, no = { error: 'not-allowed' } as const;
  const go = (to: State['at'], resume: Step | null = null, retried = false): State => ({ at: to, resume, retried });
  if (at === 'cancelled') return no;
  if (event === 'permission-withdrawn' || event === 'case-closed' || event === 'case-deleted' || event === 'user-cancelled') return LAST.includes(at) ? no : go('cancelled');

  switch (at) {
    // Reading again starts from the page, because the new evidence has not been checked yet.
    case 'needs-evidence': return event === 'evidence-added' ? go('read') : no;
    case 'invalid-proposal': return event === 'manual-entry' && state.resume ? go(state.resume, null, state.retried) : no;
    case 'disputed': return event === 'reading-chosen' && state.resume ? go(state.resume) : no;
    case 'as-of-previous-check': return event === 'source-back' && state.resume ? go(state.resume) : no;
    case 'deferred': return event === 'resumed' && state.resume ? go(state.resume, null, state.retried) : no;
    // A changed field needs a new preview, and a new yes.
    case 'approval-expired': return event === 'done' ? go('preview') : no;
    // Nothing is tried again blindly. Somebody has to find out what happened first.
    case 'unknown-effect': return event === 'effect-found' ? go('close') : event === 'effect-absent' ? go('repair') : no;
    case 'repair': return event === 'done' ? go('preview') : no;
  }
  const sequence = SEQUENCES.find((s) => s.includes(at))!, i = sequence.indexOf(at), acting = sequence[0] === 'action', reading = sequence[0] === 'import';
  switch (event) {
    case 'done': { const to = sequence[i + 1]; return to ? go(to) : no; }
    case 'low-power': case 'budget-spent': case 'offline':
      // An attempt that was cut off may already have gone out.
      return LAST.includes(at) ? no : at === 'attempt' || at === 'verify-effect' ? go('unknown-effect') : go('deferred', at, state.retried);
    case 'unread': return reading && at !== 'import' && at !== 'present' ? go('needs-evidence') : no;
    case 'bad-output': return LAST.includes(at) || acting ? no : state.retried ? go('invalid-proposal', at, true) : go(at, null, true);
    case 'two-readings': return LAST.includes(at) || acting ? no : go('disputed', at);
    case 'source-unavailable': return LAST.includes(at) || acting ? no : go('as-of-previous-check', at);
    case 'field-edited': return at === 'approve' || at === 'attempt' ? go(at === 'approve' ? 'approval-expired' : 'unknown-effect') : no;
    case 'no-answer': return at === 'attempt' || at === 'verify-effect' ? go('unknown-effect') : no;
    case 'effect-absent': return at === 'verify-effect' ? go('repair') : no;
    default: return no;
  }
}

export interface Result { jobId: string; attempt: number; caseRevision: string; sourceVersions: Readonly<Record<string, string>>; permissionEpoch: number; versions: Job['versions']; operation: JobOperation }
/** How things stand at the moment a result arrives. */
export interface Current { job: Job; caseRevision: string; caseDeleted: boolean; sourceVersions: Readonly<Record<string, string>> }
export type Refusal = 'another-job' | 'case-deleted' | 'cancelled' | 'permission-withdrawn' | 'permission-changed-since' | 'replaced-by-retry' | 'case-edited' | 'source-changed' | 'other-versions' | 'operation-not-allowed';

const sameMap = (a: Readonly<Record<string, string>>, b: Readonly<Record<string, string>>) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && a[k] === b[k]);
};
/** Checked just before a result is used. Everything must still be as it was when the work began. */
export function acceptResult(job: Job, result: Result, current: Current): { accepted: true } | { accepted: false; reason: Refusal } {
  const no = (reason: Refusal) => ({ accepted: false, reason }) as const, now = current.job;
  if (result.jobId !== job.id || now.id !== job.id) return no('another-job');
  if (current.caseDeleted) return no('case-deleted');
  if (now.cancelled || job.cancelled) return no('cancelled');
  if (!now.permission) return no('permission-withdrawn');
  if (result.permissionEpoch !== now.permissionEpoch) return no('permission-changed-since');
  if (result.attempt !== now.attempt) return no('replaced-by-retry');
  if (result.caseRevision !== current.caseRevision || job.caseRevision !== current.caseRevision) return no('case-edited');
  if (!sameMap(result.sourceVersions, current.sourceVersions)) return no('source-changed');
  if (result.versions.model !== now.versions.model || result.versions.schema !== now.versions.schema || result.versions.rules !== now.versions.rules) return no('other-versions');
  if (!now.allowedOperations.includes(result.operation)) return no('operation-not-allowed');
  return { accepted: true };
}

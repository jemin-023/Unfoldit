/** Turns results from the core into short lines for the check screen. Nothing is worked out here. */
import {
  currentEvidence, evidenceAsOf, linkDraft, parseDate, propagate, readDraft, readSources, runScenario,
  type Asked, type Claim, type EvidenceVersion, type Facts, type Link, type LinkDecision, type Notice, type RulePack, type SourceEntry, type SourceEvent,
} from '@unfoldit/core';

export interface NoticeFile { event: string; phase: string; notices: Notice[] }
export type Coverage = 'not-answered' | 'yes' | 'no' | 'dont-know';
export interface DuInput { date: string; coverage: Coverage; department: string; moved: boolean; history: Asked[] }
export interface DuView { headline: string | null; message: string; question: string | null; notes: string[]; notices: string[] }

const percent = (values: string[]) => values.map(Number).sort((a, b) => a - b).map((v) => `${v}%`).join(' or ');
/** Made up: the same notices with the extended date one day later. */
export const moveExtendedDate = (notices: readonly Notice[]): Notice[] => notices.map((n) => (n.id === 'du-2026-12-15' ? { ...n, fields: { ...n.fields, lastAdmissionDate: { value: { type: 'date', value: parseDate('2026-12-21')! }, quote: 'Made up for this check' } } } : n));

export function duView(file: NoticeFile, rules: RulePack, input: DuInput): DuView {
  const facts: Record<string, Facts[string]> = {};
  if (input.department.trim()) facts['departmentName'] = { state: 'known', value: { type: 'text', value: input.department.trim() }, evidence: ['user'] };
  if (input.coverage === 'yes' || input.coverage === 'no') facts['officialCoverage'] = { state: 'known', value: { type: 'boolean', value: input.coverage === 'yes' }, evidence: ['user'] };
  const r = runScenario({
    notices: input.moved ? moveExtendedDate(file.notices) : file.notices, rules, facts, event: file.event, phase: file.phase,
    withdrawalDate: input.date.trim(), knownAsOf: '2026-12-31', goal: 'refund', history: input.history,
  });
  const empty = { headline: null, question: null, notes: [], notices: [] };
  if (r.kind === 'refused') return { ...empty, message: 'This is not a real date. Write it as year-month-day, for example 2026-12-18.' };
  const { status, answers } = r.outcomes, values = answers.map((a) => String(a.value));
  const asked: string[] = r.question.ask, ask = asked.includes('officialCoverage');
  const reason = 'reason' in r.question ? r.question.reason : null;
  return {
    headline: status === 'settled' || status === 'split' ? percent(values) : null,
    message: status === 'settled' ? 'Every possibility gives the same answer.' : status === 'split' ? 'It depends on whether the department is covered by the notice of 15 December.' : status === 'conflict' ? 'The notices disagree.' : status === 'needs-evidence' ? 'Something is missing.' : 'Not resolved within the work limit.',
    question: ask ? 'Does an official list confirm that the department is covered?' : null,
    notes: [
      ...(r.nameIsNotEnough ? ['A department name alone does not show that it is covered. The notice names no departments.'] : []),
      ...(reason === 'asked-enough' ? ['You were asked twice. The admission office can confirm it.'] : reason === 'answers-agree' ? ['No question is needed.'] : []),
    ],
    notices: r.resolution.considered.map((c) => `${c.id.slice(3)}: ${c.role.replaceAll('-', ' ')}. ${c.reason.replaceAll('du-', '')}`),
  };
}

export interface Sources { claims: Claim[]; evidence: EvidenceVersion[]; entries: SourceEntry[] }
export const loadSources = (...files: { sources: unknown }[]): Sources => { const entries = files.flatMap((f) => f.sources as SourceEntry[]); return { ...readSources(entries), entries }; };

/** A likely figure the user can accept or refuse. The two decisions are ready to use. */
export interface Suggestion { words: string; yes: LinkDecision; no: LinkDecision }
export interface Row { text: string; before: string; after: string; state: string; claim: string | null; reason: string; suggestion?: Suggestion | null }
const STATES: Record<Link['status'], string> = { automatic: 'Linked', confirmed: 'Linked, confirmed by you', rejected: 'Rejected by you', 'not-sure': 'Not sure', 'no-link': 'No link. Not in these sources' };
const around = (text: string, start: number, end: number) => ({ before: `${start > 38 ? '…' : ''}${text.slice(Math.max(0, start - 38), start)}`.replace(/\s+/g, ' '), after: `${text.slice(end, end + 38)}${end + 38 < text.length ? '…' : ''}`.replace(/\s+/g, ' ') });
function describe(s: Sources, link: Link): string | null {
  const claim = s.claims.find((c) => c.id === link.supportSets[0]?.[0]?.claimId), entry = claim && s.entries.find((e) => e.id === claim.sourceId);
  return claim && entry ? `${entry.title}: ${claim.metric}, ${claim.group}` : null;
}

const SIGN: Record<Claim['unit'], (v: string) => string> = { percent: (v) => `${v}%`, minutes: (v) => `${v} minutes`, pounds: (v) => `£${v}`, rupees: (v) => `₹${v}` };

export function pasteView(s: Sources, text: string, decisions: readonly LinkDecision[] = []): { message: string | null; rows: Row[] } {
  const draft = readDraft(text, 'pasted');
  if (draft.kind === 'refused') return { message: draft.reason === 'too-long' ? 'This text is too long. The limit is 20,000 characters. Nothing was cut or checked.' : 'This does not look like plain text.', rows: [] };
  if (!text.trim()) return { message: 'Paste or write a paragraph first.', rows: [] };
  if (!draft.uses.length) return { message: 'No figure or comparison was found in this text.', rows: [] };
  const links = linkDraft(draft, s.claims, s.evidence, decisions);
  const suggest = (i: number): Suggestion | null => {
    const link = links[i]!, use = draft.uses[i]!, claim = link.status === 'not-sure' ? s.claims.find((c) => c.id === link.candidates[0]) : undefined;
    const evidence = claim && currentEvidence(s.evidence, claim.id), st = draft.statements.find((x) => x.id === use.statementId)!;
    // A comparison follows its figure, so the figure is what gets asked about.
    if (!claim || !evidence || use.operation === 'compares' || use.operation === 'majority') return null;
    const base = { statementText: text.slice(st.start, st.end), useText: use.expectedText, occurrence: draft.uses.filter((x) => x.statementId === use.statementId && x.expectedText === use.expectedText && x.start < use.start).length, claimId: claim.id, evidenceVersionId: evidence.id };
    return { words: `${SIGN[claim.unit](evidence.value)}: ${claim.group}. ${claim.metric}. ${s.entries.find((e) => e.id === claim.sourceId)!.title}`, yes: { ...base, choice: 'confirm' }, no: { ...base, choice: 'reject' } };
  };
  return { message: null, rows: draft.uses.map((u, i) => ({ text: u.expectedText, ...around(text, u.start, u.end), state: STATES[links[i]!.status], claim: describe(s, links[i]!), reason: links[i]!.reasons.join(' '), suggestion: suggest(i) })) };
}

export const ONS_CLAIM = 'ons-tus-2024/staff-management/supervisors';
const ACTIONS: Record<string, string> = { change: 'Change', refresh: 'New evidence, same words', keep: 'Kept', ask: 'Question for you', untouched: 'Untouched', 'flag-current': 'Look again', unsupported: 'No longer supported', blocked: 'Blocked' };

/** The whole path: plain text, reader and linker with what was known before the correction, and only then the correction. */
export function onsView(s: Sources, text: string): { links: Row[]; effects: Row[]; summary: string } {
  const draft = readDraft(text, 'ons');
  if (draft.kind === 'refused') return { links: [], effects: [], summary: 'The text could not be read.' };
  const earlier = evidenceAsOf(s.evidence, parseDate('2024-11-20')!), links = linkDraft(draft, s.claims, earlier, []);
  const row = (i: number) => { const u = draft.uses[i]!; return { text: u.expectedText, ...around(text, u.start, u.end) }; };
  const event: SourceEvent = { id: 'ons-2024-11-21', kind: 'correction', claimId: ONS_CLAIM, version: currentEvidence(s.evidence, ONS_CLAIM)! };
  const effects = propagate(draft, links, earlier, event, []);
  const count = (a: string) => effects.filter((e) => e.action === a).length;
  return {
    links: links.map((l, i) => ({ ...row(i), state: STATES[l.status], claim: describe(s, l), reason: l.reasons.join(' ') })),
    effects: effects.map((e, i) => ({ ...row(i), state: ACTIONS[e.action]!, claim: e.span ? `“${e.span.text}” becomes “${e.newText}”` : null, reason: `${e.reason}${e.history ? ` ${e.history}` : ''}` })),
    summary: `${count('change')} changes, ${count('refresh')} with new evidence, ${count('keep')} kept, ${count('ask')} question, ${count('untouched')} untouched`,
  };
}

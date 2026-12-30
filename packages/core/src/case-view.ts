/** What a case shows, as codes and values. The words for them are chosen on the screen, in the user's language. */
import type { Draft } from './draft.ts';
import type { Claim, EvidenceVersion, Link, LinkStatus, Unit } from './model.ts';
import { currentEvidence } from './model.ts';
import type { Notice, Role } from './notices.ts';
import type { Asked } from './outcomes.ts';
import type { Effect } from './propagate.ts';
import type { Facts } from './rules.ts';
import type { Passage } from './supplied.ts';
import { runScenario, type RulePack } from './scenario.ts';
import type { DocumentView } from './reading/document.ts';
import { addDays, parseDate } from './values.ts';

/** Found: the words are there. Explained: checked plain meaning. Decided: worked out by a reviewed rule. */
export type Level = 'found' | 'explained' | 'decided';
export type Coverage = 'not-answered' | 'yes' | 'no' | 'dont-know';

export interface DuInput {
  notices: readonly Notice[]; rules: RulePack; event: string; phase: string;
  withdrawalDate: string;
  /** What the user says about their own department. It is never treated as an official list. */
  coverage: Coverage; history: readonly Asked[];
  /** The day the papers were checked. Used both for working out and for showing. */
  checkedOn: string;
  national: { withdrawalDate: string; conditionalAlternatives: readonly { percent: number }[] };
}
export type DuStatus = 'settled' | 'split' | 'needs-evidence' | 'conflict' | 'not-resolved' | 'refused';
/** `when`: which reading of the notices gives this percentage. */
export interface DuReason { percent: string; when: 'everyone' | 'not-covered' | 'covered'; dates: string[] }
export interface Place { noticeId: string; field: string }
export interface DuView {
  kind: 'du'; level: Level; status: DuStatus;
  /** The possible answers, smallest first. Empty unless there is an answer. */
  percents: string[]; reasons: DuReason[];
  /** The answer rests on something only the user said. */
  hypothetical: boolean;
  withdrawalDate: string; asOf: string;
  source: Place | null; unread: Place[];
  notices: { id: string; issued: string; role: Role; date: string | null; dateUnread: boolean }[];
  action: 'ask-coverage' | 'ask-office' | 'show-clear-page' | 'fix-date' | 'none-needed';
  warning: 'assumed-steps' | 'older-date-not-used' | 'notices-disagree';
  question: 'officialCoverage' | null;
  /** Never part of the answer. */
  national: { state: 'unresolved'; alternatives: string[] };
  attention: boolean;
}

const FIELD = 'lastAdmissionDate';
export function duCase(input: DuInput): DuView {
  const run = (covered: boolean | null) => {
    const facts: Facts = covered === null ? {} : { officialCoverage: { state: 'known', value: { type: 'boolean', value: covered }, evidence: ['user'] } };
    return runScenario({ notices: input.notices, rules: input.rules, facts, event: input.event, phase: input.phase, withdrawalDate: input.withdrawalDate, knownAsOf: input.checkedOn, goal: 'refund', history: input.history });
  };
  const said = input.coverage === 'yes' ? true : input.coverage === 'no' ? false : null, r = run(said);
  const base = {
    kind: 'du' as const, withdrawalDate: input.withdrawalDate, asOf: input.checkedOn, hypothetical: false,
    national: { state: 'unresolved' as const, alternatives: input.national.withdrawalDate === input.withdrawalDate ? input.national.conditionalAlternatives.map((a) => String(a.percent)) : [] },
  };
  const nothing = { percents: [], reasons: [], source: null, unread: [], notices: [], question: null };
  if (r.kind === 'refused') return { ...base, ...nothing, level: 'found', status: 'refused', action: 'fix-date', warning: 'assumed-steps', attention: true };

  const by = new Map(input.notices.map((n) => [n.id, n])), { alternatives, considered } = r.resolution;
  const general = alternatives.find((a) => !a.when), group = alternatives.find((a) => a.when);
  const dateOf = (a: typeof general) => { const f = a?.fields[FIELD]?.effective; return f?.state === 'known' ? String(f.value.value) : null; };
  const notices = considered.map((c) => { const n = by.get(c.id)!, own = n.fields[FIELD], dateUnread = !!n.unread?.includes(FIELD); return { id: c.id, issued: n.issued, role: c.role, date: own && !dateUnread ? String(own.value.value) : null, dateUnread }; });
  const status = r.outcomes.status, percents = status === 'settled' || status === 'split' ? r.outcomes.answers.map((a) => String(a.value)).sort((a, b) => Number(a) - Number(b)) : [];
  // Only what the answer depends on. An unread phone number does not stop a supported date.
  const missing = r.outcomes.missing.includes(`unread:${FIELD}`);
  const unread = missing ? alternatives.flatMap((a) => (a.fields[FIELD]?.effective.state === 'unread' ? [{ noticeId: a.fields[FIELD]!.from!, field: FIELD }] : [])) : [];
  const from = (a: typeof general): Place | null => { const id = a?.fields[FIELD]?.from; return id ? { noticeId: id, field: FIELD } : null; };

  const reasons: DuReason[] = [];
  if (percents.length) {
    const one = (covered: boolean) => { const x = run(covered); return x.kind === 'result' && x.outcomes.status === 'settled' ? String(x.outcomes.answers[0]!.value) : null; };
    const g = said === true ? null : one(false), c = said === false || !group ? null : one(true), dates = [dateOf(general), dateOf(group)];
    if (g !== null && g === c) reasons.push({ percent: g, when: 'everyone', dates: dates.filter((d) => d !== null) });
    else {
      if (g !== null) reasons.push({ percent: g, when: group ? 'not-covered' : 'everyone', dates: dates[0] ? [dates[0]] : [] });
      if (c !== null) reasons.push({ percent: c, when: 'covered', dates: dates[1] ? [dates[1]] : [] });
    }
  }
  const asked: readonly string[] = r.question.ask, asks = asked.includes('officialCoverage'), openStill = status === 'split';
  return {
    ...base, ...(percents.length ? {} : { national: { state: 'unresolved', alternatives: [] } }), status, percents, reasons, notices, unread, level: percents.length ? 'decided' : 'found',
    // What the user says matters only where the two readings differ.
    hypothetical: said !== null && percents.length > 0 && (() => { const open = run(null); return open.kind === 'result' && open.outcomes.status === 'split'; })(),
    source: unread[0] ?? (openStill || said === true ? from(group) : from(general)),
    question: asks ? 'officialCoverage' : null,
    action: unread.length ? 'show-clear-page' : asks ? 'ask-coverage' : openStill || !percents.length ? 'ask-office' : 'none-needed',
    warning: unread.length ? 'older-date-not-used' : status === 'conflict' ? 'notices-disagree' : 'assumed-steps',
    attention: status !== 'settled',
  };
}

export interface Turn { date: string; status: DuStatus; percents: string[]; question: boolean }
/** The days on which the result becomes another one, starting with the first day asked about. At most two years. */
export function whenAnswerChanges(input: Omit<DuInput, 'withdrawalDate'>, from: string, to: string): Turn[] {
  const last = parseDate(to), out: Turn[] = [];
  let day = parseDate(from), before = '';
  for (let i = 0; day && last && day <= last && i < 732; i++, day = addDays(day, 1)) {
    const v = duCase({ ...input, withdrawalDate: day }), now = JSON.stringify([v.status, v.percents]);
    if (now !== before) out.push({ date: day, status: v.status, percents: v.percents, question: v.question !== null });
    before = now;
  }
  return out;
}

export interface Offer { claimId: string; evidenceVersionId: string; value: string; unit: Unit;
  /** From a source the user added: its name and the exact sentence. */
  own?: { title: string; sentence: string; paragraph: number } }
export interface DraftRow {
  useId: string; start: number; end: number; words: string; status: LinkStatus;
  linked: Offer | null;
  /** The figure to ask about. A comparison follows its own figure, so it is never asked about by itself. */
  offer: Offer | null;
  /** Others that it could be, best first. */
  more?: Offer[];
  /** The linker's own reasons, in its words. The screen translates them, or says that it cannot. */
  reasons: string[];
  /** There is something to take back. */
  resettable: boolean;
}
export interface DraftEffect {
  useId: string; action: Effect['action']; from: string | null; to: string | null; reason: string; history: string | null;
  /** For a change that can be accepted: the evidence it rests on, and which part of the passage it replaces. */
  offer?: { evidenceVersionId: string; claimId: string; fromVersion: string; part: 'figure' | 'side' };
  /** The passage as it read before the user changed it by hand. */
  original?: string;
}
/** `earlier-figure`: the update was here before the text was. Nothing is said to have just arrived. */
export interface DraftUpdate { key: string; how: 'arrived' | 'earlier-figure' | 'checked'; type: string; title: string; published: string; simulated: boolean; note: { en: string; hi: string } }
export interface DraftView {
  kind: 'draft'; level: Level; status: 'read' | 'no-figures' | 'too-long' | 'unsupported';
  asOf: string; rows: DraftRow[]; linked: number; open: number; none: number;
  effects: DraftEffect[];
  /** The updates this result rests on. Left out in a result from before Phase 3, which is for reading only. */
  updates?: DraftUpdate[];
  /** Pairs of passages that no longer fit each other, by use. */
  clashes?: string[][];
  action: 'answer-suggestions' | 'none-needed'; warning: 'sample-sources' | 'read-only-effects' | 'your-choice' | 'demo-sources'; attention: boolean;
}
export interface DraftInput { draft: Draft | { kind: 'refused'; reason: 'too-long' | 'unsupported-input' }; links: readonly Link[]; claims: readonly Claim[]; evidence: readonly EvidenceVersion[]; checkedOn: string; decided?: ReadonlySet<string>; effects?: readonly Effect[]; passages?: ReadonlyMap<string, Passage> }

export function draftCase(input: DraftInput): DraftView {
  const { draft, claims, evidence } = input, effects = (input.effects ?? []).map((e) => ({ useId: e.useId, action: e.action, from: e.span?.text ?? null, to: e.newText, reason: e.reason, history: e.history }));
  const waiting = effects.some((e) => ['change', 'ask', 'unsupported', 'blocked', 'flag-current'].includes(e.action));
  const base = { kind: 'draft' as const, level: 'found' as const, asOf: input.checkedOn, effects, warning: effects.length ? 'read-only-effects' as const : 'sample-sources' as const };
  if (draft.kind === 'refused') return { ...base, status: draft.reason === 'too-long' ? 'too-long' : 'unsupported', rows: [], linked: 0, open: 0, none: 0, action: 'none-needed', attention: false };
  const offer = (claimId: string | undefined, versionId?: string): Offer | null => {
    const claim = claims.find((c) => c.id === claimId), e = claim && (versionId ? evidence.find((x) => x.id === versionId && x.claimId === claim.id) : currentEvidence(evidence, claim.id));
    const p = claim && input.passages?.get(claim.id);
    return claim && e ? { claimId: claim.id, evidenceVersionId: e.id, value: e.value, unit: claim.unit, ...(p ? { own: { title: p.title, sentence: e.anchor, paragraph: p.paragraph } } : {}) } : null;
  };
  const rows = draft.uses.map((u): DraftRow => {
    const l = input.links.find((x) => x.useId === u.id)!, s = l.supportSets[0]?.[0];
    const asked = l.status === 'not-sure' && u.operation !== 'compares' && u.operation !== 'majority', more = asked ? l.candidates.slice(1, 3).flatMap((c) => offer(c) ?? []) : [];
    return { useId: u.id, start: u.start, end: u.end, words: u.expectedText, status: l.status, linked: s ? offer(s.claimId, s.evidenceVersionId) : null, offer: asked ? offer(l.candidates[0]) : null, ...(more.length ? { more } : {}), reasons: l.reasons, resettable: l.status === 'automatic' || l.status === 'confirmed' || l.status === 'rejected' || !!input.decided?.has(u.id) };
  });
  const count = (...s: LinkStatus[]) => rows.filter((r) => s.includes(r.status)).length;
  return { ...base, status: rows.length ? 'read' : 'no-figures', rows, linked: count('automatic', 'confirmed'), open: count('not-sure'), none: count('no-link', 'rejected'), action: rows.some((r) => r.offer) ? 'answer-suggestions' : 'none-needed', attention: rows.some((r) => r.offer) || waiting };
}
export type CaseView = DuView | DraftView | DocumentView;

/** Turns a choice on the screen into what is saved. The core works it out, the store keeps it, and nothing here is put into words. */
import {
  acceptResult, begin, createJob, duCase, next, parseDate, type Asked, type Coverage, type DuInput, type DuView, type State,
} from '@unfoldit/core';
import type { Change, EventRecord, Goal, NewCase, OpenCase, SavedDocument, SavedEvaluation, SavedFact } from '@unfoldit/store';
import { CHECKED_ON, DU, PAGE_IDS, movedPage, noticesFor, pages, type Moved } from './example.ts';
import { LINKER_VERSION, plainText } from './text.ts';

export * from './text.ts';

export const RULES_VERSION = 'du-worked-example-1';
export const EXAMPLE_DATE = '2026-12-18';

// The DU example

/** `moved`: notices that came with updates. In a demo they are made up. */
export interface DuFacts { date: string; coverage: Coverage; covered: boolean; moved: Moved[] }
export const movedBy = (events: readonly Pick<EventRecord, 'release'>[]): Moved[] => events.flatMap((e) => (e.release.change.kind === 'notice' ? [{ ...e.release.change.notice, madeUp: e.release.simulated }] : []));
/** The answer is as recent as the newest notice in it. With the day of the packaged pages alone, a later notice would count as not yet known. */
const asOf = (f: DuFacts): string => f.moved.reduce((day, n) => (n.issued > day ? n.issued : day), CHECKED_ON);
export const duInput = (f: DuFacts, history: readonly Asked[]): DuInput => ({ ...DU, notices: [...noticesFor(f.covered), ...f.moved], withdrawalDate: f.date, coverage: f.coverage, history, checkedOn: asOf(f) });
const duEvaluation = (f: DuFacts, history: readonly Asked[]): SavedEvaluation => {
  const view = duCase(duInput(f, history));
  return { checkedOn: asOf(f), rulesVersion: RULES_VERSION, sourceVersions: Object.fromEntries([...pages(f.covered).map((p) => [p.id, p.digest]), ...f.moved.map((n) => [n.id, n.issued])]), status: view.status, attention: view.attention, result: view };
};
const duFacts = (f: DuFacts): SavedFact[] => [
  { name: 'withdrawalDate', state: 'known', type: 'date', value: f.date, standing: 'actual', source: 'user' },
  // The user's word about an official list is not the list. It stays a supposition.
  f.coverage === 'yes' || f.coverage === 'no' ? { name: 'officialCoverage', state: 'known', type: 'boolean', value: String(f.coverage === 'yes'), standing: 'hypothetical', source: 'user' }
    : { name: 'officialCoverage', state: f.coverage === 'dont-know' ? 'unavailable' : 'absent', type: null, value: null, standing: 'hypothetical', source: 'user' },
];
const duDocuments = (caseId: string, version: number, covered: boolean, moved: readonly Moved[]): SavedDocument[] => [...pages(covered), ...moved.map(movedPage)].map((p) => ({
  id: `${caseId}/v${version}/${p.id}`, kind: 'notice', sourceId: p.id, sourceDigest: p.digest, title: p.title, lines: p.lines.map((l) => ({ line: l.line, text: l.text, box: JSON.stringify(l.boxes) })),
}));
export const isCovered = (documents: readonly SavedDocument[]) => documents.some((d) => d.sourceDigest?.endsWith('+cover'));
export function factsOf(c: OpenCase): DuFacts {
  const of = (n: string) => c.facts.find((f) => f.name === n), cover = of('officialCoverage');
  return { date: of('withdrawalDate')?.value ?? '', coverage: cover?.state === 'known' ? (cover.value === 'true' ? 'yes' : 'no') : cover?.state === 'unavailable' ? 'dont-know' : 'not-answered', covered: isCovered(c.documents), moved: movedBy(c.events) };
}
export function newDuCase(id: string, title: string, goal: Goal, covered: boolean): NewCase {
  const f: DuFacts = { date: EXAMPLE_DATE, coverage: 'not-answered', covered, moved: [] };
  return { id, kind: 'du', goal, title, documents: duDocuments(id, 1, covered, []), facts: duFacts(f), evaluation: duEvaluation(f, []) };
}
/** A new date starts the question again, as on the check screen. */
export function changeDate(c: OpenCase, date: string): Change | null {
  const now = factsOf(c), f: DuFacts = { ...now, date, coverage: 'not-answered' };
  if (!parseDate(date) || date === now.date) return null;
  return { note: { kind: 'fact', name: 'withdrawalDate', from: now.date, to: date }, facts: duFacts(f), evaluation: duEvaluation(f, []) };
}
/** Questions asked since the date was last changed. */
export const askedNow = (c: OpenCase): Asked[] => c.asked;
export function answerCoverage(c: OpenCase, coverage: Exclude<Coverage, 'not-answered'>): Change {
  const f = { ...factsOf(c), coverage }, asked: Asked = { fact: 'officialCoverage', reply: coverage === 'dont-know' ? 'dont-know' : 'answered' };
  return { note: { kind: 'fact', name: 'officialCoverage', to: coverage }, facts: duFacts(f), evaluation: duEvaluation(f, [...askedNow(c), asked]), asked };
}
export function showClearPages(c: OpenCase): Change {
  const f = { ...factsOf(c), covered: false };
  return { note: { kind: 'pages' }, documents: duDocuments(c.id, c.revision + 1, false, f.moved), evaluation: duEvaluation(f, askedNow(c)) };
}
/** What a new notice does to a case. Null when it is about something else, or is here already. A made-up one is only for a demo. */
export function moveNotice(c: OpenCase, e: EventRecord): Change | null {
  const { change } = e.release;
  if (c.kind !== 'du' || change.kind !== 'notice' || (e.release.simulated && !c.scenarioId) || change.notice.event !== DU.event || change.notice.phase !== DU.phase) return null;
  const now = factsOf(c), known = [...PAGE_IDS, ...now.moved.map((n) => n.id)];
  if (known.includes(change.notice.id)) return null;
  const f = { ...now, moved: [...now.moved, { ...change.notice, madeUp: e.release.simulated }] }, evaluation = duEvaluation(f, askedNow(c));
  const answer = (v: DuView) => JSON.stringify([v.status, v.percents, v.reasons, v.warning]);
  return { note: { kind: 'update', event: e.key, type: e.event.type, simulated: e.event.simulated ? 1 : 0 }, documents: duDocuments(c.id, c.revision + 1, f.covered, f.moved), evaluation, asks: answer(evaluation.result as DuView) !== answer(c.evaluation.result as DuView) };
}
/** What would happen on another day. Nothing about it is saved. */
export const whatIf = (c: OpenCase, date: string): DuView => duCase(duInput({ ...factsOf(c), date, coverage: 'not-answered' }, []));

// Texts are in text.ts

/** The first words of a text, for the list. */
export function titleFrom(text: string): string {
  const line = plainText(text).split('\n').find((l) => l.trim())?.trim() ?? '', chars = [...line];
  return chars.length <= 60 ? line : `${chars.slice(0, 60).join('').replace(/\s+\S*$/u, '')}…`;
}

// Adding, step by step, under the Phase 1 contract

export type Choice = { from: 'du'; covered: boolean } | { from: 'ons' } | { from: 'text'; text: string };
/** Which request a button stands for. The text itself is never asked. */
export const startJob = (id: string, c: Choice) => createJob({ id, trigger: 'user', request: c.from === 'text' ? 'paste-text' : 'add-document', caseRevision: '0', sourceVersions: {}, permission: true, permissionEpoch: 0, versions: { model: 'none', schema: '1', rules: LINKER_VERSION }, limits: { pages: 3, steps: 20, seconds: 30 }, ...(c.from === 'text' ? { documentText: c.text } : {}) });
/** Goes through the reading steps. A covered part stops at "needs evidence" until the user decides. */
export function readingState(c: Choice): State {
  let s = begin('import');
  for (const e of ['done', 'done', c.from === 'du' && c.covered ? 'unread' : 'done'] as const) { const n = next(s, e); if ('error' in n) throw new Error('controller'); s = n; }
  return s;
}
export { acceptResult };

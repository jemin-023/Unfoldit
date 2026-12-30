/** Turns a choice on the screen into what is saved. The core works it out, the store keeps it, and nothing here is put into words. */
import {
  acceptResult, begin, createJob, draftCase, duCase, evidenceAsOf, linkWithChoices, next, parseDate, propagate, currentEvidence, readDraft, readSources,
  type Asked, type Coverage, type DraftResult, type DraftView, type DuInput, type DuView, type Link, type LinkChoice, type SourceEntry, type SourceEvent, type State,
} from '@unfoldit/core';
import { useId, type Change, type Goal, type NewCase, type OpenCase, type SavedDocument, type SavedEvaluation, type SavedFact, type SavedUse } from '@unfoldit/store';
import demo from '@unfoldit/fixtures/records/ons-demo.json' with { type: 'json' };
import ons from '@unfoldit/fixtures/records/ons-claims.json' with { type: 'json' };
import pool from '@unfoldit/fixtures/records/source-pool.json' with { type: 'json' };
import { CHECKED_ON, DU, noticesFor, pages } from './example.ts';

export const RULES_VERSION = 'du-worked-example-1', LINKER_VERSION = 'practice-12';
export const EXAMPLE_DATE = '2026-12-18';
export const entries = [...ons.sources, ...pool.sources] as unknown as SourceEntry[];
export const { claims, evidence } = readSources(entries);
const ONS_CLAIM = 'ons-tus-2024/staff-management/supervisors';
/** What was known the day before the ONS correction. */
const earlier = evidenceAsOf(evidence, parseDate('2024-11-20')!);
const correction: SourceEvent = { id: 'ons-2024-11-21', kind: 'correction', claimId: ONS_CLAIM, version: currentEvidence(evidence, ONS_CLAIM)! };
export const onsText = demo.text;

// The DU example

export interface DuFacts { date: string; coverage: Coverage; covered: boolean }
export const duInput = (f: DuFacts, history: readonly Asked[]): DuInput => ({ ...DU, notices: noticesFor(f.covered), withdrawalDate: f.date, coverage: f.coverage, history, checkedOn: CHECKED_ON });
const duEvaluation = (f: DuFacts, history: readonly Asked[]): SavedEvaluation => {
  const view = duCase(duInput(f, history));
  return { checkedOn: CHECKED_ON, rulesVersion: RULES_VERSION, sourceVersions: Object.fromEntries(pages(f.covered).map((p) => [p.id, p.digest])), status: view.status, attention: view.attention, result: view };
};
const duFacts = (f: DuFacts): SavedFact[] => [
  { name: 'withdrawalDate', state: 'known', type: 'date', value: f.date, standing: 'actual', source: 'user' },
  // The user's word about an official list is not the list. It stays a supposition.
  f.coverage === 'yes' || f.coverage === 'no' ? { name: 'officialCoverage', state: 'known', type: 'boolean', value: String(f.coverage === 'yes'), standing: 'hypothetical', source: 'user' }
    : { name: 'officialCoverage', state: f.coverage === 'dont-know' ? 'unavailable' : 'absent', type: null, value: null, standing: 'hypothetical', source: 'user' },
];
const duDocuments = (caseId: string, version: number, covered: boolean): SavedDocument[] => pages(covered).map((p) => ({
  id: `${caseId}/v${version}/${p.id}`, kind: 'notice', sourceId: p.id, sourceDigest: p.digest, title: p.title, lines: p.lines.map((l) => ({ line: l.line, text: l.text, box: JSON.stringify(l.boxes) })),
}));
export const isCovered = (documents: readonly SavedDocument[]) => documents.some((d) => d.sourceDigest?.endsWith('+cover'));
export function factsOf(c: OpenCase): DuFacts {
  const of = (n: string) => c.facts.find((f) => f.name === n), cover = of('officialCoverage');
  return { date: of('withdrawalDate')?.value ?? '', coverage: cover?.state === 'known' ? (cover.value === 'true' ? 'yes' : 'no') : cover?.state === 'unavailable' ? 'dont-know' : 'not-answered', covered: isCovered(c.documents) };
}
export function newDuCase(id: string, title: string, goal: Goal, covered: boolean): NewCase {
  const f: DuFacts = { date: EXAMPLE_DATE, coverage: 'not-answered', covered };
  return { id, kind: 'du', goal, title, documents: duDocuments(id, 1, covered), facts: duFacts(f), evaluation: duEvaluation(f, []) };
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
  return { note: { kind: 'pages' }, documents: duDocuments(c.id, c.revision + 1, false), evaluation: duEvaluation(f, askedNow(c)) };
}
/** What would happen on another day. Nothing about it is saved. */
export const whatIf = (c: OpenCase, date: string): DuView => duCase(duInput({ ...factsOf(c), date, coverage: 'not-answered' }, []));

// Texts

const plainText = (t: string) => t.replaceAll('\r\n', '\n').replaceAll('\r', '\n');
export const textOf = (documents: readonly SavedDocument[]) => documents[0]?.lines.map((l) => l.text ?? '').join('\n') ?? '';
export type Relink = (choices: ReadonlyMap<string, readonly LinkChoice[]>) => { links: Link[]; evaluation: SavedEvaluation };
interface TextParts { draft: DraftResult; relink: Relink; uses: SavedUse[] }
function parts(documentId: string, text: string, isExample: boolean): TextParts {
  const draft = readDraft(text, documentId), known = isExample ? earlier : evidence;
  const ids = new Map(draft.kind === 'read' ? draft.uses.map((u) => [u.id, useId(documentId, u)]) : []);
  const relink: Relink = (choices) => {
    const made = draft.kind === 'read' ? linkWithChoices(draft, claims, known, new Map([...ids].map(([own, saved]) => [own, choices.get(saved) ?? []]))) : [];
    const effects = isExample && draft.kind === 'read' ? propagate(draft, made, known, correction, []) : [];
    const v = draftCase({ draft, links: made, claims, evidence: known, checkedOn: CHECKED_ON, effects, decided: new Set([...ids].filter(([, saved]) => choices.get(saved)?.length).map(([own]) => own)) });
    const view: DraftView = { ...v, rows: v.rows.map((r) => ({ ...r, useId: ids.get(r.useId)! })), effects: v.effects.map((e) => ({ ...e, useId: ids.get(e.useId)! })) };
    return {
      links: made.map((l) => ({ ...l, useId: ids.get(l.useId)! })),
      evaluation: { checkedOn: CHECKED_ON, rulesVersion: LINKER_VERSION, sourceVersions: Object.fromEntries(entries.map((e) => [e.id, e.published])), status: view.status, attention: view.attention, result: view },
    };
  };
  const uses = draft.kind === 'read' ? draft.uses.map((u): SavedUse => { const s = draft.statements.find((x) => x.id === u.statementId)!; return { id: ids.get(u.id)!, documentId, start: u.start, end: u.end, operation: u.operation, words: u.expectedText, statement: text.slice(s.start, s.end) }; }) : [];
  return { draft, relink, uses };
}
export type TextProblem = 'too-long' | 'unsupported' | 'empty';
/** Refused before anything is written, never cut. */
export function textProblem(text: string): TextProblem | null {
  if (!text.trim()) return 'empty';
  const d = readDraft(plainText(text), 'check');
  return d.kind === 'read' ? null : d.reason === 'too-long' ? 'too-long' : 'unsupported';
}
export function newTextCase(id: string, kind: 'text' | 'ons', goal: Goal, title: string, documentTitle: string, raw: string, stagingId?: string): NewCase {
  const text = plainText(raw), documentId = `${id}/text`, p = parts(documentId, text, kind === 'ons'), first = p.relink(new Map());
  return {
    id, kind, goal, title, facts: [], evaluation: first.evaluation, links: first.links, uses: p.uses, ...(stagingId ? { stagingId } : {}),
    documents: [{ id: documentId, kind: 'text', sourceId: null, sourceDigest: null, title: documentTitle, lines: text.split('\n').map((t, i) => ({ line: i + 1, text: t, box: null })) }],
  };
}
export const relinkFor = (c: OpenCase): Relink => parts(c.documents[0]!.id, textOf(c.documents), c.kind === 'ons').relink;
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

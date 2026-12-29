/** Shared by the tests: the hand-typed sources and a short way to link a text. */
import { evidenceAsOf, linkDraft, parseDate, readDraft, readSources, type Draft, type Link, type LinkDecision, type SourceEntry } from '../src/index.ts';
import { readJson } from '../../fixtures/src/index.ts';

export const entries = ['records/ons-claims.json', 'records/source-pool.json'].flatMap((f) => (readJson(f) as { sources: SourceEntry[] }).sources);
export const { claims, evidence } = readSources(entries);
/** The day before the ONS correction was published. */
export const earlier = evidenceAsOf(evidence, parseDate('2024-11-20')!);
export const claimIs = (id: string) => (id.startsWith('ons:') ? `ons-tus-2024/staff-management/${id.slice(4)}` : id);

export function read(text: string): Draft { const d = readDraft(text, 'r1'); if (d.kind !== 'read') throw new Error(d.reason); return d; }
export function link(text: string, more: { evidence?: typeof evidence; decisions?: LinkDecision[]; claims?: typeof claims } = {}): { draft: Draft; links: Link[]; rows: [string, string, string | null][] } {
  const draft = read(text), links = linkDraft(draft, more.claims ?? claims, more.evidence ?? evidence, more.decisions ?? []);
  return { draft, links, rows: draft.uses.map((u, i) => [u.expectedText, links[i]!.status, links[i]!.supportSets[0]?.[0]?.claimId ?? null]) };
}

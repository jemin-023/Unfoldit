/** Which case may be used for what. Something seen while building can never test the product again, and neither can its relatives. */
import { PROTOCOL, type StudyId } from './protocol.ts';
import { random, shuffle } from './stats.ts';

export interface Family { id: string; type: string; issuer: string; template: string; source: string }
export interface Case { id: string; study: StudyId | null; state: 'development' | 'unseen'; issuer?: string; template?: string; source?: string; /** Set when somebody looked at it to fix the product. */ debugged?: string }
export interface Seal { on: string; keeper: string; files: string[] }
export interface Register { schema: 1; cases: Case[]; holdout: Seal | null }

const TIES = ['issuer', 'template', 'source'] as const;
/** Groups that share an issuer, a template or a source, directly or over others. */
export function related<T extends Partial<Record<(typeof TIES)[number], string>>>(all: readonly T[]): T[][] {
  const parent = all.map((_, i) => i), top = (i: number): number => (parent[i] === i ? i : (parent[i] = top(parent[i]!)));
  for (const tie of TIES) { const first = new Map<string, number>(); all.forEach((x, i) => { const v = x[tie]?.trim().toLowerCase(); if (!v) return; const f = first.get(v); if (f === undefined) first.set(v, i); else parent[top(i)] = top(f); }); }
  const groups = new Map<number, T[]>(); all.forEach((x, i) => { const t = top(i), g = groups.get(t); if (g) g.push(x); else groups.set(t, [x]); });
  return [...groups.values()];
}

export function registerProblems(r: Register): string[] {
  const out: string[] = [], seen = new Set<string>();
  for (const c of r.cases) {
    if (seen.has(c.id)) out.push(`${c.id}: registered twice`); seen.add(c.id);
    if (c.debugged && c.state !== 'development') out.push(`${c.id}: was used to fix something, so it is development data`);
    if (c.state === 'unseen' && (!c.issuer || !c.template || !c.source)) out.push(`${c.id}: an unseen case names its issuer, template and source family`);
  }
  for (const g of related(r.cases)) if (g.some((c) => c.state === 'development')) for (const c of g) if (c.state === 'unseen') out.push(`${c.id}: is related to a development case`);
  if (r.holdout) { if (!r.holdout.keeper.trim()) out.push('the holdout has no keeper'); if (!r.holdout.files.length || r.holdout.files.some((d) => !/^[0-9a-f]{64}$/.test(d))) out.push('the holdout is not sealed by digests'); }
  return out;
}

/** 40 for development and 80 unseen, 10 and 20 of each type, with no relatives across. Null when the families do not allow it. */
export function split(families: readonly Family[], seed: number = PROTOCOL.seed, tries = 4000): { development: string[]; unseen: string[] } | null {
  const { size } = PROTOCOL.studies['whole-case'], each = size.eachType - size.unseenEachType, next = random(seed), groups = related(families);
  if (families.length !== size.families || new Set(families.map((f) => f.id)).size !== families.length || size.types.some((t) => families.filter((f) => f.type === t).length !== size.eachType)) return null;
  const sizes = groups.map((g) => size.types.map((t) => g.filter((f) => f.type === t).length));
  for (let n = 0; n < tries; n++) {
    const left = size.types.map(() => each), taken = new Set<number>();
    for (const i of shuffle(groups.map((_, k) => k), next)) if (sizes[i]!.every((s, t) => s <= left[t]!)) { taken.add(i); sizes[i]!.forEach((s, t) => { left[t]! -= s; }); }
    if (left.every((x) => x === 0)) { const ids = (inside: boolean) => groups.flatMap((g, i) => (taken.has(i) === inside ? g.map((f) => f.id) : [])).sort(); return { development: ids(true), unseen: ids(false) }; }
  }
  return null;
}

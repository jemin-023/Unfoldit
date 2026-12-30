/** Puts possible figures in order by the words they share with the text. It only decides what is asked first. It never makes a link. */
import { plain, type Draft } from './draft.ts';
import { currentEvidence, type Claim, type EvidenceVersion, type Link, type Unit, type Use } from './model.ts';
import { cmp, type Decimal } from './values.ts';

/** Word stems, cut roughly: only the same cut on both sides matters. */
export const stemsOf = (text: string): Set<string> => new Set((plain(text).match(/\p{L}[\p{L}\p{M}]{2,}/gu) ?? []).map((w) => w.replace(/(?:ing|ed|es|s)$/, '')));
export interface Around { near: Set<string>; wide: Set<string> }
/** The words of the sentence, and those of the two sentences before it. */
export function around(draft: Draft, use: Use): Around {
  const at = draft.statements.findIndex((s) => s.id === use.statementId), s = draft.statements[at]!;
  return { near: stemsOf(draft.text.slice(s.start, s.end)), wide: at ? stemsOf(draft.text.slice(draft.statements[Math.max(0, at - 2)]!.start, draft.statements[at - 1]!.end)) : new Set() };
}
export interface Rankable { id: string; words: string; values: readonly Decimal[]; unit: Unit | null }
export interface Ranked { id: string; score: number; sameValue: boolean }
const SAME = 3;

export class Ranker {
  readonly #items: { item: Rankable; bag: Set<string> }[]; readonly #weight = new Map<string, number>();
  constructor(items: readonly Rankable[]) {
    this.#items = items.map((item) => ({ item, bag: stemsOf(item.words) }));
    // A word that few of them have says more than one that all have.
    const count = new Map<string, number>(); for (const { bag } of this.#items) for (const w of bag) count.set(w, (count.get(w) ?? 0) + 1);
    for (const [w, n] of count) this.#weight.set(w, 1 / n);
  }
  /** Best first. Of two that are as good, the order does not depend on anything but their names. */
  order(use: Pick<Use, 'value' | 'unit'>, a: Around): Ranked[] {
    return this.#items.map(({ item, bag }) => {
      let score = 0;
      for (const w of bag) { const g = this.#weight.get(w)!; if (a.near.has(w)) score += g; else if (a.wide.has(w)) score += g / 2; }
      const sameValue = use.value !== null && (use.unit === null || use.unit === item.unit) && item.values.some((v) => cmp(v, use.value!) === 0);
      return { id: item.id, score: score + (sameValue ? SAME : 0), sameValue };
    }).sort((x, y) => y.score - x.score || (x.id < y.id ? -1 : 1));
  }
}
export function claimRanker(claims: readonly Claim[], evidence: readonly EvidenceVersion[]): Ranker {
  return new Ranker(claims.map((c) => { const e = currentEvidence(evidence, c.id), a = c.aliases; return { id: c.id, unit: c.unit, values: e ? [e.value] : [], words: [c.metric, c.group, c.geography, c.method, c.period.label, ...a.metric.flat(), ...a.group, ...a.source].join(' ') }; }));
}
export const MOST_OFFERED = 6;
/** Rank contextual candidates first. Figures that only share the value can fill the remaining places. */
export function ranked(draft: Draft, links: readonly Link[], ranker: Ranker, rejected: (useId: string) => ReadonlySet<string> = () => new Set()): Link[] {
  const by = new Map(draft.uses.map((u) => [u.id, u]));
  return links.map((l) => {
    const u = by.get(l.useId);
    if (!u || l.status !== 'not-sure' || u.value === null || u.operation === 'compares' || u.operation === 'majority') return l;
    const no = rejected(l.useId), contextual = new Set(l.candidates);
    const list = ranker.order(u, around(draft, u)).filter((r) => !no.has(r.id));
    const suggested = list.filter((r) => contextual.has(r.id));
    const sameValue = list.filter((r) => r.sameValue && !contextual.has(r.id));
    return { ...l, candidates: [...suggested, ...sameValue].slice(0, MOST_OFFERED).map((r) => r.id) };
  });
}

/**
 * The user's own link decisions, applied around the linker. The linker matches a decision by its words, so two copies of one
 * sentence would share it, and a "yes" would outlive a later "no". Here each decision belongs to one place in one document.
 */
import type { Draft } from './draft.ts';
import { linkDraft } from './linker.ts';
import type { Claim, EvidenceVersion, Link, LinkDecision, Use } from './model.ts';

/** One decision about one use. A reset is a decision too. */
export type LinkChoice = { choice: 'confirm' | 'reject'; claimId: string; evidenceVersionId: string } | { choice: 'reset' };
export interface ChoiceState {
  confirmed: { claimId: string; evidenceVersionId: string } | null;
  rejected: { claimId: string; evidenceVersionId: string }[];
  /** After a "yes" or a reset, only the user links this use again. A refresh never does. */
  byHand: boolean;
}
export const NO_CHOICE: ChoiceState = { confirmed: null, rejected: [], byHand: false };

/** The whole history of one use, oldest first, boiled down to what holds now. */
export function currentChoice(history: readonly LinkChoice[]): ChoiceState {
  return history.reduce<ChoiceState>((now, c) => {
    if (c.choice === 'reset') return { confirmed: null, rejected: [], byHand: true };
    const it = { claimId: c.claimId, evidenceVersionId: c.evidenceVersionId }, others = now.rejected.filter((r) => r.claimId !== it.claimId || r.evidenceVersionId !== it.evidenceVersionId);
    if (c.choice === 'confirm') return { confirmed: it, rejected: others, byHand: true };
    return { confirmed: now.confirmed?.claimId === it.claimId ? null : now.confirmed, rejected: [...others, it], byHand: now.byHand };
  }, NO_CHOICE);
}

/** The claim and the version have to belong together. Either one alone is not enough. */
export const matchesEvidence = (c: { claimId: string; evidenceVersionId: string }, claims: readonly Claim[], evidence: readonly EvidenceVersion[]): boolean =>
  claims.some((x) => x.id === c.claimId) && evidence.some((e) => e.id === c.evidenceVersionId && e.claimId === c.claimId);

export const NOT_LINKED_YET = 'The figure it rests on is not linked yet.', RESET = 'You reset this link. Only you can link it again.', NOTHING_CONFIRMED = 'You have not confirmed a figure for this.';
const linked = (l: Link) => l.status === 'automatic' || l.status === 'confirmed';

export function linkWithChoices(draft: Draft, claims: readonly Claim[], evidence: readonly EvidenceVersion[], choices: ReadonlyMap<string, readonly LinkChoice[]>): Link[] {
  const statement = (u: Use) => { const s = draft.statements.find((x) => x.id === u.statementId)!; return draft.text.slice(s.start, s.end); };
  const occurrence = (u: Use) => draft.uses.filter((x) => x.statementId === u.statementId && x.expectedText === u.expectedText && x.start < u.start).length;
  const words = (u: Use) => ({ statementText: statement(u), useText: u.expectedText, occurrence: occurrence(u) });
  const key = (u: Use) => JSON.stringify(words(u)), copies = new Map<string, number>();
  for (const u of draft.uses) copies.set(key(u), (copies.get(key(u)) ?? 0) + 1);

  const state = new Map(draft.uses.map((u) => [u.id, currentChoice((choices.get(u.id) ?? []).filter((c) => c.choice === 'reset' || matchesEvidence(c, claims, evidence)))]));
  const forLinker = (u: Use): LinkDecision[] => {
    const { confirmed, rejected } = state.get(u.id)!, at = words(u);
    return confirmed ? [{ ...at, ...confirmed, choice: 'confirm' }] : rejected.map((r) => ({ ...at, ...r, choice: 'reject' }));
  };
  const single = draft.uses.filter((u) => copies.get(key(u)) === 1).flatMap(forLinker);
  const base = linkDraft(draft, claims, evidence, single);

  // A copy is worked out in a run of its own, and only its own row is taken from that run.
  const alone = new Map<string, Link[]>();
  for (const u of draft.uses) if (copies.get(key(u))! > 1 && forLinker(u).length) alone.set(u.id, linkDraft(draft, claims, evidence, [...single, ...forLinker(u)]));

  const byId = new Map(draft.uses.map((u) => [u.id, u]));
  const restsOn = (u: Use): Set<string> => {
    const seen = new Set<string>(), queue = [...u.upstream];
    while (queue.length) { const id = queue.pop()!; if (!seen.has(id)) { seen.add(id); queue.push(...(byId.get(id)?.upstream ?? [])); } }
    return seen;
  };
  const open = (l: Link, reason: string): Link => ({ ...l, status: 'not-sure', pass: 3, supportSets: [], reasons: [reason] });
  const links = draft.uses.map((u, i): Link => {
    const bases = [...restsOn(u)].filter((id) => alone.has(id)), own = alone.get(u.id);
    // Copies decided one by one, both under this use: no single run has them both right.
    const l = own ? own[i]! : bases.length === 1 ? alone.get(bases[0]!)![i]! : base[i]!;
    if (bases.length > (own ? 0 : 1) && l.status !== 'confirmed') return open(l, NOT_LINKED_YET);
    const s = state.get(u.id)!;
    if (!s.byHand || s.confirmed || l.status === 'no-link') return l;
    const left = l.candidates.filter((c) => !s.rejected.some((r) => r.claimId === c));
    return open({ ...l, candidates: left }, s.rejected.length ? NOTHING_CONFIRMED : RESET);
  });
  // A comparison cannot stay linked to a figure that is no longer linked.
  const now = new Map(links.map((l) => [l.useId, l]));
  for (let changed = true; changed;) {
    changed = false;
    for (const u of draft.uses) {
      const l = now.get(u.id)!;
      if (l.status === 'automatic' && u.upstream.length && !state.get(u.id)!.confirmed && u.upstream.some((id) => state.get(id)?.byHand && !linked(now.get(id)!))) { now.set(u.id, open(l, NOT_LINKED_YET)); changed = true; }
    }
  }
  return draft.uses.map((u) => now.get(u.id)!);
}

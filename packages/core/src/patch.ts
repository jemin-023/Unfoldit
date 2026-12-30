/**
 * Proposals for the user's own text, and what stays the same passage when the text is edited.
 * The earlier figure is only used to find candidates. The user's decisions are checked against every version first.
 */
import type { Draft } from './draft.ts';
import { linkWithChoices, matchesEvidence, NOT_LINKED_YET, type LinkChoice } from './link-choices.ts';
import { currentEvidence, type Claim, type EditDecision, type EvidenceVersion, type Link, type Use } from './model.ts';
import { applyEvent, propagate, type Effect, type SourceEvent } from './propagate.ts';
import { cmp } from './values.ts';

export const ALREADY_NEW = 'It already uses the corrected figure.', WORDS_CHANGED = 'You changed the words around this figure. Say again whether it is still this one.', LOOKS_ALIKE = 'This passage looks like another one, and the text around them changed. Say which figure it is.', TWO_FIT = 'The earlier and the corrected edition point to different figures here.';

type Choices = ReadonlyMap<string, readonly LinkChoice[]>;
const linked = (l: Link | undefined): boolean => !!l && (l.status === 'automatic' || l.status === 'confirmed');
const claimsOf = (l: Link) => new Set(l.supportSets.flat().map((s) => s.claimId));
const sameClaims = (a: Link, b: Link) => { const x = claimsOf(a), y = claimsOf(b); return x.size === y.size && [...x].every((c) => y.has(c)); };
const open = (l: Link, reason: string, candidates = l.candidates): Link => ({ ...l, status: 'not-sure', pass: 3, supportSets: [], reasons: [reason], candidates });

/** Everything known after the given events, with withdrawn figures marked. */
export const after = (base: readonly EvidenceVersion[], events: readonly SourceEvent[]): EvidenceVersion[] => events.reduce<EvidenceVersion[]>((e, x) => applyEvent(e, x), [...base]);

/** "This figure is mine" and "this figure is not mine" are said about a figure, so they hold for each edition of it. */
function onto(choices: Choices, claims: readonly Claim[], history: readonly EvidenceVersion[], evidence: readonly EvidenceVersion[]): Map<string, LinkChoice[]> {
  return new Map([...choices].map(([use, list]) => [use, list.flatMap((c): LinkChoice[] => {
    if (c.choice === 'reset') return [c];
    if (!matchesEvidence(c, claims, history)) return [];
    const e = currentEvidence(evidence, c.claimId);
    return e ? [{ ...c, evidenceVersionId: e.id }] : [];
  })]));
}

export interface TextInput {
  draft: Draft; claims: readonly Claim[];
  /** What was known before any event. */
  base: readonly EvidenceVersion[];
  /** Every version that ever existed for this app, so that no decision is lost because its edition is not in use. */
  history: readonly EvidenceVersion[];
  events: readonly SourceEvent[];
  /** Used when no event was taken in yet, for a case that already knew more than the base. */
  knew?: readonly EvidenceVersion[];
  choices: Choices;
}
/** Links worked out from the text. A use of the earlier figure keeps its link to it, unless the user's own decisions stand against it. */
export function linksFor(i: TextInput): Link[] {
  const history = after(i.history, i.events);
  const link = (evidence: readonly EvidenceVersion[]) => linkWithChoices(i.draft, i.claims, evidence, onto(i.choices, i.claims, history, evidence));
  if (!i.events.some((e) => e.kind === 'correction')) return link(i.knew ?? i.base);
  const old = link(i.base), now = link(after(i.base, i.events).map(({ withdrawn: _, ...e }) => e));
  return i.draft.uses.map((_, k): Link => {
    const a = old[k]!, b = now[k]!;
    if (linked(a) && b.status === 'automatic' && !sameClaims(a, b)) return open(b, TWO_FIT, [...new Set([...a.candidates, ...b.candidates])]);
    return linked(a) || !linked(b) ? a : b;
  });
}

export interface Declined { useId: string; evidenceVersionId: string }
const WEIGHT: Record<Effect['action'], number> = { unsupported: 7, blocked: 6, change: 5, ask: 4, 'flag-current': 4, refresh: 3, keep: 2, untouched: 1 };
/** What all events together mean for each use, one row for each. A declined change stays declined for that edition, however it would be written. */
export type Reviewed = Effect & { event: SourceEvent };
export function reviewText(i: { draft: Draft; links: readonly Link[]; base: readonly EvidenceVersion[]; events: readonly SourceEvent[]; declined: readonly Declined[] }): Reviewed[] {
  const best = new Map<string, Reviewed>(), outdated = new Map<string, string>();
  let known = [...i.base];
  for (const [n, event] of i.events.entries()) {
    // Only the last correction of a figure counts. One that was corrected again must not be offered any more.
    if (event.kind === 'correction' && i.events.slice(n + 1).some((x) => x.kind === 'correction' && x.claimId === event.claimId)) { known = applyEvent(known, event); continue; }
    const rests = (useId: string) => event.kind === 'correction' && i.links.find((l) => l.useId === useId)?.supportSets.flat().some((s) => s.evidenceVersionId === event.version.id);
    const said = event.kind === 'correction' ? i.declined.filter((d) => d.evidenceVersionId === event.version.id) : [];
    const first = propagate(i.draft, i.links, known, event, []);
    const decisions = first.flatMap((e): EditDecision[] => (e.action === 'change' && said.some((d) => d.useId === e.useId) ? [{ useId: e.useId, evidenceVersionId: said[0]!.evidenceVersionId, newText: e.newText!, choice: 'decline' }] : []));
    const all = decisions.length ? propagate(i.draft, i.links, known, event, decisions) : first;
    for (const one of all) {
      // A newer figure by another method says two things about one place. They stay together in one row.
      const flag = event.kind === 'later-release' && all.some((x) => x.useId === one.useId && x.action === 'flag-current'), block = flag ? all.find((x) => x.useId === one.useId && x.action === 'blocked') : undefined;
      if (block === one) continue;
      const e: Effect = block && one.action === 'flag-current' ? { ...one, reason: `${one.reason}\n${block.reason}` } : one;
      if (e.action === 'flag-current') outdated.set(e.useId, e.reason);
      const row: Reviewed = e.action === 'refresh' && rests(e.useId) ? { ...e, event, action: 'keep', reason: ALREADY_NEW, history: null } : { ...e, event }, last = best.get(e.useId);
      // Of two that weigh the same, the one about this very figure says more.
      const own = i.links.find((l) => l.useId === e.useId)?.supportSets.flat().some((s) => s.claimId === event.claimId);
      if (!last || WEIGHT[row.action] > WEIGHT[last.action] || (own && row.action === last.action)) best.set(e.useId, row);
    }
    known = applyEvent(known, event);
  }
  // Something weightier may come first for the same words. That a newer figure is out is still said beside it.
  return i.draft.uses.flatMap((u) => { const row = best.get(u.id), also = outdated.get(u.id); return !row ? [] : also && row.action !== 'flag-current' ? { ...row, reason: `${row.reason}\n${also}` } : row; });
}
/** Whether an event has anything to say about this text. A case it does not touch gets no new version. */
export const concerns = (effects: readonly Effect[]): boolean => effects.some((e) => !['keep', 'untouched'].includes(e.action) || /earlier edition|still supports/.test(e.reason));

export interface Clash { passages: { useId: string; start: number; end: number; text: string }[] }
/** A comparison and its figure, both in the text as it stands, that do not fit each other. */
export function clashes(draft: Draft, links: readonly Link[]): Clash[] {
  const by = new Map(draft.uses.map((u) => [u.id, u])), link = new Map(links.map((l) => [l.useId, l])), at = (u: Use) => ({ useId: u.id, start: u.start, end: u.end, text: u.expectedText });
  return draft.uses.flatMap((u): Clash[] => {
    if (!u.comparator || u.threshold === null || !linked(link.get(u.id))) return [];
    return u.upstream.flatMap((id): Clash[] => {
      const b = by.get(id);
      if (!b?.value || !linked(link.get(id))) return [];
      const c = cmp(b.value, u.threshold!);
      return (u.comparator!.side === 'below' ? c < 0 : c > 0) ? [] : [{ passages: [at(b), at(u)] }];
    });
  });
}

// Editing

export interface Splice { start: number; end: number; text: string }
export type SpliceRefusal = 'moved' | 'inside-a-word';
/** One replacement. The words there must be exactly the expected ones, and they must stand by themselves. */
export function splice(text: string, s: Splice, expected: string): { text: string } | { refused: SpliceRefusal } {
  if (text.slice(s.start, s.end) !== expected || !expected) return { refused: 'moved' };
  const word = /[\p{L}\p{M}\p{N}]/u, inside = (a: string | undefined, b: string | undefined) => !!a && !!b && word.test(a) && word.test(b);
  if (inside(text[s.start - 1], expected[0]) || inside(expected.at(-1), text[s.end])) return { refused: 'inside-a-word' };
  return { text: text.slice(0, s.start) + s.text + text.slice(s.end) };
}

/** The parts that differ, found line by line and then word by word. Beyond a size that a phone can compare, a part counts as rewritten. */
export function difference(a: string, b: string): Splice[] {
  const compare = (x: string[], y: string[], offset: number, refine: boolean): Splice[] => {
    let head = 0, tail = 0;
    while (head < x.length && head < y.length && x[head] === y[head]) head++;
    while (tail < x.length - head && tail < y.length - head && x[x.length - 1 - tail] === y[y.length - 1 - tail]) tail++;
    const p = x.slice(head, x.length - tail), q = y.slice(head, y.length - tail);
    let at = offset + x.slice(0, head).join('').length;
    if (!p.length && !q.length) return [];
    const out: Splice[] = [], put = (from: string[], to: string[]) => {
      const old = from.join(''), text = to.join('');
      if (old || text) out.push(...(refine && old && text ? compare(old.match(WORDS) ?? [], text.match(WORDS) ?? [], at, false) : [{ start: at, end: at + old.length, text }]));
      at += old.length;
    };
    if (p.length * q.length > 1_000_000) { put(p, q); return out; }
    const w = q.length + 1, best = new Uint32Array((p.length + 1) * w);
    for (let i = p.length - 1; i >= 0; i--) for (let j = q.length - 1; j >= 0; j--) best[i * w + j] = p[i] === q[j] ? best[(i + 1) * w + j + 1]! + 1 : Math.max(best[(i + 1) * w + j]!, best[i * w + j + 1]!);
    let i = 0, j = 0, from = 0, to = 0;
    while (i < p.length && j < q.length) {
      if (p[i] === q[j]) { put(p.slice(from, i), q.slice(to, j)); at += p[i]!.length; from = ++i; to = ++j; } else if (best[(i + 1) * w + j]! >= best[i * w + j + 1]!) i++; else j++;
    }
    put(p.slice(from), q.slice(to));
    return out;
  };
  return compare(a.match(/[^\n]*\n|[^\n]+$/g) ?? [], b.match(/[^\n]*\n|[^\n]+$/g) ?? [], 0, true);
}
const WORDS = /[\p{L}\p{M}\p{N}%₹£.,]*[\p{L}\p{M}\p{N}%]|\s+|[^\s]/gu;

const statementOf = (d: Draft, u: Use) => d.statements.find((s) => s.id === u.statementId)!;
const saysAround = (d: Draft, u: Use) => { const s = statementOf(d, u); return `${d.text.slice(s.start, u.start)}\u0000${d.text.slice(u.end, s.end)}`; };
const paragraph = (d: Draft, u: Use) => { const from = Math.max(0, d.text.lastIndexOf('\n\n', u.start)), to = d.text.indexOf('\n\n', u.end); return `${d.text.slice(from, u.start)}\u0000${d.text.slice(u.end, to < 0 ? undefined : to)}`.trim(); };
const family = (u: Use) => (u.operation === 'says-current' ? 'states' : u.operation);

export interface Carried {
  /** New use, and the use it was before the edit. A use without a partner is new. */
  was: Map<string, string>; links: Link[];
}
/**
 * Takes the links along when the text changes. They are never worked out again from the new words alone, because a corrected text
 * would then lose the link of a quotation. `only` is the one use that an accepted or undone change is about; without it the user edited freely.
 */
export function carryOver(i: { before: Draft; links: readonly Link[]; after: Draft; fresh: readonly Link[]; splices: readonly Splice[]; only?: { useId: string; evidenceVersionId: string; claimId: string } }): Carried {
  const { before, after: next } = i, was = new Map<string, string>(), old = new Map(i.links.map((l) => [l.useId, l])), fresh = new Map(i.fresh.map((l) => [l.useId, l]));
  /** Where a place went. A place inside a replaced part goes to the near end of what replaced it. */
  const place = (at: number, end: boolean): number => {
    let shift = 0;
    for (const s of i.splices) {
      if (s.start === s.end) { if (s.start < at || (s.start === at && !end)) shift += s.text.length; else break; } else if (s.end < at || (s.end === at && !end)) shift += s.text.length - (s.end - s.start);
      else if (s.start < at) return s.start + shift + (end ? s.text.length : 0);
      else break;
    }
    return at + shift;
  };
  for (const u of before.uses) {
    const start = place(u.start, false), end = Math.max(start, place(u.end, true)), free = next.uses.filter((n) => family(n) === family(u) && !was.has(n.id));
    const exact = free.find((n) => n.start === start && n.end === end), over = free.filter((n) => n.start < end && n.end > start), hit = exact ?? (over.length === 1 ? over[0] : undefined);
    if (hit) was.set(hit.id, u.id);
  }
  const by = new Map(before.uses.map((u) => [u.id, u])), sameReferences = JSON.stringify(before.references.map((r) => [r.marker, r.text])) === JSON.stringify(next.references.map((r) => [r.marker, r.text]));
  const copies = (d: Draft, words: string) => d.uses.filter((u) => saysAround(d, u) === words).length;
  const links = next.uses.map((n): Link => {
    const u = by.get(was.get(n.id) ?? ''), l = u && old.get(u.id), now = fresh.get(n.id)!;
    if (!u || !l) return now;
    const kept: Link = { ...l, useId: n.id };
    if (i.only) return i.only.useId !== u.id ? kept : { ...kept, supportSets: kept.supportSets.map((set) => set.map((s) => (s.claimId === i.only!.claimId ? { ...s, evidenceVersionId: i.only!.evidenceVersionId } : s))) };
    const words = saysAround(before, u), same = words === saysAround(next, n);
    // A "no" stays a "no" through any edit. Only a figure that was never decided is looked at afresh.
    if (!linked(l)) return same || l.status === 'rejected' ? kept : now;
    const ask = (reason: string) => open(kept, reason, [...claimsOf(l)]);
    const many = Math.max(copies(before, words), copies(next, words));
    if (many > 1 && copies(before, words) !== copies(next, words)) return ask(LOOKS_ALIKE);
    const agrees = now.status === 'automatic' && sameClaims(now, l);
    if (!same) return agrees ? kept : ask(WORDS_CHANGED);
    // The sentence is the same, but what it leans on may not be: a heading, the sentence before it, or the list of references.
    return l.status === 'confirmed' || agrees || (sameReferences && paragraph(before, u) === paragraph(next, n)) || (n.expectedText !== u.expectedText && sameReferences) ? kept : ask(WORDS_CHANGED);
  });
  return { was, links: settle(next, links) };
}
/** A comparison cannot stay linked to a figure that is no longer linked. */
function settle(draft: Draft, links: Link[]): Link[] {
  const now = new Map(links.map((l) => [l.useId, l]));
  for (let changed = true; changed;) { changed = false; for (const u of draft.uses) { const l = now.get(u.id)!; if (l.status === 'automatic' && u.upstream.length && !u.upstream.some((id) => linked(now.get(id)))) { now.set(u.id, open(l, NOT_LINKED_YET)); changed = true; } } }
  return draft.uses.map((u) => now.get(u.id)!);
}
/** After a decision in an edited text: the use it is about, and what leans on it, are worked out again. The others keep their links. */
export function redecide(draft: Draft, kept: readonly Link[], fresh: readonly Link[], decided: string): Link[] {
  const again = new Set([decided]);
  for (let grew = true; grew;) { grew = false; for (const u of draft.uses) if (!again.has(u.id) && u.upstream.some((x) => again.has(x))) { again.add(u.id); grew = true; } }
  return settle(draft, draft.uses.map((u) => (again.has(u.id) ? undefined : kept.find((l) => l.useId === u.id)) ?? fresh.find((l) => l.useId === u.id)!));
}

/** The words of an edit as they stand now, so that exactly this edit can be taken back. */
export function placeOf(u: Use, part: 'figure' | 'side'): { start: number; end: number } | null { return part === 'figure' ? { start: u.start, end: u.end } : u.comparator && { start: u.comparator.start, end: u.comparator.end }; }
/** Gives the uses other names, everywhere they are named. */
export function rename(draft: Draft, name: (u: Use) => string): Draft {
  const to = new Map(draft.uses.map((u) => [u.id, name(u)]));
  return { ...draft, uses: draft.uses.map((u) => ({ ...u, id: to.get(u.id)!, upstream: u.upstream.map((x) => to.get(x)!) })), notes: draft.notes.map((n) => ({ ...n, useId: to.get(n.useId)! })) };
}

/** What a change in a source does to each use, and whether the text as it stands now agrees with itself and its sources. */
import { plain, readDraft, type Draft } from './draft.ts';
import { currentEvidence, type Claim, type EditDecision, type EvidenceVersion, type Link, type Use } from './model.ts';
import { cmp, type Decimal } from './values.ts';

export type SourceEvent =
  | { id: string; kind: 'correction'; claimId: string; version: EvidenceVersion }
  /** A new period. The old figure stays true for its own period. `comparable` is null when nobody has checked. */
  | { id: string; kind: 'later-release'; claimId: string; claim: Claim; version: EvidenceVersion; comparable: boolean | null; difference: string }
  | { id: string; kind: 'withdrawal'; claimId: string }
  | { id: string; kind: 'cosmetic'; claimId: string };

export type Action = 'change' | 'refresh' | 'keep' | 'ask' | 'untouched' | 'flag-current' | 'unsupported' | 'blocked';
export interface Effect {
  useId: string; action: Action; reason: string;
  /** The exact characters a change would replace. Null when nothing would be replaced. */
  span: { start: number; end: number; text: string } | null;
  newText: string | null;
  /** The evidence this use has after the event. A quotation keeps its old one, so a shared reference line is never swapped for both. */
  reference: { evidenceVersionId: string; text: string | null } | null;
  /** How the former figure is known, when that matters. */
  history: string | null;
}

export function applyEvent(evidence: readonly EvidenceVersion[], event: SourceEvent): EvidenceVersion[] {
  if (event.kind === 'withdrawal') return evidence.map((e) => (e.claimId === event.claimId ? { ...e, withdrawn: true } : e));
  if (event.kind === 'cosmetic' || evidence.some((e) => e.id === event.version.id)) return [...evidence];
  return [...evidence, event.version];
}
function alreadyApplied(evidence: readonly EvidenceVersion[], event: SourceEvent): boolean {
  if (event.kind === 'cosmetic') return true;
  if (event.kind === 'withdrawal') { const mine = evidence.filter((e) => e.claimId === event.claimId); return mine.length > 0 && mine.every((e) => e.withdrawn); }
  return evidence.some((e) => e.id === event.version.id);
}

const OPPOSITE: Record<string, string> = {
  below: 'above', within: 'above', under: 'over', beneath: 'above', 'short of': 'above', 'shy of': 'above', 'less than': 'more than', 'lower than': 'higher than', 'fewer than': 'more than',
  misses: 'clears', missed: 'cleared', 'fails to reach': 'exceeds', 'failed to reach': 'exceeded', 'fell short of': 'exceeded', 'falls short of': 'exceeds',
  above: 'below', over: 'under', beyond: 'below', 'more than': 'less than', 'higher than': 'lower than', 'greater than': 'less than', exceeds: 'falls short of', exceeded: 'fell short of',
  clears: 'misses', cleared: 'missed', 'clear of': 'short of', 'ahead of': 'short of', beats: 'misses', beat: 'missed', tops: 'misses', topped: 'missed', passes: 'misses', passed: 'missed', surpasses: 'misses', surpassed: 'missed',
};
/** Writes the new number the way the old one was written: same script, same unit words, same separators. */
function rewrite(use: Use, value: Decimal): string {
  const old = use.expectedText, digits = /[\d०-९][\d०-९,]*(?:\.[\d०-९]+)?/.exec(old);
  let text: string = value;
  if (digits?.[0].includes(',')) text = text.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (digits && /[०-९]/.test(digits[0])) text = text.replace(/\d/g, (d) => String.fromCharCode(0x966 + Number(d)));
  if (digits) return old.slice(0, digits.index) + text + old.slice(digits.index + digits[0].length);
  const unit = /(?:%|per ?cent|percent|minutes?|mins?|pounds?|rupees?)$/i.exec(old);
  return unit ? `${text}${unit[0] === '%' ? '' : ' '}${unit[0]}` : text;
}

const linked = (l: Link) => l.status === 'automatic' || l.status === 'confirmed';
const sourceOf = (claimId: string) => claimId.slice(0, claimId.indexOf('/'));
const usesClaim = (l: Link, claimId: string) => linked(l) && l.supportSets.some((s) => s.some((x) => x.claimId === claimId));
const holds = (use: Use, value: Decimal) => { const c = cmp(value, use.threshold!); return use.comparator!.side === 'below' ? c < 0 : c > 0; };

interface Situation { draft: Draft; links: Map<string, Link>; before: readonly EvidenceVersion[]; after: readonly EvidenceVersion[]; event: SourceEvent; decisions: readonly EditDecision[] }

function effectOf(use: Use, s: Situation): Effect[] {
  const { event } = s, link = s.links.get(use.id);
  const make = (action: Action, reason: string, more: Partial<Effect> = {}): Effect => ({ useId: use.id, action, reason, span: null, newText: null, reference: null, history: null, ...more });
  if (!link || !linked(link)) return [link?.status === 'not-sure' && link.candidates.includes(event.claimId) ? make('ask', 'This may be the figure that changed. Say what it measures and for whom.') : make('untouched', link?.status === 'rejected' ? 'You said this source is not yours.' : 'It is not linked to this source.')];

  const mine = link.supportSets.flat().find((x) => x.claimId === event.claimId), first = link.supportSets[0]![0]!;
  const old = { evidenceVersionId: (mine ?? first).evidenceVersionId, text: (mine ?? first).reference };
  if (!mine) return [link.supportSets.flat().some((x) => sourceOf(x.claimId) === sourceOf(event.claimId)) ? make('keep', 'It uses another figure from this source, and that figure did not change.', { reference: old }) : make('untouched', 'It rests on another source.', { reference: old })];
  if (use.operation === 'quotes-edition') return [make('keep', 'It quotes what the earlier edition said. The words, the edition and its reference stay.', { reference: old })];

  const others = link.supportSets.filter((set) => !set.some((x) => x.claimId === event.claimId));
  const standing = others.filter((set) => set.every((x) => { const e = currentEvidence(s.after, x.claimId); return e && !e.withdrawn; }));
  if (event.kind === 'cosmetic') return [make('keep', 'Only the look of the source changed.', { reference: old })];
  if (event.kind === 'withdrawal') {
    const other = standing[0]?.[0];
    return [other ? make('keep', 'One source was withdrawn. Another one still supports the wording.', { reference: { evidenceVersionId: other.evidenceVersionId, text: other.reference } }) : make('unsupported', 'The source was withdrawn and nothing else supports this.')];
  }
  const now = { evidenceVersionId: event.version.id, text: old.text }, value = event.version.value;
  if (event.kind === 'later-release') {
    if (use.operation !== 'says-current') return [make('keep', 'A newer figure is out, but this one is still right for its own period.', { reference: old })];
    const flag = make('flag-current', `The text says this is current. A figure for ${event.claim.period.label} is out: ${rewrite(use, value)}.`, { reference: old });
    return event.comparable ? [flag] : [flag, make('blocked', `Do not call this a rise or a fall. ${event.difference}`, { reference: old })];
  }

  // A correction of the same figure.
  const set = link.supportSets.find((x) => x.includes(mine))!;
  if (set.length > 1) return [make('ask', 'It rests on several figures together, and one of them changed.', { reference: old })];
  const former = s.before.find((e) => e.id === mine.evidenceVersionId);
  const history = former?.origin === 'documented-by-correction' ? 'The former figure is documented by the correction notice. The earlier edition itself is not archived.' : null;
  const decide = (span: NonNullable<Effect['span']>, newText: string, reason: string): Effect => {
    const said = s.decisions.find((d) => d.useId === use.id && d.evidenceVersionId === event.version.id && d.newText === newText);
    if (said?.choice === 'decline') return make('keep', `You declined this change. The source now supports “${newText}”, and your text says “${span.text}”.`, { reference: old, history });
    return make('change', reason, { span, newText, reference: now, history });
  };
  if (use.comparator && use.threshold !== null) {
    if (holds(use, value)) return [make('refresh', 'The wording is still right with the corrected figure.', { reference: now, history })];
    const word = s.draft.text.slice(use.comparator.start, use.comparator.end), opposite = OPPOSITE[plain(word)];
    if (use.operation !== 'compares' || !opposite || cmp(value, use.threshold) === 0) return [make('ask', 'The wording no longer fits the corrected figure. It needs your own words.', { reference: now, history })];
    return [decide({ start: use.comparator.start, end: use.comparator.end, text: word }, /^\p{Lu}/u.test(word) ? opposite[0]!.toUpperCase() + opposite.slice(1) : opposite, 'The corrected figure is on the other side of your limit. The limit itself is yours and stays.')];
  }
  if (use.value === null) return [make('ask', 'The number in the text could not be read exactly.', { reference: old })];
  if (cmp(use.value, value) === 0) return [make('refresh', 'The figure is the same. Only its evidence is newer.', { reference: now, history })];
  if (standing.length) return [make('ask', 'One source changed and another still supports the old figure. They now disagree.', { reference: old })];
  return [decide({ start: use.start, end: use.end, text: use.expectedText }, rewrite(use, value), 'The source corrected this figure.')];
}

/** Uses that lean on each other in a circle. None of them can be worked out. */
function inLoop(uses: readonly Use[]): Set<string> {
  const by = new Map(uses.map((u) => [u.id, u])), bad = new Set<string>();
  for (const u of uses) {
    const seen = new Set<string>(), queue = [...u.upstream];
    while (queue.length) { const id = queue.pop()!; if (id === u.id) { bad.add(u.id); break; } if (!seen.has(id)) { seen.add(id); queue.push(...(by.get(id)?.upstream ?? [])); } }
  }
  return bad;
}
const looped = (useId: string): Effect => ({ useId, action: 'blocked', reason: 'These statements depend on each other in a circle, so none can be checked.', span: null, newText: null, reference: null, history: null });
const situation = (draft: Draft, links: readonly Link[], evidence: readonly EvidenceVersion[], event: SourceEvent, decisions: readonly EditDecision[]): Situation =>
  ({ draft, links: new Map(links.map((l) => [l.useId, l])), before: evidence, after: applyEvent(evidence, event), event, decisions });

/**
 * One event, one list of effects in reading order. Give it the evidence from before the event.
 * An event that is already in the evidence, or that only changes looks, gives nothing.
 */
export function propagate(draft: Draft, links: readonly Link[], evidence: readonly EvidenceVersion[], event: SourceEvent, decisions: readonly EditDecision[]): Effect[] {
  if (alreadyApplied(evidence, event)) return [];
  const s = situation(draft, links, evidence, event, decisions), loops = inLoop(draft.uses);
  // From the changed figure to the uses that name it, and on to the uses that lean on those.
  const reached = new Set<string>(links.filter((l) => usesClaim(l, event.claimId) || (l.status === 'not-sure' && l.candidates.includes(event.claimId))).map((l) => l.useId));
  for (let grew = true; grew;) { grew = false; for (const u of draft.uses) if (!reached.has(u.id) && u.upstream.some((x) => reached.has(x))) { reached.add(u.id); grew = true; } }
  return draft.uses.flatMap((u): Effect[] => {
    if (loops.has(u.id)) return [looped(u.id)];
    if (reached.has(u.id)) return effectOf(u, s);
    const l = s.links.get(u.id), first = l && linked(l) ? l.supportSets[0]![0]! : null, reference = first && { evidenceVersionId: first.evidenceVersionId, text: first.reference };
    const near = l && linked(l) && l.supportSets.flat().some((x) => sourceOf(x.claimId) === sourceOf(event.claimId));
    return [{ useId: u.id, action: near ? 'keep' : 'untouched', reason: near ? 'It uses another figure from this source, and that figure did not change.' : first ? 'It rests on another source.' : l?.status === 'rejected' ? 'You said this source is not yours.' : 'It is not linked to this source.', span: null, newText: null, reference, history: null }];
  });
}
/** The same answer worked out from scratch for every use, to check the shorter way. */
export function rebuild(draft: Draft, links: readonly Link[], evidence: readonly EvidenceVersion[], event: SourceEvent, decisions: readonly EditDecision[]): Effect[] {
  if (alreadyApplied(evidence, event)) return [];
  const s = situation(draft, links, evidence, event, decisions), loops = inLoop(draft.uses);
  return draft.uses.flatMap((u) => (loops.has(u.id) ? [looped(u.id)] : effectOf(u, s)));
}
/** Puts the given changes into the text. Refuses if the text at a place is not what the change expects. */
export function applyChanges(text: string, effects: readonly Effect[]): string {
  return effects.filter((e) => e.action === 'change' && e.span && e.newText !== null).sort((a, b) => b.span!.start - a.span!.start).reduce((t, e) => {
    if (t.slice(e.span!.start, e.span!.end) !== e.span!.text) throw new RangeError('the text has changed since this was proposed');
    return t.slice(0, e.span!.start) + e.newText + t.slice(e.span!.end);
  }, text);
}

/** A linked use with enough of its surroundings to find it again after the text was edited. */
export interface Tracked { use: Use; link: Link; statement: string; near: string }
const surroundings = (text: string, u: Use) => text.slice(Math.max(0, u.start - 45), u.end + 45);
export const track = (draft: Draft, links: readonly Link[]): Tracked[] => draft.uses.flatMap((use) => {
  const link = links.find((l) => l.useId === use.id), s = draft.statements.find((x) => x.id === use.statementId)!;
  return link && linked(link) ? [{ use, link, statement: draft.text.slice(s.start, s.end), near: surroundings(draft.text, use) }] : [];
});

export interface Conflict {
  kind: 'differs-from-source' | 'comparison-does-not-hold' | 'passage-not-found';
  /** The words involved, at their place in the current text. A comparison shows both sides. */
  passages: { start: number; end: number; text: string }[];
  reason: string;
}
const wordsOf = (t: string) => new Set(plain(t).match(/\p{L}[\p{L}\p{M}]*/gu) ?? []);
const alike = (a: Set<string>, b: Set<string>) => { const both = [...a].filter((x) => b.has(x)).length, all = a.size + b.size - both; return all ? both / all : 0; };
const family = (u: Use) => (u.operation === 'says-current' ? 'states' : u.operation);

/** Always reads the text as it is now. What was accepted or declined earlier plays no part. */
export function checkConsistency(currentText: string, tracked: readonly Tracked[], evidence: readonly EvidenceVersion[]): Conflict[] {
  const draft = readDraft(currentText, 'now');
  if (draft.kind === 'refused') return [{ kind: 'passage-not-found', passages: [], reason: 'The text could not be read.' }];
  const pairs = tracked.flatMap((t, i) => draft.uses.filter((u) => family(u) === family(t.use)).map((u) => {
    const s = draft.statements.find((x) => x.id === u.statementId)!;
    return { i, u, score: alike(wordsOf(t.statement), wordsOf(currentText.slice(s.start, s.end))) + alike(wordsOf(t.near), wordsOf(surroundings(currentText, u))) };
  })).filter((x) => x.score >= 0.4).sort((a, b) => b.score - a.score || a.i - b.i || a.u.start - b.u.start);
  const found = new Map<number, Use>(), taken = new Set<string>();
  for (const { i, u } of pairs) if (!found.has(i) && !taken.has(u.id)) { found.set(i, u); taken.add(u.id); }

  const place = (u: Use) => ({ start: u.start, end: u.end, text: currentText.slice(u.start, u.end) });
  const valueNow = (claimId: string) => { const e = currentEvidence(evidence, claimId); return e && !e.withdrawn ? e.value : null; };
  return tracked.flatMap((t, i): Conflict[] => {
    const u = found.get(i);
    if (!u) return [{ kind: 'passage-not-found', passages: [], reason: `“${t.use.expectedText}” is no longer in the text, so its link cannot be checked.` }];
    if (u.operation === 'quotes-edition') return [];
    if (u.comparator && u.threshold !== null) {
      // The figure as the text gives it now; the source only stands in when the text has none.
      const base = tracked.findIndex((x) => t.use.upstream.includes(x.use.id)), other = base >= 0 ? found.get(base) : undefined;
      const value = other?.value ?? valueNow(t.link.supportSets[0]![0]!.claimId);
      return value === null || holds(u, value) ? [] : [{ kind: 'comparison-does-not-hold', passages: [...(other ? [place(other)] : []), place(u)], reason: `The text gives ${other ? `“${other.expectedText}”` : value}, and that does not fit “${u.expectedText}”.` }];
    }
    const values = t.link.supportSets.filter((x) => x.length === 1).flatMap((x) => valueNow(x[0]!.claimId) ?? []);
    if (u.value === null || !values.length || values.some((v) => cmp(v, u.value!) === 0)) return [];
    return [{ kind: 'differs-from-source', passages: [place(u)], reason: `The text says “${u.expectedText}”. The source now says ${values[0]}.` }];
  });
}

/**
 * Sources that the user adds. Nobody has reviewed them, so they are never "official", and nothing is linked to them by itself:
 * a figure of the text is offered with the exact sentence of the source, and only the user's yes makes the link.
 */
import type { Draft } from './draft.ts';
import { currentChoice, linkWithChoices, type LinkChoice } from './link-choices.ts';
import { readLong } from './long.ts';
import { plain } from './draft.ts';
import type { Claim, EvidenceVersion, Link, Unit, Use } from './model.ts';
import type { SourceEvent } from './propagate.ts';
import { around, MOST_OFFERED, stemsOf } from './rank.ts';
import { cmp, type CivilDate } from './values.ts';
import { COMMON, PEOPLE } from './words.ts';

export interface SuppliedText { id: string; title: string; removed: boolean; versions: readonly { number: number; text: string; addedOn: string }[] }
/** One figure of an added source, with the sentence it stands in. */
export interface Passage { claimId: string; paragraph: number; sourceId: string; title: string; sentence: string; before: string; unit: Unit | null; years: number[] }
export interface Supplied { claims: Claim[]; base: EvidenceVersion[]; all: EvidenceVersion[]; events: SourceEvent[]; passages: Map<string, Passage>; gone: Set<string> }
export const NO_SUPPLIED: Supplied = { claims: [], base: [], all: [], events: [], passages: new Map(), gone: new Set() };

export const YOUR_SOURCE = 'A source you added has this figure in a sentence like it. Say whether it is this one.', NEWER_SAYS = 'The newer version of your source gives another figure.', NEWER_SILENT = 'The newer version of your source no longer says this, and nothing else supports it.', YOU_REMOVED = 'You removed this source, and nothing else supports this.';
export const isSupplied = (claimId: string): boolean => claimId.startsWith('mine-');

/** The same for the same words, whatever else stands in the source. */
function mark(text: string): string { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < text.length; i++) { a = Math.imul(a ^ text.charCodeAt(i), 0x01000193); b = Math.imul(b ^ text.charCodeAt(i), 0x85ebca6b) ^ (b >>> 13); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
const yearsIn = (t: string) => [...new Set((t.match(/\b(?:19|20)\d\d\b/g) ?? []).map(Number))];
interface Found { paragraph: number; form: string; use: Use; sentence: string; before: string; years: number[] }
function figures(text: string): Found[] {
  const d = readLong(text, 'source');
  if (d.kind !== 'read') return [];
  return d.uses.filter((u) => u.value !== null).map((u) => {
    const at = d.statements.findIndex((s) => s.id === u.statementId), s = d.statements[at]!, sentence = d.text.slice(s.start, s.end), first = d.statements[Math.max(0, at - 2)]!;
    // The sentence with every figure left out, and this one marked. Years stay, because another year is another figure.
    let form = '', from = s.start; for (const x of d.uses.filter((y) => y.statementId === s.id && y.numberAt !== null)) { if (x.start < from) continue; form += `${plain(d.text.slice(from, x.start))}${x === u ? '\u0002' : '\u0001'}`; from = x.end; }
    const before = at ? d.text.slice(first.start, s.start).trim() : '', years = yearsIn(sentence);
    return { paragraph: d.text.slice(0, s.start).split(/\n\s*\n/).length, form: (form + plain(d.text.slice(from, s.end))).replace(/\s+/g, ' ').trim(), use: u, sentence, before, years: years.length ? years : yearsIn(before) };
  });
}
const alike = (a: Set<string>, b: Set<string>) => { const both = [...a].filter((x) => b.has(x)).length, all = a.size + b.size - both; return all ? both / all : 0; };

/** Every figure of the added sources, and what a newer version of a source changed. Worked out from the saved words each time. */
export function readSupplied(list: readonly SuppliedText[]): Supplied {
  const out: Supplied = { claims: [], base: [], all: [], events: [], passages: new Map(), gone: new Set() };
  for (const source of list) {
    const sourceId = `mine-${source.id}`, known = new Map<string, Found>(), seen = new Map<string, number>();
    const evidence = (claimId: string, f: Found, v: { number: number; addedOn: string }): EvidenceVersion => { const day = { state: 'known' as const, value: v.addedOn as CivilDate, evidence: [sourceId] }; return { id: `${claimId}@${v.number}`, claimId, value: f.use.value!, anchor: f.sentence, origin: 'archived', times: { published: day, observed: day, effective: { state: 'absent' }, known: day, action: { state: 'absent' } } }; };
    const add = (f: Found, v: { number: number; addedOn: string }) => {
      const k = `${mark(f.form)}`, n = (seen.get(k) ?? 0) + 1; seen.set(k, n);
      const id = `${sourceId}/${k}-${n}`, e = evidence(id, f, v);
      known.set(id, f); out.base.push(e); out.all.push(e);
      // Its words are kept apart, so that the linker can never match them by itself.
      out.claims.push({ id, sourceId, seriesId: id, metric: '', group: '', wholeGroup: false, geography: '', period: { label: '', year: 0, month: null }, denominator: '', method: '', unit: f.use.unit ?? 'percent', aliases: { source: [], identifiers: [], metric: [['\u0000']], group: [], plainGroup: [], geography: [], method: [] } });
      out.passages.set(id, { claimId: id, paragraph: f.paragraph, sourceId, title: source.title, sentence: f.sentence, before: f.before, unit: f.use.unit, years: f.years });
    };
    source.versions.forEach((v, i) => {
      const now = figures(v.text);
      if (!i) { for (const f of now) add(f, v); return; }
      const free = new Set(now), pairs: { id: string; f: Found; score: number }[] = [];
      for (const [id, old] of known) if (!out.gone.has(id)) for (const f of now) {
        const score = f.form === old.form ? 2 : f.use.unit === old.use.unit && f.years.join() === old.years.join() ? alike(stemsOf(f.sentence), stemsOf(old.sentence)) : 0;
        if (score >= 0.7) pairs.push({ id, f, score });
      }
      const matched = new Set<string>();
      for (const { id, f } of pairs.sort((a, b) => b.score - a.score)) {
        if (matched.has(id) || !free.has(f)) continue;
        matched.add(id); free.delete(f);
        const old = known.get(id)!; known.set(id, f); out.passages.set(id, { ...out.passages.get(id)!, paragraph: f.paragraph, sentence: f.sentence, before: f.before, years: f.years });
        if (cmp(old.use.value!, f.use.value!) !== 0) { const version = evidence(id, f, v); out.all.push(version); out.events.push({ id: `${sourceId}#${v.number}/${id}`, kind: 'correction', claimId: id, version }); }
      }
      for (const id of known.keys()) if (!matched.has(id) && !out.gone.has(id)) { out.gone.add(id); out.events.push({ id: `${sourceId}#${v.number}/${id}`, kind: 'withdrawal', claimId: id }); }
      for (const f of free) add(f, v);
    });
    if (source.removed) for (const id of known.keys()) if (!out.gone.has(id)) { out.gone.add(id); out.events.push({ id: `${sourceId}#removed/${id}`, kind: 'withdrawal', claimId: id }); }
  }
  return out;
}

const content = (text: string) => new Set([...stemsOf(text)].filter((w) => !COMMON.has(w) && !COMMON.has(`${w}s`) && !COMMON.has(`${w}e`) && !COMMON.has(`${w}ed`)));
const people = (text: string) => new Set((plain(text).match(/\p{L}+/gu) ?? []).filter((w) => PEOPLE.has(w) || PEOPLE.has(w.replace(/s$/, '')) || /^(?:adult|teenager|pensioner|student|pupil)s?$/.test(w)).map((w) => w.replace(/s$/, '')));
/** Names that follow "in", "at" or "across": where the figure is said to hold. */
const places = (text: string) => [...text.matchAll(/\b(?:[Ii]n|[Aa]t|[Aa]cross|[Ff]or)\s+(?:the\s+)?(\p{Lu}[\p{L}\p{M}]+)/gu)].map((m) => m[1]!).filter((w) => !COMMON.has(w.toLowerCase()));

/** The figures of the added sources that may be meant, best first. The same number alone is never enough. */
export function offersFrom(s: Supplied, draft: Draft, use: Use, rejected: ReadonlySet<string>): string[] {
  if (use.value === null || use.operation === 'fragment' || use.operation === 'compares' || use.operation === 'majority') return [];
  const at = draft.statements.find((x) => x.id === use.statementId)!, text = draft.text.slice(at.start, at.end), years = yearsIn(text), who = people(text), where = places(text), a = around(draft, use);
  return [...s.passages.values()].flatMap((p) => {
    if (s.gone.has(p.claimId) || rejected.has(p.claimId) || (use.unit !== null && p.unit !== null && use.unit !== p.unit) || (use.unit === null) !== (p.unit === null)) return [];
    if (!s.all.some((e) => e.claimId === p.claimId && cmp(e.value, use.value!) === 0)) return [];
    // What speaks against it: another year, other people, or a place the source never names.
    if (years.length && p.years.length && !years.some((y) => p.years.includes(y))) return [];
    const theirs = people(p.sentence); if (who.size && theirs.size && ![...who].some((w) => theirs.has(w))) return [];
    const all = `${p.title} ${p.before} ${p.sentence}`.toLowerCase(); if (where.some((w) => !all.includes(w.toLowerCase()))) return [];
    const own = content(p.sentence), wide = content(`${p.title} ${p.before}`), near = [...a.near].filter((w) => own.has(w)).length, far = [...a.near].filter((w) => !own.has(w) && wide.has(w)).length + [...a.wide].filter((w) => own.has(w) && !a.near.has(w)).length;
    return near >= 2 || (near === 1 && far >= 1) ? [{ id: p.claimId, score: near + far / 2 + near / Math.max(own.size, 1) }] : [];
  }).sort((x, y) => y.score - x.score || (x.id < y.id ? -1 : 1)).slice(0, 3).map((x) => x.id);
}

/** The links of a text with the added sources taken in: what the user confirmed, what rests on that, and what is offered. The other links stay as they were. */
export function withSupplied(i: { draft: Draft; links: readonly Link[]; supplied: Supplied; claims: readonly Claim[]; evidence: readonly EvidenceVersion[]; choices: ReadonlyMap<string, readonly LinkChoice[]> }): Link[] {
  const { draft, supplied } = i;
  if (!supplied.claims.length) return [...i.links];
  const state = new Map(draft.uses.map((u) => [u.id, currentChoice(i.choices.get(u.id) ?? [])])), mine = new Set(draft.uses.filter((u) => { const c = state.get(u.id)!.confirmed; return c && isSupplied(c.claimId) && supplied.passages.has(c.claimId); }).map((u) => u.id));
  let links = [...i.links];
  if (mine.size) {
    // Each source as it was when the user said yes. What a newer version changes is worked out as an update, not here.
    const said = new Map([...mine].map((id) => { const c = state.get(id)!.confirmed!; return [c.claimId, supplied.all.filter((e) => e.claimId === c.claimId).findIndex((e) => e.id === c.evidenceVersionId)] as const; }));
    const evidence = [...i.evidence, ...supplied.claims.flatMap((c) => supplied.all.filter((e) => e.claimId === c.id).slice(0, Math.max(0, said.get(c.id) ?? 0) + 1))];
    const both = linkWithChoices(draft, [...i.claims, ...supplied.claims], evidence, i.choices), rests = new Set(mine);
    for (let grew = true; grew;) { grew = false; for (const u of draft.uses) if (!rests.has(u.id) && !state.get(u.id)!.byHand && u.upstream.some((x) => rests.has(x))) { rests.add(u.id); grew = true; } }
    links = links.map((l, k) => (rests.has(l.useId) ? both[k]! : l));
  }
  return links.map((l, k) => {
    if (l.status !== 'not-sure' && l.status !== 'no-link') return l;
    const u = draft.uses[k]!, no = new Set(state.get(u.id)!.rejected.map((r) => r.claimId)), offers = offersFrom(supplied, draft, u, no);
    if (!offers.length) return { ...l, candidates: l.candidates.filter((c) => !isSupplied(c)) };
    return { ...l, status: 'not-sure', pass: 3, supportSets: [], reasons: [YOUR_SOURCE], candidates: [...offers, ...l.candidates.filter((c) => !isSupplied(c))].slice(0, MOST_OFFERED) };
  });
}

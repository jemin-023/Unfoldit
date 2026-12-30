/**
 * Links each use in a draft to the exact claim it relies on.
 * Pass 1 finds the source by citation or identifier. Pass 2 finds it by name and compares the context. Pass 3 leaves it to the user.
 * A link is automatic only when the source is known, metric and group both match, nothing conflicts, and no word is left that could mean another group.
 */
import { plain, type Draft } from './draft.ts';
import { currentEvidence, type Claim, type EvidenceVersion, type Link, type LinkDecision, type Support, type Use } from './model.ts';
import { cmp, type Decimal } from './values.ts';
import { COMMON, EVERYDAY, LOCAL, NARROWS, NOT_REPORTING, OF_FIGURES, PEOPLE, TURNS } from './words.ts';

interface Token { t: string; stem: string; start: number; end: number }
interface Span { start: number; end: number }
interface Hit<K> extends Span { key: K; from: number; to: number }

const AGES: Record<string, string> = { fifteen: '15', sixteen: '16', eighteen: '18' };
const stem = (t: string) => { if (AGES[t]) return AGES[t]; const w = t.replace(/'s?$|'$/, ''); if (w.length > 5 && w.endsWith('ies')) return `${w.slice(0, -3)}y`; return w.length > 3 && /[^sui]s$/.test(w) ? w.slice(0, -1) : w; };
/** One text is read many times over. The words of each stretch are worked out once; nothing ever changes them. */
let lastText = ''; const readBefore = new Map<number, Token[]>();
function tokens(p: string, start: number, end: number): Token[] {
  if (p !== lastText) { lastText = p; readBefore.clear(); }
  const key = start * 0x4000000 + end, known = readBefore.get(key);
  if (known) return known;
  const made = tokensAt(p, start, end); readBefore.set(key, made);
  return made;
}
const tokensAt = (p: string, start: number, end: number): Token[] =>
  [...p.slice(start, end).matchAll(/[\p{L}\p{M}]+(?:'[\p{L}]+|')?|\d+(?:[.,]\d+)*/gu)].map((m) => ({ t: m[0], stem: stem(m[0]), start: start + m.index, end: start + m.index + m[0].length }));

/** Longest phrases first, never overlapping. The words must be next to each other. */
function find<K>(p: string, list: Token[], phrases: readonly { key: K; stems: string[] }[]): Hit<K>[] {
  const out: Hit<K>[] = [];
  const starts = new Set(phrases.map((x) => x.stems[0]));
  for (let i = 0; i < list.length;) {
    if (!starts.has(list[i]!.stem)) { i++; continue; }
    let best: { key: K; stems: string[] } | null = null;
    for (const ph of phrases) {
      if (best && ph.stems.length <= best.stems.length) continue;
      const fits = ph.stems.every((s, k) => list[i + k]?.stem === s && (k === 0 || /^[\s"'-]+$/.test(p.slice(list[i + k - 1]!.end, list[i + k]!.start))));
      if (fits) best = ph;
    }
    if (best) { const to = i + best.stems.length; out.push({ key: best.key, from: i, to, start: list[i]!.start, end: list[to - 1]!.end }); i = to; } else i++;
  }
  return out;
}
/** Source names and measures are read once. Only words from the source records come here, never the draft. */
const read = new Map<string, string[]>();
const phrase = <K>(key: K, words: string) => {
  let stems = read.get(words);
  if (!stems) { stems = tokensAt(plain(words), 0, words.length).map((t) => t.stem); read.set(words, stems); }
  return { key, stems };
};

type GroupKey = { group: string; plain: boolean };
/** An ordinary word in any of its usual forms: "represent", "represents", "representing", "represented". */
function ordinary(t: string, words: ReadonlySet<string> = COMMON): boolean {
  if (words.has(t)) return true;
  const m = /^(.{3,}?)(?:s|es|ed|ing|ly|er|est)$/.exec(t);
  if (!m) return false;
  const base = m[1]!, one = base.replace(/(.)\1$/, '$1');
  return words.has(base) || words.has(`${base}e`) || words.has(one) || words.has(base.replace(/i$/, 'y'));
}

interface Source {
  id: string; claims: Claim[]; years: number[]; published: number[];
  names: { key: string; stems: string[] }[]; identifiers: string[];
  groups: { key: GroupKey; stems: string[] }[];
  methods: { key: string; stems: string[] }[];
  topics: { key: string; stems: string[] }[];
  /** Every word this source uses about itself. Such a word is never "unexplained". */
  known: Set<string>;
}

function sourcesOf(claims: readonly Claim[], evidence: readonly EvidenceVersion[]): Source[] {
  const by = new Map<string, Claim[]>();
  for (const c of [...claims].sort((a, b) => (a.id < b.id ? -1 : 1))) by.set(c.sourceId, [...(by.get(c.sourceId) ?? []), c]);
  return [...by.entries()].map(([id, list]) => {
    const first = list[0]!, a = first.aliases;
    const groups = new Map<string, { key: GroupKey; stems: string[] }>();
    for (const c of list) {
      for (const n of c.aliases.group) { const ph = phrase({ group: c.group, plain: false }, n); groups.set(ph.stems.join(' '), ph); }
      // Plain aliases have lower priority than named subgroups.
      const nouns = c.aliases.group.flatMap(n => /^all (\p{L}+s)$/iu.exec(n)?.slice(1) ?? []);
      if (/^all people aged \d+ and over$/i.test(c.group)) nouns.push('adults');
      for (const n of [...c.aliases.plainGroup, ...nouns]) { const ph = phrase({ group: c.group, plain: true }, n); if (!groups.has(ph.stems.join(' '))) groups.set(ph.stems.join(' '), ph); }
    }
    // The two halves of a group made of two are words of this source too, even where no figure stands for one half alone.
    for (const c of list) for (const part of c.parts ?? []) for (const n of part.names) { const ph = phrase({ group: part.label, plain: false }, n); groups.set(ph.stems.join(' '), ph); }
    const text = [first.method, first.period.label, first.geography, ...a.source, ...a.geography, ...a.method, ...list.flatMap((c) => [c.metric, c.group, c.denominator, ...c.aliases.metric.flat(), ...c.aliases.group, ...c.aliases.plainGroup])].join(' | ');
    const mine = new Set(list.map((c) => c.id));
    return {
      id, claims: list, identifiers: a.identifiers.map((x) => plain(x)),
      years: [...new Set([first.period.year, ...(oneYear(first.period.label).match(/\b\d{4}\b/g) ?? []).map(Number)])],
      published: [...new Set(evidence.flatMap((e) => (mine.has(e.claimId) && e.times.published.state === 'known' ? [Number(e.times.published.value.slice(0, 4))] : [])))],
      names: a.source.map((n) => phrase(id, n)), methods: a.method.map((n) => phrase(id, n)), groups: [...groups.values()], topics: [...new Set(list.flatMap((c) => c.aliases.metric.flat()))].map((w) => phrase(w, w)),
      known: new Set([...tokensAt(plain(text), 0, text.length).map((t) => t.stem), ...[...groups.values()].flatMap(g => g.stems)]),
    };
  });
}

/** Where a source is pointed at. `ids` has one entry when it is certain, several when editions are mixed up, none when it is not one of ours. */
interface Ref extends Span { ids: string[]; citation: boolean; exact: boolean }

const YEAR = /\b(?:19|20)\d\d\b/g;
const yearsIn = (text: string) => [...new Set((text.match(YEAR) ?? []).map(Number))];

/** Picks editions by the years next to a source's name. A year that fits no edition means an edition we do not have. */
function editions(ids: string[], years: number[], sources: Source[]): string[] {
  if (!years.length) return ids;
  const list = sources.filter((s) => ids.includes(s.id));
  const byPeriod = list.filter((s) => s.years.some((y) => years.includes(y)));
  if (byPeriod.length) return byPeriod.map((s) => s.id);
  return list.filter((s) => s.published.some((y) => years.includes(y))).map((s) => s.id);
}

const CITE = /\[(\d{1,3}(?:\s*[,-]\s*\d{1,3})*)\]|\((\d{1,3})\)|([¹²³⁴⁵⁶⁷⁸⁹]+)/g;
const KIND = 'survey|study|poll|panel|report|census|review|monitor|audit|index|tracker|barometer|trial|paper|bulletin|dataset|data|figures|research';
const SOURCE_KIND = new RegExp(`\\b(?:${KIND})s?\\b`);
const ELSEWHERE = new RegExp(`\\b(?:another|a separate|a different|an unrelated|a rival|an? (?:\\w+ )?(?:local|earlier|older|internal|unpublished|private|independent)|some other|other)\\b(?: \\w+){0,4} (?:${KIND})s?\\b`, 'g');
const BODY = /^(?:survey|study|poll|panel|report|census|review|monitor|audit|index|tracker|barometer|trial|institute|university|council|ministry|association|foundation|agency|office|bureau|trust|union|league|society|commission|department|college|group|board|authority|federation|network|observatory|centre|center|times|journal|programme|program)$/;
const SAYS = /^(?:say|says|said|report|reports|reported|found|finds|put|puts|show|shows|showed|estimated|estimates|recorded|gave|gives|published|claims|claimed)$/;
/** "A union leaflet repeats that ...", "one county estimate has ..." */
const ANOTHER = new RegExp(`\\b(?:a|an|one|some|another) (?:[a-z-]+ ){0,3}(?:${KIND}|estimates?|pilot|scheme|programme|note|brief|vendor|leaflet|flyer|headline|article|blog|post|memo|colleague|friend|neighbour|website|campaign|claim|example|formula|rule)s?\\b`);
const KINDS = /\b(?:the|that|this|its|their) (?:same )?(?:\w+ )?(poll|panel|survey|study|monitor|council|institute|foundation|league|university|polling|diary|diaries|interviews|questionnaire)\b/;
const OWN = /\b(?:our|we|my|i|us|in-house|ours|mine)\b/;
/** The author's own finding, not just the author speaking: "our poll", "we counted". */
const OWN_FINDING = /\b(?:our|my) (?!(?:sources?|notes?|reading|table|chart|summary|review|evidence|view|question|point)\b)|\b(?:ours|mine|in-house)\b|\b(?:we|i) (?:also )?(?:found|counted|count|measured|asked|surveyed|recorded|tested|polled|interviewed|spend|spent|pay|paid|had|got|estimate|estimated)\b/;
const OWN_BUT_CITING = /\b(?:we|i) (?:also |then |now )?(?:cite|note|use|take|quote|draw|rely|refer|compare|start|begin|see|read|follow|know)\b/g;
/** "our 30-minute target" does not make the sentence about our own figures. */
const LIMIT_OF_OURS = /\b(?:our|my) (?:[\w%₹£.,-]+ ){0,3}(?:target|limit|threshold|cut-?off|goal|benchmark|ceiling|bar|cap|line|level|mark|maximum|minimum|budget|allowance)\b|\b(?:above|below|over|under|beyond|within|against|exceeds?|beats?|misses|past) (?:our|my) (?:own )?[₹£]?\d[\d.,]*%?(?: [\w-]+){0,3}|\bwe (?:set|chose|agreed)\b/g;
const THAT_FIGURE = /^(?:and |but |so |clearly,? |still,? |even so,? |in short,? |in other words,? )?(?:that|this|it|which|the (?:figure|share|result|number|rate|level|proportion|percentage|estimate))\b/;

const show = (value: string, unit: Claim['unit']) => (unit === 'percent' ? `${value}%` : unit === 'minutes' ? `${value} minutes` : unit === 'pounds' ? `£${value}` : `₹${value}`);

interface Judged { claim: Claim; evidence: EvidenceVersion; conflicts: string[]; missing: string[]; valueOnly: boolean; positives: number }

/** For studying the linker: the state of every clue for one figure and one claim with the same number. */
export interface Trace { useId: string; claimId: string; clues: Record<string, number> }

/** "2023/24", "2023-24" and "2023 to 2024" are one school year or winter, named by the year it ends in. Every other character keeps its place. */
const oneYear = (p: string): string => p.replace(/\b((?:19|20)\d\d)( ?[/-] ?| to )((?:19|20)?\d\d)\b(?![\d%]|\.\d)/g, (m, a: string, _: string, b: string) => { const end = b.length === 4 ? b : a.slice(0, 2) + b; return Number(end) === Number(a) + 1 ? end.padStart(m.length) : m; });

export function linkDraft(draft: Draft, claims: readonly Claim[], evidence: readonly EvidenceVersion[], decisions: readonly LinkDecision[], trace?: (row: Trace) => void): Link[] {
  const p = oneYear(plain(draft.text)), sources = sourcesOf(claims, evidence);
  const current = new Map(claims.flatMap((c) => { const e = currentEvidence(evidence, c.id); return e && !e.withdrawn ? [[c.id, e] as const] : []; }));
  const claimById = new Map(claims.map((c) => [c.id, c]));
  const allNames = sources.flatMap((s) => s.names), allMethods = sources.flatMap((s) => s.methods);

  const resolveReference = (text: string): { ids: string[]; exact: boolean } => {
    const q = oneYear(plain(text));
    const exact = sources.filter((s) => s.identifiers.some((id) => { const i = q.indexOf(id); return i >= 0 && !/[a-z0-9]/.test(q[i - 1] ?? ' ') && !/[a-z0-9]/.test(q[i + id.length] ?? ' '); }));
    if (exact.length === 1) return { ids: [exact[0]!.id], exact: true };
    const ids = sameName(find(q, tokensAt(q, 0, q.length), allNames));
    return { ids: editions(ids, yearsIn(q), sources), exact: false };
  };
  /** Every source that owns one of the names found. Two editions share a name. */
  function sameName(hits: Hit<string>[]): string[] {
    const stems = new Set(hits.map((h) => sources.find((s) => s.id === h.key)!.names.find((n) => n.key === h.key && n.stems.length === h.to - h.from)?.stems.join(' ')));
    const ids = sources.filter((s) => hits.some((h) => h.key === s.id) || s.names.some((n) => stems.has(n.stems.join(' '))));
    return ids.map((s) => s.id);
  }

  const allIds = sources.map((x) => x.id);
  /** Two editions of one series share a name. */
  const family = (a: string, b: string) => { const names = (id: string) => sources.find((x) => x.id === id)!.names.map((n) => n.stems.join(' ')); return a === b || names(a).some((n) => names(b).includes(n)); };
  /** Every source this draft names anywhere, with all editions of its series. */
  const mentioned = (() => { const ids = sameName(find(p, tokens(p, 0, p.length), allNames)); const cited = draft.references.flatMap((r) => resolveReference(r.text).ids);
    const doneThatWay = [...new Set(find(p, tokens(p, 0, p.length), allMethods).flatMap((h) => { const words = sources.find((x) => x.id === h.key)!.methods.find((m) => m.stems.length === h.to - h.from && m.stems.every((w, i) => w === stem(tokens(p, h.start, h.end)[i]?.t ?? '')))?.stems.join(' '); const owners = allIds.filter((id) => sources.find((x) => x.id === id)!.methods.some((m) => m.stems.join(' ') === words)); return words && owners.length && owners.every((x) => family(x, owners[0]!)) ? owners : []; }))]; const onlyPlace = allIds.filter((id) => sources.find((x) => x.id === id)!.claims[0]!.aliases.geography.some((g) => find(p, tokens(p, 0, p.length), [phrase(id, g)]).length > 0) && allIds.every((y) => family(id, y) || sources.find((x) => x.id === y)!.claims[0]!.geography !== sources.find((x) => x.id === id)!.claims[0]!.geography));
    const placed = onlyPlace.filter((id) => { const x = sources.find((y) => y.id === id)!; return draft.statements.some((st) => { const list = tokens(p, st.start, st.end); return /\b(?:surveys?|questionnaires?)\b/.test(p.slice(st.start, st.end)) && x.claims[0]!.aliases.geography.some((g) => find(p, list, [phrase(id, g)]).length > 0); }); });
    return allIds.filter((x) => [...ids, ...cited, ...doneThatWay, ...placed].some((y) => family(x, y))); })();

  const refsIn = (s: Span): Ref[] => {
    const out: Ref[] = [], list = tokens(p, s.start, s.end), text = p.slice(s.start, s.end);
    for (const m of text.matchAll(CITE)) {
      const start = s.start + m.index, end = start + m[0].length;
      const nums = m[3] ? [...m[3]].map((c) => String('¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c) + 1)) : (m[1] ?? m[2])!.split(',').flatMap((x) => { const [a, b] = x.split('-').map(Number); return b ? Array.from({ length: Math.min(Math.max(b - a! + 1, 0), 20) }, (_, i) => String(a! + i)) : [String(a)]; });
      if (m[2] && !draft.references.some((r) => r.marker === m[2])) continue;
      for (const n of nums) {
        const line = draft.references.find((r) => r.marker === n);
        const r = line ? resolveReference(line.text) : { ids: [], exact: false };
        out.push({ start, end, ids: r.ids, citation: true, exact: true && r.ids.length === 1 });
      }
    }
    for (const id of sources) for (const x of id.identifiers) { const i = text.indexOf(x); if (i >= 0) out.push({ start: s.start + i, end: s.start + i + x.length, ids: [id.id], citation: true, exact: true }); }
    const names = find(p, list, allNames);
    for (const h of names) {
      // Only a year right beside the name says which edition. A year elsewhere is the period of the figure.
      const owner = list[h.from - 1];
      if (owner && isCapital(owner) && owner.start > s.start && !ordinary(owner.t) && !sources.some((x) => x.known.has(owner.stem)) && /'s?$/.test(owner.t)) { out.push({ start: h.start, end: h.end, ids: [], citation: false, exact: false }); continue; }
      const beside = p.slice(Math.max(s.start, h.start - 28), h.start).match(/\b(\d{4})(?: (?:edition|release|wave|round|version) of (?:the )?)? ?$/)?.[1] ?? p.slice(h.end, h.end + 14).match(/^(?:,? \(?|'s )(\d{4})\b/)?.[1];
      const owners = sameName([h]);
      const next = p.slice(h.end, h.end + 60).match(/^[^.;]*?\bfor (\d{4})\b/)?.[1];
      // "A follow-up to the Civic Work Panel" is not the Civic Work Panel.
      if (/\b(?:follow-up to|follow up to|followup to|successor to|sequel to|update of|repeat of|copy of|version of|before|after|since|survey based on|study based on|modelled on|modeled on|inspired by|similar to|like|rival to|critics? of|response to|reply to|instead of) (?:the |a |an )?(?:\d{4} )?$/.test(p.slice(Math.max(s.start, h.start - 40), h.start))) { out.push({ start: h.start, end: h.end, ids: [], citation: false, exact: false }); continue; }
      out.push({ start: h.start, end: h.end, ids: editions(owners, beside ? [Number(beside)] : owners.length > 1 && next ? [Number(next)] : [], sources), citation: false, exact: false });
    }
    // "the 2021 edition" names a source only if this draft has already named its series.
    for (const m of text.matchAll(/\b(\d{4}) (?:edition|survey|release|wave|round|version|report|study|figures|data|questionnaire|panel|poll)\b/g)) {
      const ids = editions(mentioned.filter((id) => mentioned.concat(allIds).some((x) => x !== id && family(x, id))), [Number(m[1])], sources);
      if (ids.length === 1) out.push({ start: s.start + m.index, end: s.start + m.index + m[0].length, ids, citation: false, exact: false });
    }
    const covered = (a: number) => names.some((h) => a >= h.start && a < h.end);
    for (const m of text.matchAll(ELSEWHERE)) if (!covered(s.start + m.index)) out.push({ start: s.start + m.index, end: s.start + m.index + m[0].length, ids: [], citation: false, exact: false });
    // A capitalised name we do not know, used like a publisher: "Zenith Polling said", "the Harrow Institute".
    for (const run of capitalRuns(s, list)) {
      if (run.some((t) => covered(t.start)) || run.every((t) => BODY.test(t.t))) continue; // "Audit summary", "Survey results"
      const after = list.find((t) => t.start >= run.at(-1)!.end);
      if (after && /^reports?$/.test(after.t) && /^ (?:from|of|on|in|by)\b/.test(p.slice(after.end, after.end + 6))) continue; // "Coverage reports from India"
      if (run.length > 1 || run.some((t) => BODY.test(t.t)) || (after && (SAYS.test(after.t) || BODY.test(after.t)))) out.push({ start: run[0]!.start, end: run.at(-1)!.end, ids: [], citation: false, exact: false });
    }
    return out.sort((a, b) => a.start - b.start);
  };
  /** "Easthaven is smaller." "In hospitals, meetings are worse." What follows in the paragraph may be about that place, not about the source. */
  function movesAway(s: Span): boolean {
    const list = tokens(p, s.start, s.end), names = find(p, list, allNames);
    const odd = (t: Token | undefined) => !!t && /\p{L}/u.test(t.t) && !ordinary(t.t) && !COMMON.has(t.stem) && !sources.some((x) => x.known.has(t.stem)) && !names.some((h) => t.start >= h.start && t.end <= h.end);
    // The first word always has a capital, so there the next word has to show that it is a name.
    const isName = (t: Token, i: number) => isCapital(t) && (t.start !== s.start || /^(?:is|has|had|did|does|was|recorded|records|counted|runs|ran)$/.test(list[i + 1]?.t ?? '') || /'s$/.test(t.t));
    return list.some((t, i) => (isName(t, i) && odd(t)) || (/^(?:in|at|across|near|inside)$/.test(t.t) && (odd(list[i + 1]) || (/^(?:the|a|an|my|our|other|some|private|public)$/.test(list[i + 1]?.t ?? '') && odd(list[i + 2])))));
  }
  const isCapital = (t: Token) => /^\p{Lu}/u.test(draft.text[t.start] ?? '');
  /** Runs of capitalised words we cannot explain. The first word of a sentence counts only when it is not an ordinary word. */
  function capitalRuns(s: Span, list: Token[]): Token[][] {
    const runs: Token[][] = [];
    let run: Token[] = [];
    const close = () => { if (run.length) runs.push(run); run = []; };
    for (const t of list) {
      const adjacent = run.length > 0 && /^[\s-]+$/.test(p.slice(run.at(-1)!.end, t.start));
      if (!adjacent) close();
      if (isCapital(t) && !(ordinary(t.t) && (t.start === s.start || !run.length))) run.push(t);
    }
    close();
    const ours = new Set(sources.flatMap((x) => [...x.known]));
    return runs.filter((r) => r.some((t) => !ours.has(t.stem) && !ordinary(t.t) && !COMMON.has(t.stem)));
  }

  /** The other source the paragraph spoke of before: "a union leaflet" ... "the leaflet adds". */
  const stillThat = (from: number, index: number): boolean => draft.statements.slice(from, index).some((x) => {
    const noun = ANOTHER.exec(p.slice(x.start, x.end))?.[0].split(' ').at(-1)?.replace(/s$/, ''), now = draft.statements[index]!;
    return !!noun && new RegExp(`\\b(?:the|that|this|same|its|their) (?:\\w+ )?${noun}`).test(p.slice(now.start, now.end));
  });
  const links = new Map<string, Link>(), effective = new Map<string, Claim>();
  const history: { statement: number; ids: Set<string> }[] = [];
  /** After a sentence about the author's own work, nothing carries on from a source. */
  const own = /\b(?:our|my|in-house)\b/;

  draft.statements.forEach((s, index) => {
    const items = draft.uses.filter((u) => u.statementId === s.id);
    const text = p.slice(s.start, s.end), refs = refsIn(s);
    // A method shared only by editions of one series can identify that
    // series. Do not treat a rival's use of the method as attribution.
    const kindsHere = new Set([...text.matchAll(new RegExp(KINDS, 'g'))].map(m => m[1]));
    if (kindsHere.size < 2 && !refs.length && !ANOTHER.test(text) && !OWN_FINDING.test(text.replace(LIMIT_OF_OURS, ' ')) && !movesAway(s)) {
      const words = tokens(p, s.start, s.end);
      const owners = sources.filter(x => mentioned.includes(x.id) && find(p, words, x.methods).length).map(x => x.id);
      if (owners.length && owners.every(id => family(id, owners[0]!))) {
        const ids = editions(owners, yearsNear(s), sources);
        refs.push({ start: s.start, end: s.start, ids, citation: false, exact: false });
      }
    }
    // A sentence that only sets a limit ("the Local Plan aims for 22%") does not change the subject.
    const onlyLimit = items.length > 0 && items.every((u) => u.operation === 'compares');
    const ourPlace = mentioned.some((id) => { const x = sources.find((y) => y.id === id)!; return x.methods.some((m) => find(p, tokens(p, s.start, s.end), [m]).length > 0) || x.claims[0]!.aliases.geography.some((g) => find(p, tokens(p, s.start, s.end), [phrase(id, g)]).length > 0); });
    const ownClause = (onlyLimit ? p.slice(s.start, items[0]!.start) : text).replace(LIMIT_OF_OURS, ' ');
    const opinion = !items.length && /^(?:i|we) (?:had )?(?:expected|thought|hoped|believed)\b/.test(text) && !ANOTHER.test(text) && !SOURCE_KIND.test(text);
    const elsewhere = (refs.length === 0 && movesAway(s) && !onlyLimit && !ourPlace) || (!onlyLimit && refs.some((r) => r.ids.length === 0)) || (!opinion && !refs.length && (own.test(ownClause) || OWN_FINDING.test(ownClause)));
    // "?": another source's figure stands here. "??": the text turned to another place or to the author's own work, and what follows may still be about that.
    history.push({ statement: index, ids: new Set([...(elsewhere || (!refs.length && ANOTHER.test(text)) ? [items.some((u) => u.value !== null) ? '?' : '??'] : []), ...refs.filter((r) => r.ids.length).flatMap((r) => r.ids)]) });
    const wordy = (u: Use) => u.operation === 'majority' || (u.operation === 'compares' && u.threshold === null);
    const figures = items.filter((u) => !wordy(u)), parts = split(p, s, figures), every = split(p, s, items);
    const letters = text.match(/\p{L}/gu) ?? [];
    const hindi = letters.length > 0 && letters.filter((c) => /[\u0900-\u097f]/.test(c)).length > letters.length / 2;
    const paragraphStart = (() => { let i = index; while (i > 0 && !/\n\s*\n/.test(p.slice(draft.statements[i - 1]!.end, draft.statements[i]!.start))) i--; return i; })();

    // Resolve base figures (including user decisions) before dependants.
    // Segments, occurrences and returned links remain in reading order.
    const deferred = (u: Use) => u.operation === 'compares' || (u.operation === 'majority' && u.upstream.some(id => items.some(x => x.id === id && x.start > u.end && /^\s*(?:\(|[,;])/.test(p.slice(u.end, x.start)))));
    const order = items.map((use, k) => ({ use, k })).sort((a, b) => Number(deferred(a.use)) - Number(deferred(b.use)));
    order.forEach(({ use, k }) => {
      const note = draft.notes.find((n) => n.useId === use.id);
      const seg = wordy(use) ? every[k]! : parts[figures.indexOf(use)]!, segments = wordy(use) ? every : parts;
      const done = (status: Link['status'], pass: Link['pass'], reasons: string[], supportSets: Support[][] = [], candidates: string[] = []): Link => ({ useId: use.id, supportSets, status, pass, reasons, candidates });
      const support = (c: Claim, reference: string | null): Support => ({ claimId: c.id, evidenceVersionId: current.get(c.id)!.id, reference });
      const byValue = () => [...current.values()].sort((a, b) => (a.id < b.id ? -1 : 1)).filter((e) => use.value !== null && cmp(e.value, use.value) === 0 && (!use.unit || claimById.get(e.claimId)!.unit === use.unit)).map((e) => e.claimId).slice(0, 6);

      const judge = (): Link => {
        if (hindi) return done('not-sure', 3, ['This language is not supported yet.']);
        if (use.operation === 'fragment') return done('not-sure', 3, ['The number stands alone. It does not say what it measures or for whom.'], [], byValue());

        const context = draft.statements.slice(paragraphStart, index).map((x) => tokens(p, x.start, x.end)).reverse();
        const list = tokens(p, seg.start, seg.end), whole = tokens(p, s.start, s.end);
        const older = draft.statements.slice(0, paragraphStart).map((x) => tokens(p, x.start, x.end)).reverse();
        const seen = new Map<Source, Judged[]>(), look = (x: Source): Judged[] => { let j = seen.get(x); if (!j) { j = judgeAll(x); seen.set(x, j); } return j; };
        const judgeAll = (x: Source) => assess(x, use, s, seg, list, whole, segments.indexOf(seg), wordy(use) ? items : figures, segments, context, refs, older);
        const found = refsFor(refs, seg, s, use);
        let { refs: mine, unclear } = found;
        let chosen = mine;
        // A sentence without a source can carry on from the source named just before it, in the same paragraph.
        const earlier = history.filter((h) => h.statement >= paragraphStart && h.statement < index && h.ids.size > 0);
        const kinds = new Set([...p.slice(seg.start, seg.end).matchAll(new RegExp(KINDS, 'g'))].map(m => m[1]));
        if (!chosen.length && kinds.size > 1) return done('not-sure', 3, ['The sentence refers to several sources or methods.'], [], byValue());
        const kind = (KINDS.exec(p.slice(seg.start, seg.end)) ?? KINDS.exec(text))?.[1]?.replace('polling', 'poll');
        const having = (words: (x: Source) => { stems: string[] }[]) => (kind ? mentioned.filter((id) => words(sources.find((x) => x.id === id)!).some((n) => n.stems.includes(stem(kind)))) : []);
        const byName = having((x) => x.names), ofKind = byName.length ? byName : having((x) => x.methods);
        // Neutral sentences add no ids. A new source replaces the old one,
        // while a mixed or unknown attribution stops implicit carry-over.
        const recent = earlier.at(-1)?.ids;
        const last = ofKind.length && ofKind.every((x) => family(x, ofKind[0]!)) ? ofKind : [...(recent ?? [])];
        const carried = !chosen.length && !unclear && !OWN.test(p.slice(seg.start, seg.end).replace(OWN_BUT_CITING, ' ').replace(LIMIT_OF_OURS, ' ')) && last.length > 0 && !last.includes('?') && !last.includes('??') && last.every((x) => family(x, last[0]!));
        
        // Which edition: the year of the figure decides, never the figure itself.
        const sameYear = () => (/\b(?:that|the same) year\b/.test(text) ? draft.statements.slice(paragraphStart, index).reverse().map((x) => yearsNear(x)).find((y) => y.length > 0) ?? [] : []);
        // A sentence without a year is read in the year of the sentence before it. That only picks the edition; the figure must still agree.
        const yearBefore = () => { const y = index > paragraphStart ? yearsNear(draft.statements[index - 1]!) : []; return y.length === 1 ? y : []; };
        const fromTo = /\bfrom $/.test(p.slice(s.start, use.start)) || /\bfrom [₹£]?\d[\d.,]*(?:%| per ?cent| minutes)? to $/.test(p.slice(s.start, use.start));
        const own1 = yearsFor(s, seg, segments, refs, items), that = own1.length ? own1 : sameYear(), close = that.length ? that : fromTo ? [] : yearBefore(), change = close.length === 1 ? [] : changeYear(use, s, draft.statements.slice(paragraphStart, index).reverse()), stated = change.length ? change : close;
        if (carried) chosen = [{ start: s.start, end: s.start, ids: last.length === 1 && (!stated.length || sources.find((x) => x.id === last[0])!.years.includes(stated[0]!)) ? last : allIds.filter((x) => family(x, last[0]!)), citation: false, exact: false }];
        chosen = chosen.map((r) => { if (r.ids.length < 2 || stated.length !== 1) return r; const ids = sources.filter((x) => r.ids.includes(x.id) && x.years.includes(stated[0]!)).map((x) => x.id); return ids.length === 1 ? { ...r, ids } : r; });
        // This part of the sentence names no source: every source named in this draft is tried, and one must fit completely while no other does.
        if (trace && !wordy(use) && use.value !== null) for (const x of sources.filter((y) => mentioned.includes(y.id))) for (const j of look(x)) {
          if (cmp(j.evidence.value, use.value) !== 0 || (use.unit !== null && use.unit !== j.claim.unit)) continue;
          const has = (list: string[], re: RegExp) => Number(list.some((t) => re.test(t))), c = j.conflicts, m = j.missing, clauseText = clauseOf(p, s, use);
          const editionsOf = mentioned.filter((y) => family(y, x.id)).length;
          trace({ useId: use.id, claimId: j.claim.id, clues: {
            groupNamed: 1 - has(m, /which group|More than one group/) - has(c, /^The text is about/), groupMissing: has(m, /which group/), groupSeveral: has(m, /More than one group/), groupOther: has(c, /^The text is about/),
            measureClear: Number(!has(m, /what is measured/) && !has(c, /measures something else/)), measureOther: has(c, /measures something else/), measurePart: Number(j.positives >= 2 && has(m, /what is measured/) === 1),
            topicHere: Number(find(p, tokens(p, seg.start, seg.end), j.claim.aliases.metric[0]!.map((w) => phrase(w, w))).length > 0), topicSentence: Number(find(p, whole, j.claim.aliases.metric[0]!.map((w) => phrase(w, w))).length > 0), topicBefore: Number(context.some((t) => find(p, t, j.claim.aliases.metric[0]!.map((w) => phrase(w, w))).length > 0)),
            oddWord: has(m, /another group or place/), otherWord: has(m, /measures something else/), yearOther: has(c, /covers|This figure is about|month/), manyYears: has(m, /more than one year/i), countsOther: has(c, /It is a share of/), wayOther: has(c, /collecting data/), timeOther: has(c, /stretch of time/),
            sourceHere: Number(found.here && found.refs.some((r) => r.ids.includes(x.id))), sourceSentence: Number(refs.some((r) => r.ids.includes(x.id))), sourceBefore: Number(!!earlier.at(-1)?.ids.has(x.id)), foreignHere: Number(refs.some((r) => !r.ids.length && r.start >= seg.start && r.start < seg.end)), foreignSentence: Number(refs.some((r) => !r.ids.length)), afterForeign: Number(!!earlier.at(-1)?.ids.has('?')), afterMove: Number(!!earlier.at(-1)?.ids.has('??')),
            moved: Number(movesAway({ start: clauseStart(p, s, use), end: Math.max(seg.end, use.end) })), another: Number(ANOTHER.test(p.slice(clauseStart(p, s, use), use.start))), own: Number(OWN.test(clauseText.replace(OWN_BUT_CITING, ' ').replace(LIMIT_OF_OURS, ' '))), doubt: Number((note?.doubts.length ?? 0) > 0), notReporting: Number(tokens(p, clauseStart(p, s, use), clauseStart(p, s, use) + clauseText.length).some((t) => NOT_REPORTING.has(t.t))),
            editions: Number(editionsOf > 1), editionTold: Number(editionsOf > 1 && stated.length === 1 && x.years.includes(stated[0]!)), sameNumber: mentioned.flatMap((id) => sources.find((y) => y.id === id)!.claims).filter((q) => q.unit === j.claim.unit && current.has(q.id) && cmp(current.get(q.id)!.value, use.value!) === 0).length,
          } });
        }
        const settled = chosen.some((r) => r.ids.length === 1 && look(sources.find((x) => x.id === r.ids[0])!).some((j) => !j.conflicts.length && !j.missing.length));
        const lead: Span = { start: clauseStart(p, s, use), end: Math.max(seg.end, use.end) };
        // A new source introduction supersedes an earlier name. Do not
        // resurrect the earlier source just because a value matches it.
        const prior = earlier.at(-1);
        const changedSource = carried && prior && !draft.uses.some(u => u.statementId === draft.statements[prior.statement]!.id)
          && earlier.slice(0, -1).some(h => [...h.ids].some(id => !id.startsWith('?') && !family(id, last[0]!)));
        const quiet = !changedSource && !found.here && !settled && !chosen.some((r) => r.citation || r.ids.length === 0) && !movesAway(segments.indexOf(seg) > 0 && sources.some((x) => mentioned.includes(x.id) && homeAgain(x, seg)) ? { start: seg.start, end: lead.end } : lead) && !ANOTHER.test(p.slice(lead.start, use.start)) && !/\b(?:there|then|elsewhere|last time|next (?:time|year|winter|month))\b/.test(clauseOf(p, s, use)) && !stillThat(paragraphStart, index) && !earlier.at(-1)?.ids.has('??') && !recent?.has('?') && !OWN.test(clauseOf(p, s, use).replace(OWN_BUT_CITING, ' ').replace(LIMIT_OF_OURS, ' '));
        let whole1 = false;
        if (quiet) {
          const fits = mentioned.filter((id) => { const x = sources.find((y) => y.id === id)!; const editionsOf = mentioned.filter((y) => family(y, id)); return (editionsOf.length === 1 || !stated.length || (stated.length === 1 && x.years.includes(stated[0]!))) && look(x).some((j) => !j.conflicts.length && !j.missing.length); });
          if (fits.length === 1) { chosen = [{ start: s.start, end: s.start, ids: fits, citation: false, exact: false }]; whole1 = true; unclear = false; }
        }
        const foreign = chosen.some((r) => r.ids.length === 0), named = chosen.filter((r) => r.ids.length > 0);
        const ownText = p.slice(seg.start, seg.end).replace(OWN_BUT_CITING, ' ');
        const mineToo = OWN.test(ownText) && OWN.test(clauseOf(p, s, use).replace(OWN_BUT_CITING, ' ').replace(LIMIT_OF_OURS, ' ')), finding = OWN_FINDING.test(use.operation === 'compares' ? ownText.replace(p.slice(use.start, use.end), ' ') : ownText);

        if (use.operation === 'compares' && use.threshold === null) return done('not-sure', 3, (note?.doubts ?? []).map((d) => `Read as ${d}.`), [], []);
        if (use.operation === 'compares' || use.operation === 'majority') {
          const qualifiers = tokens(p, Math.max(seg.start, clauseStart(p, s, use)), use.start);
          if (qualifiers.some(t => NOT_REPORTING.has(t.t) || /n't$|^(?:might|may|could)$/.test(t.t))) {
            return done('not-sure', 3, ['The comparison is qualified or negated.']);
          }
          const rest = restsOn(use, s, seg, text, OWN_FINDING.test(ownText.replace(p.slice(use.start, use.end), ' ').replace(LIMIT_OF_OURS, ' ')) || foreign);
          if (rest) return rest;
          // A figure is being compared, but which one is not settled. That is a question, not a "no".
          if (use.operation === 'compares' && use.upstream.some((id) => { const b = draft.uses.find((x) => x.id === id)!; return b.start >= s.start || THAT_FIGURE.test(text.trim()); })) return done('not-sure', 3, ['It is not clear which figure this rests on.'], [], []);
          if (use.operation === 'compares') {
            const measured = sources.some(x => find(p, list, x.topics).length > 0);
            if (!named.length && (!measured || OWN_FINDING.test(p.slice(seg.start, use.start)) || foreign)) return done('no-link', 2, ['No source figure is identified for this limit.']);
            if (!use.comparator || !use.unit || !measured || finding || !found.here) {
              return done('not-sure', 3, ['The text gives a limit without clearly identifying the measured figure.'], [], []);
            }
            // A bound can identify a claim only through the same source,
            // measure, period and group checks as a stated value.
          }
        }
        // "Our figure is 62%" and "Priya said 62%" do not say whom the number is about. If the number is in a source, that has to be asked, not dismissed.
        const dismiss = (reason: string, pass: 1 | 2): Link => {
          const after = tokens(p, use.end, seg.end), tied = /^ (?:of|for|among|amongst) /.test(p.slice(use.end, seg.end)), people = (t: Token) => PEOPLE.has(t.t) || (/[^sui]s$/.test(t.t) && !ordinary(t.t) && !COMMON.has(t.stem));
          const related = [whole, ...context].some((x) => sources.some((y) => y.claims.some((c) => find(p, x, c.aliases.metric[0]!.map((w) => phrase(w, w))).length > 0)));
          const elsewhere = whole.filter((t) => t.t.length > 3 && !isCapital(t) && /\p{L}/u.test(t.t) && !ordinary(t.t) && !COMMON.has(t.stem) && !sources.some((x) => x.known.has(t.stem)));
          const someone = (tied && after.slice(1, 5).some(people) && !(byValue().length > 0 && sources.some((x) => groupsAt(x, after.slice(0, 6)).length > 0))) || (!related && elsewhere.length > 0 && !byValue().some((c) => mentioned.includes(claimById.get(c)!.sourceId)) && !/\b(?:said|says|told|mentioned|mentions|quoted|quotes|heard|reckons|claims|claimed)\b/.test(text));
          return someone || byValue().length === 0 ? done('no-link', pass, [reason]) : done('not-sure', 3, ['The number is in these sources, but the text does not say which group it is about.'], [], byValue());
        };
        if (foreign && !named.length) return chosen.some((r) => r.citation) ? done('no-link', 1, ['It points to a source that is not one of these.']) : dismiss('It points to a source that is not one of these.', 1);

        const wanted = named.length ? sources.filter((x) => named.some((r) => r.ids.includes(x.id))) : sources;
        const judged = wanted.flatMap(look);
        const possible = judged.filter((j) => j.conflicts.length === 0 || (j.conflicts.length === 1 && j.valueOnly)).filter((j) => j.positives > 0)
          .sort((a, b) => a.conflicts.length - b.conflicts.length || a.missing.length - b.missing.length || b.positives - a.positives || (a.claim.id < b.claim.id ? -1 : 1));
        const candidates = possible.slice(0, 6).map((j) => j.claim.id);

        // Nothing here names the source, so a second source that fits as well leaves it open.
        const goesOn = carried && !sources.some((x) => find(p, whole, x.topics).length > 0);
        const rival = (carried || whole1) && !goesOn && sources.some((x) => !wanted.includes(x) && !(carried && last.length === 1 && family(x.id, last[0]!)) && look(x).some((j) => !j.conflicts.length && !j.missing.length));

        if (!named.length && !unclear) {
          if (finding) return dismiss('It is described as your own figure.', 2);
          const topic = namesMeasure(whole);
          const strange = list.filter((t) => /\p{L}{4}/u.test(t.t) && !ordinary(t.t) && !COMMON.has(t.stem) && !sources.some((x) => x.known.has(t.stem)));
          // "12% was listed with no label" says itself that something is missing.
          const unlabelled = /\b(?:without|no|not|un\w+|listed|lists|printed|noted|carried|appears?|appeared|attached|label|labels|quoted|stray|loose|bare)\b/.test(text);
          const others = /^ (?:of|for|among|amongst|in) /.test(p.slice(use.end, seg.end)) && tokens(p, use.end, seg.end).slice(1, 5).some((t) => PEOPLE.has(t.t) || (/[^sui]s$/.test(t.t) && !ordinary(t.t) && !sources.some((x) => x.known.has(t.stem))));
          if (!topic && strange.length >= 2 && !unlabelled && others) return dismiss('Its subject is not in these sources.', 2);
          // What kept it from the sources this draft does name, for the figure that came closest.
          const nearest = sources.filter((x) => mentioned.includes(x.id)).flatMap(look).filter((j) => j.positives > 1).sort((a, b) => a.conflicts.length + a.missing.length - (b.conflicts.length + b.missing.length) || b.positives - a.positives)[0];
          const why = nearest ? [...nearest.conflicts, ...nearest.missing].slice(0, 1) : [];
          return done('not-sure', 3, ['No source is named for this figure.', ...why, ...(why.length || !nearest ? [] : ['The words around it may be about something else.'])], [], candidates.length ? candidates : byValue());
        }

        const problems: string[] = [];
        if (rival) problems.push('No source is named here, and another source has a figure that fits as well.');
        if (unclear) problems.push('It is not clear which of the named sources this figure comes from.');
        if (foreign) problems.push('One of the sources named here is not one of these.');
        if (mineToo) problems.push('It may be your own figure.');
        const pairs = (note?.doubts ?? []).filter((d) => !(d === 'part of a range' && named.length === 1 && wanted.some((x) => respectively(x, whole, figures, use)?.kind === 'one')));
        for (const d of pairs) problems.push(`Read as ${d}.`);
        const clause = clauseStart(p, s, use);
        const until = clauseStart(p, s, use) + clauseOf(p, s, use).length;
        const bad = whole.find((t) => t.start >= clause && t.start < Math.min(seg.end, until) && (t.start >= seg.start || t.start < prefixEnd(items, s)) && (NOT_REPORTING.has(t.t) || /n't$/.test(t.t)));
        const aim = /\b(?:targets?|goals?|ambitions?|aims?)\b(?: \w+){0,3} (?:is|are|was|were|of|to|for|at|set at)(?: \w+){0,3} $/.test(p.slice(clause, use.start));
        if (bad || aim) problems.push('The sentence does not simply report the figure.');

        const sets: Support[][] = [], reasons: string[] = [], hits: Claim[] = [];
        for (const r of named) {
          if (r.ids.length > 1) { problems.push('Several editions of this source exist, and the text does not say which.'); continue; }
          const own2 = judged.filter((j) => j.claim.sourceId === r.ids[0]);
          const ready = own2.filter((j) => !j.conflicts.length && !j.missing.length);
          // A gap that another claim could also fill has to be asked about.
          const open = own2.filter((j) => !j.conflicts.length && j.missing.length);
          if (ready.length === 1 && !open.length) {
            const c = ready[0]!.claim;
            if (!hits.includes(c)) { hits.push(c); sets.push([support(c, draft.text.slice(r.start, r.end) || null)]); }
            continue;
          }
          const near = [...own2].filter((j) => j.positives > 0).sort((a, b) => a.conflicts.length + a.missing.length - (b.conflicts.length + b.missing.length) || b.positives - a.positives)[0];
          problems.push(...(near ? [...near.conflicts, ...near.missing] : ['This source has no figure like it.']).slice(0, 2));
          if (ready.length > 1) problems.push('More than one figure in this source fits.');
        }
        if (!problems.length && hits.length) {
          const exact = named.every((r) => r.citation), c = hits[0]!;
          reasons.push(exact ? 'The citation names the source.' : whole1 ? 'It fits one source this draft names elsewhere, and no other.' : carried ? 'It carries on from the source named just before.' : 'The text names the source.', `Measure and group match: ${c.metric}, ${c.group}.`);
          return done('automatic', exact ? 1 : 2, reasons, sets, hits.map((h) => h.id));
        }
        return done('not-sure', 3, [...new Set(problems)], [], [...new Set([...hits.map((h) => h.id), ...candidates])].slice(0, 6));
      };

      /** A comparison or a majority leans on another figure in the text, so it follows that figure's link. */
      const restsOn = (u: Use, st: Span, sg: Span, whole: string, other: boolean): Link | null => {
        if (u.operation === 'majority' && !deferred(u) && items.some(x => x.value !== null && x.start >= u.end && /^[ ,;(]*(?:specifically |namely |that is )?$/.test(p.slice(u.end, x.start)))) {
          return done('not-sure', 3, ['The majority may refer to the figure that follows.']);
        }
        if (!u.upstream.length || other) return null;
        const bases = u.upstream.map((id) => draft.uses.find((x) => x.id === id)!), sameSentence = bases.every((b) => b.start >= st.start && b.end <= st.end);
        if (!sameSentence && !THAT_FIGURE.test(whole.trim())) return null;
        const found = bases.map((b) => links.get(b.id) ?? null);
        if (found.some((l) => l === null)) return null;
        const known = bases.flatMap((b) => { const c = effective.get(b.id); return c ? [{ b, c }] : []; });
        const all = [...new Set(found.flatMap((l) => l!.candidates))].slice(0, 6);
        const said = groupsSaid(sg, u, known.map((x) => x.c));
        const fits = said === 'other' ? [] : said ? known.filter((x) => x.c.group === said) : known;
        const only = new Set(fits.map((x) => x.c.id));
        if (only.size !== 1 || (!said && bases.length > 1)) return found.every((l) => l!.status === 'no-link') ? done('no-link', 2, ['The figure it rests on is not from these sources.']) : done('not-sure', 3, [bases.length > 1 ? 'It is not clear which figure this rests on.' : 'The figure it rests on is not linked yet.'], [], all);
        const { b, c } = fits[0]!;
        // A nearby number alone does not establish the subject of a predicate.
        if (sameSentence && u.operation === 'compares' && b.start >= u.end && !/^\s*[,;:]\s*$/.test(p.slice(u.end, b.start))) {
          return done('not-sure', 3, ['The later figure is not directly attached to this comparison.'], [], [c.id]);
        }
        if (sameSentence && u.operation === 'compares' && b.end <= u.start &&
            !attached(p.slice(b.end, u.start), p.slice(u.start, u.end))) {
          return done('not-sure', 3, ['The comparison is separated from the figure by a possible change of subject.'], [], [c.id]);
        }
        if ((note?.doubts.length ?? 0) > 0) return done('not-sure', 3, note!.doubts.map((d) => `Read as ${d}.`), [], [c.id]);
        if (!u.comparator || u.threshold === null || c.unit !== (u.unit ?? c.unit)) return done('not-sure', 3, ['The text does not say which side of the limit the figure is on.'], [], [c.id]);
        const order = cmp(current.get(c.id)!.value, u.threshold);
        if ((u.comparator.side === 'below') !== (order < 0) || order === 0) return done('not-sure', 3, ['The comparison does not hold for the linked figure.'], [], [c.id]);
        return done('automatic', links.get(b.id)!.pass, [`It rests on “${b.expectedText}”, which is linked.`, ...(u.operation === 'compares' ? ['The limit itself is yours.'] : [])], links.get(b.id)!.supportSets, [c.id]);
      };

      let link = judge();
      const context = { statementText: draft.text.slice(s.start, s.end), useText: use.expectedText, occurrence: items.filter((x) => x.expectedText === use.expectedText && x.start < use.start).length };
      const about = decisions.filter((d) => d.statementText === context.statementText && d.useText === context.useText && d.occurrence === context.occurrence);
      const confirmed = about.filter((d) => d.choice === 'confirm' && claimById.has(d.claimId) && evidence.some((e) => e.id === d.evidenceVersionId));
      const rejected = about.filter((d) => d.choice === 'reject' && current.get(d.claimId)?.id === d.evidenceVersionId).map((d) => d.claimId);
      if (confirmed.length) link = done('confirmed', 3, ['You confirmed this link.'], confirmed.map((d) => [{ claimId: d.claimId, evidenceVersionId: d.evidenceVersionId, reference: null }]), confirmed.map((d) => d.claimId));
      else if (rejected.length) {
        const sets = link.supportSets.filter((x) => !x.some((y) => rejected.includes(y.claimId))), candidates = link.candidates.filter((c) => !rejected.includes(c));
        if (link.status === 'automatic' && !sets.length) link = done('rejected', 3, ['You said this source is not yours. It is offered again only if the source changes.']);
        else link = { ...link, supportSets: sets, candidates };
      }
      links.set(use.id, link);
      const claim = link.supportSets[0]?.[0] && (link.status === 'automatic' || link.status === 'confirmed') ? claimById.get(link.supportSets[0][0].claimId) : undefined;
      if (claim) effective.set(use.id, claim);
      // Once a sentence is tied to a source, the next one can carry on from it.
      if (claim && [...history.at(-1)!.ids].every((x) => x[0] === '?')) history.at(-1)!.ids = new Set([claim.sourceId]);
    });
  });
  // Nothing of a private text stays behind.
  lastText = ''; readBefore.clear();
  return draft.uses.map((u) => links.get(u.id)!);

  /** The group a comparison names for itself, if any. "other" means it names one that none of the linked figures has. */
  function groupsSaid(sg: Span, u: Use, known: Claim[]): string | 'other' | null {
    const list = tokens(p, sg.start, sg.end).filter((t) => t.end <= u.start || t.start >= u.end);
    for (const c of known) {
      const src = sources.find((x) => x.id === c.sourceId)!, hits = groupsAt(src, list).filter((h) => !h.key.plain);
      const names = [...new Set(hits.map((h) => h.key.group))];
      if (names.length === 1) return known.some((x) => x.group === names[0]) ? names[0]! : 'other';
      if (names.length > 1) return 'other';
    }
    const strange = list.some((t) => /\p{L}/u.test(t.t) && (PEOPLE.has(t.t) || (/[^s]s$/.test(t.t) && !ordinary(t.t) && !COMMON.has(t.stem))) && !known.some((c) => sources.find((x) => x.id === c.sourceId)!.known.has(t.stem)));
    return strange ? 'other' : null;
  }

  function assess(src: Source, use: Use, s: Span, seg: Part, list: Token[], whole: Token[], k: number, items: Use[], segments: Part[], context: Token[][], refs: Ref[], older: Token[][]): Judged[] {
    const lead = whole.filter((t) => t.start < prefixEnd(items, s));
    const ownPlace = k > 0 && homeAgain(src, seg);
    const scope = ownPlace ? [...whole.filter((t) => t.end <= seg.start && (!isCapital(t) || t.start === s.start) && !LOCAL.has(t.t)), ...list] : k === 0 || use.operation === 'majority' || ANOTHER.test(p.slice(s.start, prefixEnd(items, s))) ? list : [...lead.filter((t) => t.start < seg.start), ...list];
    // A trailing scope can qualify the change as a whole. Require a direct
    // endpoint group for a range of amounts, or a group in its subject.
    const range = seg.cut === 'change' ? segments[k - 1] : segments[k + 1]?.cut === 'change' ? seg : undefined;
    const broadRange = range && use.unit !== 'percent' && /\bfrom [^,;]+ to [^,;]+ across\b/.test(p.slice(range.start, segments[segments.indexOf(range) + 1]!.end))
      && !groupsAt(src, tokens(p, range.start, range.end)).length;
    let found: Groups = broadRange ? { kind: 'none' as const } : respectively(src, whole, items, use) ?? groupBeside(src, use, seg) ?? groupAfterChange(src, use, segments, items) ?? groupIn(src, list, lead, k, seg.cut === 'change' ? whole : null, k > 0 ? tokens(p, segments[k - 1]!.start, segments[k - 1]!.end) : null, context[0] ?? null, use.start, k > 0 && (seg.cut === 'weak' || ownPlace) ? whole.filter((t) => t.end <= seg.start) : null);
    // "14.2% of men smoked, compared with 11.6% in England": are these men too? The text does not say.
    const before = ownPlace ? [...new Set(groupsAt(src, whole.filter((t) => t.end <= seg.start)).filter((h) => !h.key.plain && !isCapital(whole.find((t) => t.start === h.start)!)).map((h) => h.key.group))] : [];
    if (found.kind === 'one' && before.length === 1 && before[0] !== found.group && !src.claims.some((c) => c.parts)) found = { kind: 'several', names: [before[0]!, found.group] };
    const groupHits = src.claims.some((c) => c.parts) ? bothHalves(src, found, list, lead, whole, seg) : found;
    const years = yearsFor(s, seg, segments, refs, items);
    const fit = measureFit(src, seg, seg.cut === 'change' && k > 0 ? [...tokens(p, segments[k - 1]!.start, segments[k - 1]!.end), ...list] : list, shared(whole, seg, items, segments), context, older, ownPlace ? scope : list.filter((t) => t.start >= clauseStart(p, s, use)), use.start);
    const denominator = shareOf(use, src, seg);
    const foreignMethod = find(p, list, allMethods).some((h) => h.key !== src.id && !src.methods.some((m) => m.stems.join(' ') === sources.find((x) => x.id === h.key)!.methods.find((y) => y.stems.length === h.to - h.from)?.stems.join(' ')));

    return src.claims.flatMap((claim) => {
      const e = current.get(claim.id);
      if (!e) return [];
      const conflicts: string[] = [], missing: string[] = [];
      let positives = 0, valueOnly = false;

      if (use.unit && use.unit !== claim.unit) conflicts.push('The unit is different.');
      else if (!use.unit && use.operation !== 'majority') missing.push('The unit is missing.');

      const m = fit(claim);
      if (m === 'yes') positives += 2;
      else if (m === 'other') conflicts.push('It measures something else.');
      else { if (m === 'partly') positives += 1; missing.push('The text does not say clearly what is measured.'); }

      const halves = claim.parts?.map((x) => x.label);
      if (halves) {
        // A group made of two: the text names exactly these two, or it is another group, or half of it is not said.
        const said = groupHits.kind === 'one' ? [groupHits.group] : groupHits.kind === 'several' ? groupHits.names ?? [] : [];
        if (said.length === 2 && halves.every((x) => said.includes(x))) positives += 2; else if (said.some((x) => !halves.includes(x))) conflicts.push(`The text is about ${said.find((x) => !halves.includes(x))}.`); else missing.push('The text does not say which group this is about.');
      } else if (groupHits.kind === 'one') { if (groupHits.group === claim.group) positives += 2; else conflicts.push(`The text is about ${groupHits.group}.`); }
      else if (groupHits.kind === 'none') missing.push('The text does not say which group this is about.');
      else missing.push('More than one group is named beside this figure.');

      if (years.length === 1 && !src.years.includes(years[0]!)) conflicts.push(`The text says ${years[0]}, and this source covers ${claim.period.label}.`);
      const which = years.length > 1 ? changeYear(use, s, []) : [];
      if (which.length === 1 && !src.years.includes(which[0]!)) conflicts.push(`This figure is about ${which[0]}.`);
      if (years.length > 1 && !which.length) missing.push('More than one year is named beside this figure.');
      if (claim.period.month && monthOf(seg, s, claim.period.year).some((x) => x !== claim.period.month)) conflicts.push('The month is different.');
      if (denominator && denominator !== claim.denominator) conflicts.push(`It is a share of ${denominator}, and this source counts ${claim.denominator}.`);
      if (otherRhythm(claim, seg)) conflicts.push('It is counted over a different stretch of time.');
      if (foreignMethod) conflicts.push('The text describes another way of collecting data.');

      if (!conflicts.length) {
        const near = list.filter((t) => t.start >= clauseStart(p, s, use)), span = between(src, claim, use, near);
        const odd = unexplained(src, scope, s, use, span);
        const other = odd ? null : otherTopic(src, claim, near, span, seg, s);
        if (other) missing.push(`“${draft.text.slice(other.start, other.end)}” may mean it measures something else.`);
        if (odd) missing.push(`“${draft.text.slice(odd.start, odd.end)}” may mean another group or place.`);
      }
      if (use.operation === 'majority') {
        const side = use.comparator?.side === 'below' ? cmp(e.value, use.threshold!) < 0 : cmp(e.value, use.threshold!) > 0;
        const near = use.threshold === '50' || cmp(e.value, String(Number(use.threshold) - 10) as Decimal) >= 0 && cmp(e.value, String(Number(use.threshold) + 10) as Decimal) <= 0;
        if (claim.unit !== 'percent' || !side || !near) conflicts.push('The source figure does not support this wording.'); else positives += 1;
      } else if (use.operation === 'compares' && use.threshold !== null && use.comparator) {
        const order = cmp(e.value, use.threshold);
        if (!order || (order < 0) !== (use.comparator.side === 'below')) conflicts.push('The comparison does not hold for the source figure.');
      } else if (use.value !== null && cmp(use.value, e.value) !== 0) {
        const older = evidence.find((x) => x.claimId === claim.id && x.id !== e.id && cmp(x.value, use.value!) === 0);
        if (!conflicts.length) valueOnly = true;
        conflicts.push(older ? `The source now says ${show(e.value, claim.unit)}. An earlier edition said ${show(older.value, claim.unit)}.` : `The source says ${show(e.value, claim.unit)}.`);
      } else if (use.value !== null && (!use.unit || use.unit === claim.unit)) positives += 1;
      return [{ claim, evidence: e, conflicts, missing, valueOnly, positives }];
    });
  }

  /**
   * Which measure the text is about. First its own part of the sentence, then the whole sentence, then what the paragraph said before:
   * "Heating. Northfield has 31% of all households cutting back." Words from before count only when nothing in this part is strange.
   */
  function measureFit(src: Source, seg: Part, list: Token[], whole: Token[], context: Token[][], older: Token[][], clause: Token[], at: number): (c: Claim) => 'yes' | 'other' | 'partly' | 'no' {
    const metrics = [...new Map(src.claims.map((c) => [c.metric, c])).values()], colour = /\b(?:is|are|was|were) (?:[\w-]+ ){0,4}[\w-]+, (?:at|with|on) ?$/.test(p.slice(clause[0]?.start ?? 0, at)), strange = !colour && strangeTopic(clause, src);
    const parts = (c: Claim, where: Token[]) => c.aliases.metric.map((words) => find(p, where, words.map((w) => phrase(w, w))).length > 0);
    // Money and minutes are measured only once in a source, so one word about it is enough. Percentages are not.
    const alone = (c: Claim) => c.unit !== 'percent' && metrics.filter((x) => x.unit === c.unit).length === 1;
    const rows = metrics.map((c) => {
      const own = parts(c, list), here = own, sentence = parts(c, whole), all = [...sentence], enough = (x: boolean[]) => (alone(c) ? x.some(Boolean) : x.every(Boolean));
      let level = here.every(Boolean) ? 0 : enough(sentence) ? 1 : 99;
      if (level === 99 && !strange) for (const [i, before] of context.entries()) { parts(c, before).forEach((x, k) => { all[k] ||= x; }); if (enough(all)) { level = 2 + i; break; } }
      // Earlier paragraphs may finish a measure that this sentence has already begun, never start one.
      if (level === 99 && !strange && all.some(Boolean)) { const at = older.findIndex((before) => { parts(c, before).forEach((x, k) => { all[k] ||= x; }); return enough(all); }); if (at >= 0) level = 50; }
      if (level === 99 && !strange && !sentence.some(Boolean) && !context.some((x) => metrics.some((y) => parts(y, x).some(Boolean)))) { const at = older.findIndex((x) => metrics.some((y) => parts(y, x).every(Boolean))); if (at >= 0 && parts(c, older[at]!).every(Boolean)) level = 60; }
      const word = c.aliases.metric[0]!.map((w) => phrase(w, w)), inOwn = find(p, list, word).length > 0, earlier = find(p, whole, word).filter((x) => x.end <= seg.start).at(-1), later = find(p, whole, word).length > 0, ago = context.findIndex((x) => find(p, x, word).length > 0);
      const far = inOwn ? 0 : own.some(Boolean) ? 0.5 : earlier ? seg.start - earlier.end : later ? 1e4 : ago >= 0 ? 1e5 + ago : 1e6;
      return { c, level, far, own: here.filter(Boolean).length / here.length, near: sentence.filter(Boolean).length / sentence.length };
    });
    // The measure word nearest before the figure wins: its own part, then earlier in the sentence, then after it, then the sentences before.
    const better = (x: (typeof rows)[number], y: (typeof rows)[number]) => x.far - y.far || x.level - y.level || y.own - x.own || y.near - x.near;
    return (claim) => {
      const mine = rows.find((r) => r.c.metric === claim.metric)!, rivals = rows.filter((r) => r !== mine && r.c.unit === claim.unit && r.level < 99);
      if (mine.level === 99) return rivals.some((r) => r.level === 0) ? 'other' : mine.near > 0 ? 'partly' : 'no';
      if (rivals.some((r) => better(r, mine) < 0)) return rivals.some((r) => r.far < 1e4 && better(r, mine) < 0) ? 'other' : 'no';
      return rivals.some((r) => better(r, mine) === 0) ? 'partly' : 'yes';
    };
  }
  /**
   * What a figure shares with its sentence. "79% of men own a smartphone, against 62% of women": the words after a figure go on to the next one.
   * "65% here, and multitasking takes 16%": the words right before a later figure are that figure's own.
   */
  function shared(whole: Token[], seg: Part, items: Use[], segments: Part[]): Token[] {
    return whole.filter((t) => !segments.some((x, i) => x.start >= seg.end && t.start >= x.start && t.end <= x.end && t.end <= (items[i]?.start ?? 0))
      // Nor does anything after "while" or "but" reach back.
      && !(t.start >= seg.end && segments.some((x) => x.start >= seg.end && t.start >= x.start && /^(?:[;:]|,? (?:while|whereas|but|although|though)\b)/.test(p.slice(x.start, x.start + 12)))));
  }
  /** True when a text names every part of some measure. */
  function namesMeasure(list: Token[]): boolean { return sources.some((x) => x.claims.some((c) => c.aliases.metric.every((words) => find(p, list, words.map((w) => phrase(w, w))).length > 0))); }

  type Groups = { kind: 'one'; group: string } | { kind: 'none' } | { kind: 'several'; names?: string[] };
  /** Group words that are not just part of the measure or of a name: "staff" in "staff management" and "tenants" in "Tenants League" are no groups, nor is "home" in "home connection". */
  function groupsAt(src: Source, list: Token[]): Hit<GroupKey>[] {
    const topics = find(p, list, src.topics), named = find(p, list, allNames);
    const ambiguousPlain = (g: Hit<GroupKey>) => {
      if (!g.key.plain) return false;
      const tail = p.slice(g.end, g.end + 7);
      if (/^ (?:at|of|from) /.test(tail)) return true;
      const denominator = /(?:%|per ?cent) of (?:the )?$/.test(p.slice(Math.max(0, g.start - 24), g.start));
      return !denominator && /^ (?:told|tell|say|said|asked) /.test(tail);
    };
    return find(p, list, src.groups).filter((g) => !(g.key.plain && /^(?:home|worker|resident|tenant|renter|adult|indian)(?:'s)?$/.test(list[g.from]!.t)) && !ambiguousPlain(g) && !named.some((t) => t.from <= g.from && t.to >= g.to) && !topics.some((t) => t.to - t.from > 1 && t.from < g.to && t.to > g.from));
  }
  /** "62% of supervisors", "62% for supervisors": the group tied straight to the number. */
  function groupBeside(src: Source, use: Use, seg: Span): Groups | null {
    // "Men (69%) lead women (55%)"
    const open = /\($/.test(p.slice(0, use.start).trimEnd()) && groupsAt(src, tokens(p, Math.max(0, use.start - 60), use.start)).at(-1);
    if (open && /^ ?\( ?$/.test(p.slice(open.end, use.start))) return { kind: 'one', group: open.key.group };
    const m = /^ (?:of|for|among|amongst|in|by|from|according to) (?:all |the |their |both )*/.exec(p.slice(use.end, seg.end));
    if (!m) return null;
    const hits = groupsAt(src, tokens(p, use.end + m[0].length, seg.end));
    const first = hits[0];
    if (!first || first.from !== 0 && !(m[0].includes('all ') && first.from === 0)) return null;
    // "13.7% of men in Wales": two groups that hold together are neither of the two.
    const second = hits.find((h) => !h.key.plain && h.key.group !== first.key.group);
    if (!first.key.plain && second && /^ (?:living |based |aged |who live )?(?:in|from|within|across) (?:the |all )?$/.test(p.slice(first.end, second.start))) return { kind: 'several', names: [first.key.group, second.key.group] };
    // "62% of tenants in private homes": an everyday word leaves room for a closer one.
    return first.key.plain && hits.length > 1 ? null : { kind: 'one', group: /\ball $/.test(m[0]) ? (groupsAt(src, tokens(p, use.end + m[0].length - 4, seg.end))[0] ?? first).key.group : first.key.group };
  }
  /** "from 14% to 18% of residents": both figures are about residents. */
  function groupAfterChange(src: Source, use: Use, segments: Part[], items: Use[]): Groups | null {
    const i = items.indexOf(use), next = items[i + 1], part = segments[i + 1];
    if (!next || !part || !/\bfrom $/.test(p.slice(0, use.start).slice(-6)) || !/^ to [₹£]?$/.test(p.slice(use.end, next.numberAt ?? next.start))) return null;
    if (groupsAt(src, tokens(p, segments[i]!.start, segments[i]!.end)).length > 0) return null;
    const names = [...new Set(groupsAt(src, tokens(p, next.end, part.end)).slice(0, 1).map((h) => h.key.group))];
    return names.length === 1 ? { kind: 'one', group: names[0]! } : null;
  }
  /** "Among year 6 children, 29.2% in the most deprived areas and 13.0% in the least": the age is said once and holds for both. */
  function bothHalves(src: Source, found: Groups, list: Token[], lead: Token[], whole: Token[], seg: Span): Groups {
    const dims = new Map<string, string>(); for (const c of src.claims) c.parts?.forEach((x, i) => dims.set(x.label, String(i)));
    const own = [...new Set(groupsAt(src, list).map((h) => h.key.group))], names = found.kind === 'one' && own.length < 2 ? [found.group] : own;
    if (!names.length || !names.every((n) => dims.has(n))) return found;
    if (new Set(names.map((n) => dims.get(n))).size !== names.length) {
      // "in the most deprived areas (29.2%) as in the least deprived": the one beside the figure counts, and the age that is said once.
      const age = found.kind === 'one' && dims.has(found.group) ? names.filter((n) => dims.get(n) !== dims.get(found.group)) : [];
      return found.kind === 'one' && age.length === 1 ? { kind: 'several', names: [found.group, age[0]!] } : found;
    }
    if (names.length === 1) {
      // The other half: before the first figure, or else the nearest one before this part of the sentence.
      const other = (t: Token[]) => groupsAt(src, t).map((h) => h.key.group).filter((g) => dims.has(g) && dims.get(g) !== dims.get(names[0]!)), before = other(lead), near = other(whole.filter((t) => t.end <= seg.start)).at(-1), more = before.length === 1 ? before[0] : before.length ? undefined : near;
      if (more) names.push(more);
    }
    return names.length === 1 ? { kind: 'one', group: names[0]! } : { kind: 'several', names };
  }
  /** "14.2% in Harrow, compared with 11.6% in England": this part names the source's own place, so the place before it belongs to the figure before it. */
  function homeAgain(src: Source, seg: Span): boolean {
    return /^[\s,(]*(?:and |which is |but )?(?:(?:higher|lower|more|less|above|below|similar|close|equal|near) (?:than|to)?|than|compared|against|versus|vs|to|in|at|\d)/.test(p.slice(seg.start, seg.end))
      && tokens(p, seg.start, seg.end).some((t) => isCapital(t) && src.known.has(t.stem) && !src.names.some((n) => n.stems.includes(t.stem)));
  }
  function strangeTopic(list: Token[], src: Source): boolean {
    return list.some((t) => /\p{L}/u.test(t.t) && !ordinary(t.t) && !COMMON.has(t.stem) && !src.known.has(t.stem));
  }
  function groupIn(src: Source, list: Token[], lead: Token[], k: number, clause: Token[] | null, last: Token[] | null, said: Token[] | null, at: number, goesOn: Token[] | null): Groups {
    const pick = (hits: Hit<GroupKey>[]): Groups => {
      const firm = hits.filter((h) => !h.key.plain), names = [...new Set((firm.length ? firm : hits).map((h) => h.key.group))];
      if (names.length === 1) return { kind: 'one', group: names[0]! };
      if (!names.length) return { kind: 'none' };
      // "Overall, supervisors gave 62%": an opening "Overall," is a turn of phrase when a group follows.
      const first = hits[0]!, rest = [...new Set(firm.slice(1).map((h) => h.key.group))];
      if (first.from === 0 && list[0]!.stem === 'overall' && p[first.end] === ',' && rest.length === 1) return { kind: 'one', group: rest[0]! };
      return { kind: 'several', names };
    };
    const here = pick(groupsAt(src, list));
    // "Students, mostly. 31% of them cycled to work."
    if (here.kind === 'none' && said && /\bof (?:them|these|those)\b/.test(p.slice(list[0]?.start ?? 0, list.at(-1)?.end ?? 0))) { const earlier = pick(groupsAt(src, said)); if (earlier.kind === 'one') return earlier; }
    if (here.kind !== 'none' || k === 0) return here;
    if (last && !clause && /^[^\d]{0,12}[₹£]?\d[\d.,]*(?:%| per ?cent)? (?:were|are|was|had|have|has|said|say|own|owned|used|use|cut|cycled|cycle|took|take|attend|attended|can|called|rated|spent|spend|pay|paid)\b/.test(p.slice(list[0]?.start ?? 0, list.at(-1)?.end ?? 0))) { const before = pick(groupsAt(src, last)); if (before.kind === 'one') return before; }
    // "Two in five supervisors, 41% to be exact": the second number says the first again.
    if (last && /\bsame group\b/.test(p.slice(list[0]?.start ?? 0, list.at(-1)?.end ?? 0))) { const before = pick(groupsAt(src, last)); if (before.kind === 'one') return before; }
    if (last && list[0]) { const hits = groupsAt(src, last), end = hits.at(-1)?.end; if (hits.length === 1 && end !== undefined && /^,? ?(?:\(|or )?[₹£]?$/.test(p.slice(end, at))) return { kind: 'one', group: hits[0]!.key.group }; }
    // "59% of households have it, spending ₹620 on average": one group so far, and the sentence simply goes on.
    if (goesOn?.length && !/^,? with [a-z]/.test(p.slice(goesOn.at(-1)!.end, at))) { const soFar = pick(groupsAt(src, goesOn)); if (soFar.kind === 'one' && !clause) return soFar; }
    if (clause) { const before = last ? pick(groupsAt(src, last)) : null; return before && before.kind === 'one' ? before : pick(groupsAt(src, clause)); } // "18% of residents, up from 14%" is still about residents
    const first = pick(groupsAt(src, lead));
    // "59% of households have it, and those that do pay ₹620"
    return first.kind === 'none' && last && /\b(?:those (?:that|who) (?:do|did|have|are)|they|these|such) \b/.test(p.slice(list[0]?.start ?? 0, list.at(-1)?.end ?? 0)) ? pick(groupsAt(src, last)) : first; // "Supervisors gave 62% to one and 30% to the other"
  }
  /** "62% and 51% for supervisors and non-supervisors respectively" */
  function respectively(src: Source, whole: Token[], items: Use[], use: Use): Groups | null {
    const numbers = items.filter((u) => u.value !== null), hits = groupsAt(src, whole).filter((h) => !h.key.plain);
    // "Women trailed men, 55% to 69%": all groups first, then as many numbers, in the same order.
    const inOrder = numbers.length > 1 && hits.length === numbers.length && hits.every((h) => h.end < numbers[0]!.start) && numbers.every((n, i) => i === 0 || /^,? ?(?:to|and|against|versus|vs\.?|,|compared with|compared to) ?$/.test(p.slice(numbers[i - 1]!.end, n.start)));
    if (!inOrder && !whole.some((t) => t.t === 'respectively')) return null;
    const at = numbers.indexOf(use);
    return at >= 0 && hits.length === numbers.length && new Set(hits.map((h) => h.key.group)).size === hits.length ? { kind: 'one', group: hits[at]!.key.group } : { kind: 'several' };
  }

  /** "Cycling rose from 14% to 18% between 2021 and 2023": the first number is the earlier year's. */
  function changeYear(use: Use, s: Span, before: Span[]): number[] {
    const two = [...new Set(mentioned.filter((a) => mentioned.some((b) => b !== a && family(a, b))).flatMap((id) => sources.find((x) => x.id === id)!.years))].sort();
    const years = [s, ...before].map((x) => yearsIn(p.slice(x.start, x.end)).sort()).find((y) => y.length === 2) ?? (two.length === 2 ? two : undefined);
    if (!years) return [];
    const left = p.slice(Math.max(s.start, use.start - 60), use.start), right = p.slice(use.end, Math.min(s.end, use.end + 60));
    const number = '[₹£]?\\d[\\d.,]*(?:%| per ?cent| minutes)?';
    if (new RegExp(`\\bfrom ${number} to $`).test(left) || (/^,? \(?(?:up|down) from /.test(right))) return [years[1]!];
    if ((/\bfrom $/.test(left) && new RegExp(`^ to ${number}`).test(right)) || new RegExp(`${number},? \\(?(?:up|down) from $`).test(left)) return [years[0]!];
    const named = /\b(?:the|this|that) (?:(latest|later|newer|second|most recent)|(earlier|older|first|previous)) (?:survey|edition|wave|round|figures|data|results)\b/.exec(p.slice(s.start, s.end));
    if (named) return [named[1] ? years[1]! : years[0]!];
    // "34 minutes in the later wave, compared with 25 minutes earlier"
    const word = /^[^.;%₹£\d]{0,30}?\b(?:(later|latest|newer|second)|(earlier|older|first|before))\b/.exec(right);
    return word ? [word[1] ? years[1]! : years[0]!] : [];
  }

  function yearsFor(s: Span, seg: Part, segments: Part[], refs: Ref[], items: Use[]): number[] {
    const here = yearsNear(seg);
    if (here.length) return here;
    // Otherwise the parts joined by "and" or a comma share a year, but not the far side of "up from" or of another citation.
    const mine = refs.filter((r) => r.start >= seg.start && r.start < seg.end).map((r) => r.ids.join()), at = segments.indexOf(seg);
    const shares = (i: number, step: 1 | -1): number[] => {
      const x = segments[i], join = step === 1 ? x : segments[i + 1];
      if (!x || join!.cut === 'change' || join!.cut === 'strong') return [];
      if (refs.some((r) => r.start >= x.start && r.start < x.end && mine.length > 0 && !mine.includes(r.ids.join()))) return [];
      const found = yearsNear(x);
      // A year after another figure on the left is that figure's own: "18% in 2021, and 44% of students".
      const mineToo = step === 1 ? found : yearsNear({ start: x.start, end: Math.max(x.start, items[i]?.start ?? x.start) });
      return mineToo.length ? mineToo : step === 1 || !found.length ? shares(i + step, step) : [];
    };
    if (refs.some((r) => r.start >= seg.start && r.start < seg.end && r.ids.length === 1 && /\b(?:19|20)\d\d\b/.test(p.slice(Math.max(s.start, r.start - 12), r.end + 12)))) return [];
    const opening = p.slice(s.start, prefixEnd(items, s));
    // "a 2022 pilot in Kenya recorded 45%, and ...": that year belongs to the pilot.
    const lead = at > 0 && ANOTHER.test(opening) ? [] : yearsNear({ start: s.start, end: prefixEnd(items, s) });
    return lead.length ? lead : [...new Set([...shares(at + 1, 1), ...shares(at - 1, -1)])];
  }

  /** Years that describe the figure. A year beside "edition", "published" or in a citation describes the document. */
  function yearsNear(span: Span): number[] {
    const out = new Set<number>();
    for (const m of p.slice(span.start, span.end).matchAll(YEAR)) {
      const before = p.slice(Math.max(span.start, span.start + m.index - 40), span.start + m.index), after = p.slice(span.start + m.index + 4, span.start + m.index + 30);
      const months = '(?:january|february|march|april|may|june|july|august|september|october|november|december)';
      if (/\b(?:published|released|issued|printed|accessed|updated|corrected)(?: (?:in|on))?(?: \d{1,2})? ?$/.test(before.replace(new RegExp(`${months} $`), '')) || /^ (?:edition|release|version|report|bulletin|publication)\b/.test(after) || /\([^()]*$/.test(before) && /^[^()]*\)/.test(after) && /,\s*$/.test(before)) continue;
      out.add(Number(m[0]));
    }
    // "2024 to 2025" is one winter, not two years.
    const list = [...out];
    return list.length === 2 && sources.some((x) => list.every((y) => x.years.includes(y))) ? [Math.max(...list)] : list;
  }
  function monthOf(seg: Span, s: Span, year: number): number[] {
    const names = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    const look = (x: Span) => [...p.slice(x.start, x.end).matchAll(new RegExp(`\\b(?:in|during|for|from|of) (${names.join('|')}) ${year}\\b(?! (?:edition|release|version|report|bulletin))`, 'g'))].map((m) => names.indexOf(m[1]!) + 1);
    const here = look(seg);
    return here.length ? here : look(s);
  }

  /** What a percentage is a share of, when the text says "62% of ...". */
  function shareOf(use: Use, src: Source, seg: Span): string | null {
    if (use.unit !== 'percent') return null;
    const after = p.slice(use.end, seg.end), m = /^ of (?:all |the |their |its |total |these |those )*/.exec(after);
    if (!m) return null;
    const list = tokens(p, use.end + m[0].length, seg.end).slice(0, 8), kinds: [RegExp, string][] = [[/^(?:time|hour|minute|day)$/, 'time'], [/^(?:household|home|family|familie)$/, 'households'], [/^(?:journey|trip|commute)$/, 'journeys']];
    if (list[0] && kinds[0]![0].test(list[0].stem)) return 'time';
    const group = groupsAt(src, list)[0];
    if (group && group.from <= 1) {
      const next = list[group.to], last = list[group.to - 1]!;
      // A singular modifier in "employee training time" describes time,
      // whereas "employees rated training time" counts people.
      const topic = find(p, list, src.topics).find(h => h.from === group.to);
      if (topic && last.stem === last.t && list[topic.to]?.stem === 'time') return 'time';
      if (next && /^time$/.test(next.stem) || (/'s?$/.test(last.t) && list.slice(group.to, group.to + 4).some((t) => t.stem === 'time'))) return 'time';
      return src.claims[0]!.denominator === 'time' ? 'people' : list.slice(group.from, group.to).some((t) => /^(?:household|home)$/.test(t.stem)) ? 'households' : src.claims.some((c) => c.denominator === 'households') ? null : 'people';
    }
    const topics = find(p, list, src.topics);
    for (const t of list.slice(0, 5).filter((_, i) => !topics.some((h) => i >= h.from && i < h.to))) { for (const [re, kind] of kinds) if (re.test(t.stem)) return kind; if (PEOPLE.has(t.t) || /^(?:worker|adult|respondent|participant|resident|employee)$/.test(t.stem)) return 'people'; }
    return null;
  }

  /** From the first to the last of the number, its group and its measure. Unknown words matter here; further away they say nothing about the figure. */
  function between(src: Source, claim: Claim, use: Use, list: Token[]): Span {
    const parts = [...groupsAt(src, list).filter((g) => g.key.group === claim.group), ...claim.aliases.metric.flatMap((words) => find(p, list, words.map((w) => phrase(w, w))))];
    let end = Math.max(use.end, ...parts.map((x) => x.end));
    // "cycle to school", "used the internet at home": what hangs on the measure belongs to it.
    // So does the word right after it: "smoked cannabis" is not "smoked".
    const tail = /^ (?:(?:to|on|for|at|with) (?:the |a |their )?)?[a-z]+/.exec(p.slice(end, list.at(-1)?.end ?? end));
    if (tail) end += tail[0].length;
    return { start: Math.min(use.start, ...parts.map((x) => x.start)), end };
  }

  /** A word in the figure's own part of the sentence that could turn it into another measure: "cut back on food", "want flexible hours", "the longest commute". */
  function otherTopic(src: Source, claim: Claim, list: Token[], span: Span, seg: Span, s: Span): Token | null {
    const label = plain(claim.metric), strict = (t: Token | undefined) => !!t && /\p{L}/u.test(t.t) && !ordinary(t.t) && !COMMON.has(t.stem) && !src.known.has(t.stem) && !(isCapital(t) && sources.some((x) => x.names.some((n) => n.stems.includes(t.stem))));
    // "severe obesity", "overweight and obesity", "excess weight including obesity": the word that holds on to the measure makes it another one.
    const here = tokens(p, seg.start, seg.end), named = claim.aliases.metric.some((words) => find(p, here, words.map((w) => phrase(w, w))).length > 0);
    // A part that does not name the measure takes it from the sentence, with everything that holds on to it there.
    const whole = named ? here : tokens(p, s.start, s.end);
    for (const h of claim.aliases.metric.flatMap((words) => find(p, whole, words.map((w) => phrase(w, w))))) {
      const near = (a: Token | undefined, b: Token | undefined) => !!a && !!b && /^[\s'"-]*$/.test(p.slice(a.end, b.start)), before = whole[h.from - 1], after = whole[h.to];
      if (near(before, whole[h.from]) && strict(before) && !groupsAt(src, whole).some((g) => h.from > g.from && h.from - 1 < g.to)) return before!;
      if (near(before, whole[h.from]) && /^(?:and|or|including|plus)$/.test(before!.t) && strict(whole[h.from - 2]) && /^[\s(]*$/.test(p.slice(whole[h.from - 2]!.end, before!.start))) return whole[h.from - 2]!;
      if (near(whole[h.to - 1], after) && TURNS.has(after!.t) && !src.known.has(after!.stem)) return after!;
      if (near(whole[h.to - 1], after) && /^(?:and|or)$/.test(after!.t) && near(after, whole[h.to + 1]) && strict(whole[h.to + 1]) && !groupsAt(src, whole).some((g) => h.to + 1 >= g.from && h.to + 1 < g.to)) return whole[h.to + 1]!;
    }
    return list.find((t) => (!(/^could$/.test(t.t) && /\bcan\b/.test(label)) && !(/^(?:think|thinks|thought|believe|believes|believed)$/.test(t.t) && /\b(?:say|call|rated)\b/.test(label)) && /^(?:want|wants|wanted|think|thinks|thought|believe|believes|believed|like|likes|liked|plan|plans|planned|hope|hopes|intend|prefer|need|needs|needed|could|would)$/.test(t.t) && !label.includes(t.stem))
      || (/^average/.test(label) && /^(?:longest|shortest|highest|lowest|maximum|minimum|median|typical|top|most)$/.test(t.t))
      || (t.start >= span.start && t.end <= span.end && /\p{L}/u.test(t.t) && !isCapital(t) && !ordinary(t.t) && !ordinary(t.t, OF_FIGURES) && !COMMON.has(t.stem) && t.stem !== 'people' && !src.known.has(t.stem) && !sources.some((x) => x.names.some((n) => n.stems.includes(t.stem))))) ?? null;
  }

  /** "every day" where the source counts "at least once a week". */
  function otherRhythm(claim: Claim, seg: Span): boolean {
    const text = p.slice(seg.start, seg.end), label = plain(claim.metric);
    const every = [...text.matchAll(/\b(?:every|each|once a|twice a|times a|once every) (day|week|month|year)\b|\b(daily|weekly|monthly|yearly|annually)\b/g)].map((m) => m[1] ?? { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year', annually: 'year' }[m[2]!]!);
    if (/monthly/.test(label) && /\b(?:a|per) (?:day|week|year)\b/.test(text)) return true;
    if (every.some((u) => (!label.includes(u) && !(u === 'day' && label.includes('daily'))) || /\blast \w+ \w+/.test(label))) return true;
    const span = /\blast (?:\w+ )?(day|week|month|year)s?\b/.exec(label)?.[1];
    return !!span && [...text.matchAll(/\b(?:in|over|during|within) the (?:last|past|previous) (?:\w+ )?(day|week|month|year)s?\b/g)].some((m) => m[1] !== span);
  }

  /** The first word that could point at a group or place this source does not cover. */
  function unexplained(src: Source, list: Token[], s: Span, use: Use, span: Span): Token | null {
    // Before the figure's own part of the sentence, another source's words are not strange.
    const fine = (t: Token) => (t.start < span.start && !isCapital(t) && sources.some((x) => x.known.has(t.stem))) || t.stem === 'people' || t.stem === 'person' || !/\p{L}/u.test(t.t) || src.known.has(t.stem) || ordinary(t.t) || COMMON.has(t.stem) || (!isCapital(t) && (ordinary(t.t, EVERYDAY) || ordinary(t.t, OF_FIGURES)));
    const named = find(p, list, allNames), inName = (i: number) => named.some((h) => i >= h.from && i < h.to);
    const groups = groupsAt(src, list), inGroup = (i: number) => groups.some((g) => i >= g.from && i < g.to);
    const metricStarts = new Set(src.claims.flatMap((c) => c.aliases.metric.flat()).map((w) => phrase(w, w).stems[0]!));
    for (let i = 0; i < list.length; i++) {
      const t = list[i]!, touching = (a: number, b: number) => list[a] && list[b] && /^[\s'"-]*$/.test(p.slice(list[a]!.end, list[b]!.start));
      if (/^(?:people|persons?|those|adults?|children|patients|residents|pupils)$/.test(t.t) && /^(?:with|without)$/.test(list[i + 1]?.t ?? '') && !list.slice(i + 2, i + 5).some((x) => metricStarts.has(x.stem) || (x.t.length > 3 && src.known.has(x.stem)))) return list[i + 1]!; // "people with a mental illness", but "children with obesity"
      if (inGroup(i) || inName(i)) continue;
      if (LOCAL.has(t.t) && !src.known.has(t.stem)) return t; // "the local rate", "in the county"
      const next = groups.find((g) => g.from === i + 1 && touching(i, i + 1)), previous = groups.find((g) => g.to === i && touching(i - 1, i));
      if ((PEOPLE.has(t.t) || PEOPLE.has(t.stem)) && !src.known.has(t.stem) && t.t !== 'people' && t.t !== 'person') return t;
      if (PEOPLE.has(t.t) && next && !(/^(?:people|person)$/.test(t.t) && /^aged /.test(p.slice(next.start, next.start + 5)))) return t; // "young women", "older renters", but "people aged 25 to 34" are just that group
      if (next && /^(?:new|old|older|senior|junior|low|high|poor|poorer|poorest|single|large|small|larger|smaller|third|first|second|other|some|many|few|several|half)$/.test(t.t)) return t;
      if (previous && ((NARROWS.has(t.t) && !src.groups.some((g) => g.stems.join(' ').includes(list.slice(i, i + 4).map((x) => x.stem).join(' ')))) || (t.t === 'who' && !list.slice(i + 1, i + 4).some((x) => metricStarts.has(x.stem))))) return t;
      if (fine(t)) continue;
      if (next || (previous && !/(?:ed|ing)$/.test(t.t))) return t; // a word glued to the group
      if (isCapital(t) && t.start !== s.start) return t;
      const inside = t.start >= span.start && t.end <= span.end, joined = groups.some((g) => i > g.to && i <= g.to + 2 && /^(?:and|or)$/.test(list[g.to]?.t ?? ''));
      if (/[^sui]s$/.test(t.t) && (inside || joined)) return t; // a plural we do not know may be a group
      const back = list.slice(Math.max(0, i - 3), i), prep = back.findLastIndex((x) => /^(?:among|amongst|for|by|of|in|across|within|from|at|per)$/.test(x.t));
      const place = /^(?:among|amongst|in|across|within)$/.test(back[prep]?.t ?? '') && /^(?:the|a|an)?$/.test(back.slice(prep + 1).map((x) => x.t).join(' ')), ofIt = /^ of (?:the |a |an |all |these |those )?$/.test(p.slice(use.end, t.start));
      if (prep >= 0 && (inside || place || ofIt) && back.slice(prep + 1).every((x) => ordinary(x.t) || src.known.has(x.stem))) return t;
    }
    return null;
  }
}

/** Require direct attachment or a clause continuing the same subject.
 * A possessive inside a limit can introduce another body's target. */
function attached(gap: string, comparison: string): boolean {
  if (/\b\w+'s\b/.test(comparison)) return false;
  const tail = gap.slice(Math.max(gap.lastIndexOf(','), gap.lastIndexOf(';')) + 1).trim();
  return /^(?:(?:which|that|it|a figure|and) )?(?:(?:is|was|sits|stands) )?(?:still |just |well |comfortably |far )?$/.test(tail ? tail + ' ' : '');
}

/** Words before a colon, a semicolon or "but" belong to another thought. */
const clauseStart = (p: string, s: Span, use: Use) => Math.max(s.start, ...[...p.slice(s.start, use.start).matchAll(/[:;]|,? but\b|, (?:yet|since|because|as|so|which means)\b/g)].map((m) => s.start + m.index));
/** "..., and we're supposed to clap" says nothing about the figure before it. */
const clauseOf = (p: string, s: Span, use: Use) => { const tail = /[:;]|, (?:and|but|so|yet|even though|although|though|which|who) /.exec(p.slice(use.end, s.end)); return p.slice(clauseStart(p, s, use), tail ? use.end + tail.index : s.end); };

/** The part of a sentence before its first figure applies to every figure after it. */
const prefixEnd = (items: Use[], s: Span) => items[0]?.start ?? s.end;

/** Which mention of a source a figure belongs to: its own part of the sentence first, then the nearest. */
function refsFor(refs: Ref[], seg: Span, s: Span, use: Use): { refs: Ref[]; unclear: boolean; here: boolean } {
  const key = (r: Ref) => r.ids.join('|') || '?';
  const settle = (list: Ref[]) => {
    // A name that does not say the edition is settled by a citation beside it that does.
    const sure = list.filter((r) => r.ids.length === 1), kept = list.filter((r) => r.ids.length !== 1 ? !sure.some((x) => r.ids.includes(x.ids[0]!)) : true);
    const seen = new Set<string>();
    return kept.sort((a, b) => Number(b.citation) - Number(a.citation)).filter((r) => !seen.has(key(r)) && seen.add(key(r)));
  };
  const all = settle([...refs]);
  const inside = refs.some((r) => r.start >= seg.start && r.start < seg.end);
  // Another source named in a different part of the sentence says nothing about this figure.
  if (all.length === 1 && !inside && all[0]!.ids.length === 0 && !all[0]!.citation) return { refs: [], unclear: false, here: false };
  if (all.length <= 1) return { refs: all, unclear: false, here: inside };
  const here = settle(refs.filter((r) => r.start >= seg.start && r.start < seg.end));
  if (here.length === 1) return { refs: here, unclear: false, here: true };
  // "62% [1][2]": two citations side by side are two supports. Two names in one part are not.
  if (here.length > 1) return { refs: here, unclear: !here.every((r) => r.citation), here: true };
  const before = refs.filter((r) => !r.citation && r.start >= s.start && r.end <= use.start).at(-1), after = refs.find((r) => r.citation && r.start >= use.end);
  if (before && after && key(before) !== key(after)) return { refs: [before, after], unclear: true, here: false };
  return { refs: [before ?? after ?? all[0]!], unclear: !before && !after, here: false };
}

/** Gives each figure its own part of the sentence, cut at the clearest break between it and the next. */
interface Part extends Span { cut: 'start' | 'strong' | 'change' | 'weak' }
function split(p: string, s: Span, items: Use[]): Part[] {
  const cuts: number[] = [], kinds: Part['cut'][] = ['start'];
  for (let i = 0; i + 1 < items.length; i++) {
    const a = Math.max(items[i]!.end, cuts.at(-1) ?? 0), b = items[i + 1]!.start, between = p.slice(a, Math.max(a, b));
    const change = /,? \(?(?:(?:up|down|rising|falling|compared with|against)(?: slightly| sharply)? from|up on|down on)\b/.exec(between) ?? /^ ?[^,]{0,20}, \(?from\b/.exec(between) ?? (/\bfrom $/.test(p.slice(s.start, items[i]!.start)) ? /,? to\b/.exec(between) : null);
    const over = change ? null : /,? (?:compared (?:with|to)|against|versus) /.exec(between), after = p.slice(b, items[i + 2]?.start ?? s.end);
    // "14% in 2023, compared with 10% in 2021" is the same group in another year.
    if (over && /\b(?:19|20)\d\d\b/.test(after) && between.slice(over.index + over[0].length).trim() === '') { cuts.push(a + over.index); kinds.push('change'); continue; }
    if (change) { cuts.push(a + change.index); kinds.push('change'); continue; }
    const order = [/[;:]|\. /, /,? (?:while|whereas|but|although|though|lag(?:s|ged)? behind|trail(?:s|ed)?|compared (?:with|to)|against|versus|vs\.?|as opposed to|rather than|than)\b/, /, and\b(?! (?:over|above|older))/, /,? and\b(?! (?:over|above|older))/, /,/, / to\b| or\b/, /\(/].map((re) => re.exec(between)?.index ?? -1), which = order.findIndex((x) => x >= 0);
    // "the 34 minutes average commute for women exceeds our limit": with no break, the words go with the figure, not with the limit.
    cuts.push(which < 0 ? (items[i + 1]!.operation === 'compares' ? Math.max(a, b) : a) : a + order[which]!);
    kinds.push(which === 0 || which === 1 ? 'strong' : 'weak');
  }
  return items.map((_, i) => ({ start: i === 0 ? s.start : cuts[i - 1]!, end: i === items.length - 1 ? s.end : cuts[i]!, cut: kinds[i]! }));
}

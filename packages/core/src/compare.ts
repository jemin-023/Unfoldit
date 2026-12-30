/**
 * Compares two papers point by point. The label comes from amounts, dates, and words such as "not" and "except".
 * What was not found is "not mentioned", never "not allowed". It never says whether anything is valid in law.
 */
import { amountsIn, daysIn, lengthsIn, sameAmount, type Amount, type Day, type Span } from './amounts.ts';
import { plain } from './draft.ts';
import { checkInvoice, type InvoiceView } from './invoice.ts';
import { readLong } from './long.ts';
import { COMMON } from './words.ts';

export type PairKind = 'promise' | 'invoice' | 'checklist';
export type CompareLabel = 'agrees' | 'differs' | 'not-mentioned' | 'exception' | 'not-allowed' | 'check' | 'supplied' | 'missing';
export type CompareReason = 'same' | 'same-words' | 'amount' | 'date' | 'length' | 'free' | 'not' | 'forbidden' | 'exception' | 'nothing-found' | 'no-amount' | 'no-date' | 'no-length' | 'per' | 'currency' | 'extra' | 'loose' | 'several' | 'found' | 'said-missing' | 'form' | 'unclear-date';
export interface PassageRef { start: number; end: number; words: string }
export interface CompareRow {
  label: CompareLabel; reason: CompareReason; a: PassageRef; b: PassageRef | null;
  /** The two values that decided it, as they are written. */
  from?: string; to?: string;
  /** The words of an exception in the second paper. Shown whatever the label is. */
  exception?: string;
  /** Another passage that may limit this one. */
  also?: PassageRef;
}
export interface CompareView {
  kind: 'compare'; level: 'found'; pair: PairKind; asOf: string; status: 'compared' | 'nothing'; attention: boolean;
  rows: CompareRow[];
  /** Points that only the second paper has. */
  onlyB: PassageRef[];
  /** Headings and titles, which were not compared. */
  skipped: PassageRef[]; invoice?: InvoiceView;
}

// Words that say the same in offers and contracts. Only for finding the passage, never for the label.
const SAME = ['cancel terminate cancellation termination withdraw withdrawal', 'fee charge price cost rate tariff', 'deliver delivery shipping shipment dispatch', 'refund repay repayment reimburse reimbursement', 'start begin commence commencement', 'deposit advance prepayment', 'customer client buyer you user tenant subscriber consumer', 'seller provider company supplier landlord vendor', 'warranty guarantee', 'install installation setup', 'renew renewal extend extension', 'support helpdesk', 'pay payment payable', 'late overdue delay', 'maintain maintenance repair', 'include included includes including', 'agreement contract', 'notice notify', 'passport', 'photo photograph picture', 'copy copies photocopy', 'certificate cert', 'application form'].map((l) => l.split(' '));
const root = (w: string) => { const s = w.replace(/^non-/, '').replace(/^refundable$/, 'refund').replace(/(?:'s|s)$/, '').replace(/(?:ied)$/, 'y').replace(/(?:ing|ed|ation|able)$/, '').replace(/([^aeiou])\1$/, '$1').replace(/e$/, ''); return s.length > 2 ? s : w; };
const KEY = new Map(SAME.flatMap((l) => l.flatMap((w) => [[w, l[0]!], [root(w), l[0]!]] as [string, string][])));
/** Who it is about, and whether it is allowed. Nearly every line has such words, so they do not show that two lines belong together. */
const EVERYWHERE = new Set(['customer', 'seller', 'allow', 'permit', 'entitl', 'forbidden', 'prohibit', 'possible', 'possibl', 'agreement', 'includ', 'include', 'fre', 'free', 'party', 'parties']);
/** "leaving" is as ordinary as "leave". */
const everyday = (w: string) => COMMON.has(w) || COMMON.has(w.replace(/'s$/, '')) || (w.length > 5 && (COMMON.has(w.replace(/(?:ing|ed|s)$/, '')) || COMMON.has(w.replace(/(?:ing|ed)$/, 'e'))));
const keyOf = (w: string) => KEY.get(w) ?? KEY.get(root(w)) ?? root(w);

const EXCEPT = /(?:,\s*|\s|^)(?:except(?: that| for| in| during| if| when| where)?|unless|other than|excluding|save for|apart from|provided (?:that)?|only (?:if|when|after|for|in|during|within|on)|subject to|but not|however|does not apply|not (?:in|during|within|for) the|without (?:the |your |our )?(?:prior |written |prior written )?(?:consent|permission|approval|agreement))\b/;
const FORBID = /\b(?:must not|may not|shall not|can ?not|can't|not (?:be )?(?:allowed|permitted|possible|entitled|available|included|refundable|covered)|prohibited|forbidden|excluded|no \p{L}+ (?:may|shall|can|will|is|are)|no (?:refund|right|cancellation|exceptions?|entitlement)|non-(?:refundable|transferable|cancellable)|without the right|under no circumstances)\b/u;
const NOT = /\b(?:not|no|never|neither|nor|none|without)\b|n't\b/, FREE = /\b(?:free of (?:charge|cost)|for free|free|no (?:extra |additional )?(?:charge|cost|fee)|without (?:a |any )?(?:charge|fee|cost|extra cost)|at no (?:extra |additional )?(?:cost|charge)|included(?: in the (?:price|fee))?|complimentary)\b/g;
/** A sentence that only goes on with the one before it, so an exception is never cut off. */
const GOES_ON = /^(?:however|but|except|unless|this (?:does|will|shall|is|right|offer|applies)|provided|excluding|only|these (?:do|are))\b/;

interface Listed extends PassageRef { heading: string }
interface Point extends PassageRef { plain: string; keys: Set<string>; common: Set<string>; amounts: Amount[]; days: Day[]; lengths: Span[]; main: string; exception: string | null; exceptionWords: string | null; free: boolean; forbids: boolean; not: boolean; title: boolean }
function pointsOf(text: string, isList = false): Point[] {
  const d = readLong(text, 'paper');
  if (d.kind !== 'read') return [];
  const list: Listed[] = []; let heading = '';
  const put = (start: number, end: number, numbered: boolean) => { const m = /^\s*(?:[-•*]|\(?(?:\d{1,2}(?:\.\d{1,2})*|[a-z]|[ivx]{1,4})[.)]|\d{1,2}(?:\.\d{1,2})+)\s+/.exec(text.slice(start, end)), at = start + (m?.[0].length ?? 0); if (m || numbered) heading = ''; if (at < end) list.push({ start: at, end, words: text.slice(at, end), heading }); };
  let number = false;
  for (const [i, s] of d.statements.entries()) {
    const last = list.at(-1), p = plain(text.slice(s.start, s.end)), next = d.statements[i + 1];
    // "4. Notice. Either party may ...": the heading is no point of its own, but it says what its clause is about.
    const name = /^(?:\(?\d{1,2}(?:\.\d{1,2})*[.)]?\s+)?(\p{L}[\p{L} ,&-]{1,40})[.:]$/u.exec(p)?.[1];
    if (!isList && name && name.split(' ').length <= 3 && next && !text.slice(s.end, next.start).includes('\n')) { heading = name; number = false; continue; }
    if (last && !heading && GOES_ON.test(p) && !/\n\s*\n\s*\d/.test(text.slice(last.end, s.start))) { last.end = s.end; last.words = text.slice(last.start, s.end); } else if (/[\p{L}\p{N}]/u.test(p) && !/^\(?(?:\d{1,2}(?:\.\d{1,2})*|[a-z])[.)]?$/.test(p)) { put(s.start, s.end, number || /\n\s*\n[^]*$/.test(text.slice(last?.end ?? 0, s.start)) && !(d.statements[i - 1] && heading && !/\n\s*\n/.test(text.slice(d.statements[i - 1]!.end, s.start)))); number = false; } else number = true;
  }
  return list.map((r, i) => {
    const p = plain(r.words), free = [...p.matchAll(FREE)].length > 0, bare = p.replace(FREE, ' '), cut = EXCEPT.exec(p), leading = cut !== null && cut.index === 0, comma = leading ? p.indexOf(',') : -1;
    // "Except in May, delivery is free": what follows the comma is the rule itself.
    const main = !cut ? p : leading ? (comma > 0 ? p.slice(comma + 1) : p) : p.slice(0, cut.index), exceptionWords = !cut ? null : (leading ? r.words.slice(0, comma > 0 ? comma : undefined) : r.words.slice(cut.index).replace(/^[,\s]+/, '')).replace(/[.\s]+$/, '');
    const all = (`${r.heading} ${bare}`.match(/\p{L}(?:[\p{L}\p{M}'-]*[\p{L}\p{M}])?/gu) ?? []).filter((w) => w.length > 2 || w === 'no');
    return { ...r, plain: p, main, exception: cut ? p.slice(cut.index) : null, exceptionWords, free, forbids: FORBID.test(main), not: NOT.test(main.replace(FREE, ' ')), keys: new Set(all.filter((w) => !everyday(w) || KEY.has(w)).map(keyOf).filter((k) => !EVERYWHERE.has(k))), common: new Set(all.filter((w) => COMMON.has(w) && w.length > 3 && !/^(?:that|this|with|from|have|will|your|they|them|than|then|when|which|what)$/.test(w)).map(root)), amounts: amountsIn(r.words), days: daysIn(r.words), lengths: lengthsIn(r.words), title: isTitle(r.words, isList ? 1 : i) };
  });
}
/** A title at the top, or a line that only introduces what follows. */
const isTitle = (words: string, i: number) => /:$/.test(words.trim()) || (i === 0 && !/[.!?;]$/.test(words.trim()) && words.trim().split(/\s+/).length <= 8 && !/\p{Sc}|%/u.test(words));

interface Match { b: Point; score: number }
function matcher(list: readonly Point[]): (a: Point) => Match[] {
  const count = new Map<string, number>(); for (const b of list) for (const k of b.keys) count.set(k, (count.get(k) ?? 0) + 1);
  const weight = (k: string) => Math.log(1 + (list.length + 1) / (count.get(k) ?? 1)), sum = (s: Iterable<string>) => { let n = 0; for (const k of s) n += weight(k); return n; };
  return (a) => list.map((b): Match => {
    const both = [...a.keys].filter((k) => b.keys.has(k));
    if (a.keys.size) return { b, score: both.length ? sum(both) / sum(a.keys) * (0.75 + 0.25 * Math.min(1, sum(both) / Math.max(sum(b.keys), 0.01))) : 0 };
    // Only everyday words, such as "The first month": then the other passage has to be about nothing else either.
    const plainBoth = [...a.common].filter((k) => b.common.has(k)).length; return { b, score: a.common.size && !b.keys.size ? plainBoth / Math.max(a.common.size, b.common.size) : 0 };
  }).filter((m) => m.score > 0).sort((x, y) => y.score - x.score || x.b.start - y.b.start);
}
const SURE = 0.55, MAYBE = 0.4;
const ref = (p: PassageRef): PassageRef => ({ start: p.start, end: p.end, words: p.words }), written = (p: Point, x: { start: number; end: number }) => p.words.slice(x.start, x.end);

/** One label for two passages that speak about the same thing. */
export function judge(a: Point, b: Point): Pick<CompareRow, 'label' | 'reason' | 'from' | 'to' | 'exception'> {
  const exception = b.exceptionWords && !(a.exception && a.exceptionWords!.toLowerCase() === b.exceptionWords.toLowerCase()) ? { exception: b.exceptionWords } : {};
  const say = (label: CompareLabel, reason: CompareReason, from?: string, to?: string) => ({ label, reason, ...(from === undefined ? {} : { from }), ...(to === undefined ? {} : { to }), ...exception });
  if (b.forbids && !a.forbids) return say('not-allowed', 'forbidden');
  // Values inside the exception belong to it, not to the rule.
  const inMain = <T extends { start: number }>(list: T[]) => (b.exception && !b.plain.startsWith(b.exception.trimStart()) ? list.filter((x) => x.start < b.plain.length - b.exception!.length) : list), theirs = inMain(b.amounts), their = { days: inMain(b.days), lengths: inMain(b.lengths) };
  let same = false;
  const money = theirs.filter((y) => y.currency && y.currency !== '%');
  if (a.free !== b.free && (a.free ? money.length : a.amounts.some((x) => x.currency && x.currency !== '%') && !money.length)) return say('differs', 'free', a.free ? undefined : written(a, a.amounts[0]!), a.free ? written(b, money[0]!) : undefined);
  for (const x of a.amounts) {
    const kind = theirs.filter((y) => (x.currency === '%') === (y.currency === '%'));
    if (!kind.length) return say('check', 'no-amount', written(a, x));
    const alike = kind.filter((y) => x.currency === y.currency || !x.currency || !y.currency);
    if (!alike.length) return say('check', 'currency', written(a, x), written(b, kind[0]!));
    const per = alike.filter((y) => y.per === x.per || !x.per || !y.per);
    if (!per.length) return say('check', 'per', written(a, x), written(b, alike[0]!));
    if (!per.some((y) => sameAmount(x, y))) return say('differs', 'amount', written(a, x), written(b, per[0]!));
    // The number is the same, but only one of them says for how long.
    if (!per.some((y) => sameAmount(x, y) && y.per === x.per)) return say('check', 'per', written(a, x), written(b, per[0]!));
    same = true;
  }
  for (const x of a.days) {
    if (!their.days.length) return say('check', 'no-date', written(a, x));
    if (x.month === '?' || their.days.some((y) => y.month === '?')) return say('check', 'unclear-date', written(a, x), written(b, their.days[0]!));
    if (!their.days.some((y) => (x.date && y.date ? x.date === y.date : x.month === y.month))) return say('differs', 'date', written(a, x), written(b, their.days[0]!));
    same = true;
  }
  for (const x of a.lengths) {
    if (!their.lengths.length) return say('check', 'no-length', x.words);
    if (!their.lengths.some((y) => x.days === y.days && x.months === y.months)) return say(their.lengths.some((y) => (x.days === null) === (y.days === null)) ? 'differs' : 'check', 'length', x.words, their.lengths[0]!.words);
    same = true;
  }
  if (a.not !== b.not && !(a.free && b.free)) return say('differs', 'not');
  if (exception.exception) return say('exception', 'exception');
  const extra = !a.amounts.length && theirs.length ? written(b, theirs[0]!) : !a.days.length && their.days.length ? written(b, their.days[0]!) : !a.lengths.length && their.lengths.length ? their.lengths[0]!.words : null;
  if (extra) return say('check', 'extra', undefined, extra);
  return same || (a.free && b.free) ? say('agrees', 'same') : say('agrees', 'same-words');
}
/** What the user should see first, when several passages speak about the same point. */
const WEIGHT: Record<CompareLabel, number> = { 'not-allowed': 6, differs: 5, exception: 4, check: 3, agrees: 2, 'not-mentioned': 0, supplied: 2, missing: 0 };

export function comparePapers(a: string, b: string): Pick<CompareView, 'rows' | 'onlyB' | 'skipped'> {
  const first = pointsOf(a), second = pointsOf(b), points = first.filter((p) => !p.title), others = second.filter((p) => !p.title), find = matcher(others), used = new Set<Point>();
  const rows = points.map((p): CompareRow => {
    const list = find(p), sure = list.filter((m) => m.score >= SURE), maybe = list.filter((m) => m.score >= MAYBE && m.score < SURE);
    if (!sure.length) {
      if (!maybe.length) return { label: 'not-mentioned', reason: 'nothing-found', a: ref(p), b: null };
      used.add(maybe[0]!.b); const j = judge(p, maybe[0]!.b);
      return { ...j, label: 'check', reason: 'loose', a: ref(p), b: ref(maybe[0]!.b), ...(maybe[1] ? { also: ref(maybe[1].b) } : {}) };
    }
    for (const m of sure) used.add(m.b);
    // The closest passage has no amount or date to compare, but another one about the same thing has: that is the one to look at.
    const bare = judge(p, sure[0]!.b);
    if (/^no-/.test(bare.reason)) {
      const other = list.filter((m) => m !== sure[0] && m.score >= 0.3).map((m) => ({ ...m, j: judge(p, m.b) })).find((m) => !/^no-/.test(m.j.reason));
      if (other) {
        used.add(other.b);
        // "including water", and a second clause that speaks of water: then the amount alone does not settle it.
        const more = [...p.keys].some((k) => sure[0]!.b.keys.has(k) && !other.b.keys.has(k)), open = other.j.label === 'agrees' && (more || (other.score < SURE && other.j.reason !== 'same'));
        return { ...other.j, ...(open ? { label: 'check' as const, reason: 'several' as const } : {}), a: ref(p), b: ref(other.b), ...(more ? { also: ref(sure[0]!.b) } : {}) };
      }
    }
    // The closest passage decides. Another one that is as close may not say something else quietly.
    const near = sure.filter((m) => m.score >= sure[0]!.score * 0.85).map((m) => ({ ...m, j: judge(p, m.b) })), telling = near.filter((m) => !/^no-/.test(m.j.reason)), close = telling.length ? telling : near, main = close[0]!, limits = [...sure, ...maybe].filter((m) => m !== main && m.b !== main.b).map((m) => ({ ...m, j: judge(p, m.b) })).filter((m) => m.j.label === 'not-allowed' || m.j.exception).sort((x, y) => WEIGHT[y.j.label] - WEIGHT[x.j.label])[0];
    if (close.length > 1 && new Set(close.map((m) => `${m.j.label}${m.j.reason}`)).size > 1 && !limits) {
      const worst = [...close].sort((x, y) => WEIGHT[y.j.label] - WEIGHT[x.j.label])[0]!, best = close.find((m) => m.j.label === 'agrees');
      if (best) return { ...worst.j, label: 'check', reason: 'several', a: ref(p), b: ref(best.b), also: ref(worst.b) };
    }
    if (limits && WEIGHT[main.j.label] < WEIGHT.differs) return { ...main.j, label: limits.score >= SURE && limits.j.exception && main.j.label === 'agrees' ? 'exception' : 'check', reason: limits.score >= SURE && limits.j.exception ? 'exception' : 'several', ...(limits.j.exception ? { exception: limits.j.exception } : {}), a: ref(p), b: ref(main.b), also: ref(limits.b) };
    return { ...main.j, ...(main.score < 0.65 && main.j.label === 'agrees' && main.j.reason === 'same-words' ? { label: 'check' as const, reason: 'loose' as const } : {}), a: ref(p), b: ref(main.b), ...(limits ? { also: ref(limits.b) } : {}) };
  });
  return { rows, onlyB: others.filter((p) => !used.has(p)).map(ref), skipped: [...first.filter((p) => p.title)].map(ref) };
}

const MISSING = /\b(?:missing|not (?:yet|attached|available|enclosed|included|supplied)|to follow|pending|don't have|do not have|no|without|lost)\b/, FORMS: [string, RegExp][] = [['original', /\boriginals?\b/], ['copy', /\b(?:cop(?:y|ies)|photocop(?:y|ies)|scans?|scanned)\b/], ['certified', /\b(?:certified|attested|notari[sz]ed)\b/], ['translated', /\btranslat(?:ed|ion)s?\b/]];
/** What is needed, and whether the second list has it. That something is there does not mean that an office takes it. */
export function compareChecklist(needed: string, have: string): Pick<CompareView, 'rows' | 'onlyB' | 'skipped'> {
  const items = (text: string) => pointsOf(text.replace(/([^\n])\n(?!\n)/g, '$1\n\n').replace(/;\s*(?=\S)/g, ';\n').replace(/([^\n])\n(?!\n)/g, '$1\n\n'), true), first = items(needed), second = items(have), points = first.filter((p) => !p.title), others = second.filter((p) => !p.title), find = matcher(others), used = new Set<Point>();
  const formsOf = (p: Point) => FORMS.filter(([, re]) => re.test(p.plain)).map(([n]) => n), bare = (p: Point): Point => ({ ...p, keys: new Set([...p.keys].filter((k) => !['copy', 'original', 'certified', 'attest', 'translat', 'recent', 'valid', 'signed'].includes(k))) });
  const at = (text: string, p: PassageRef) => { const i = text.indexOf(p.words); return i < 0 ? ref(p) : { start: i, end: i + p.words.length, words: p.words }; };
  const rows = points.map((p): CompareRow => {
    const list = find(bare(p).keys.size ? bare(p) : p), m = list[0], optional = p.exceptionWords ?? /\b(?:if applicable|optional|if any|where relevant)\b/.exec(p.plain)?.[0], more = optional ? { exception: optional } : {}, a = at(needed, p);
    if (!m || m.score < MAYBE) return { label: 'missing', reason: 'nothing-found', a, b: null, ...more };
    used.add(m.b); const b = at(have, m.b);
    if (MISSING.test(m.b.plain)) return { label: 'missing', reason: 'said-missing', a, b, ...more };
    if (m.score < SURE) return { label: 'check', reason: 'loose', a, b, ...more };
    const want = formsOf(p), got = formsOf(m.b), wrong = want.find((f) => !got.includes(f));
    if (wrong || (want.includes('original') && got.includes('copy'))) return { label: 'check', reason: 'form', a, b, from: wrong ?? 'original', ...more };
    return { label: 'supplied', reason: 'found', a, b, ...more };
  });
  return { rows, onlyB: others.filter((p) => !used.has(p)).map((p) => at(have, p)), skipped: first.filter((p) => p.title).map((p) => at(needed, p)) };
}

export function compareCase(pair: PairKind, a: string, b: string | null, asOf: string): CompareView {
  const base = { kind: 'compare' as const, level: 'found' as const, pair, asOf }, none = { rows: [], onlyB: [], skipped: [] };
  const points = b === null ? none : pair === 'checklist' ? compareChecklist(a, b) : comparePapers(a, b), invoice = pair === 'invoice' ? checkInvoice(a) : null;
  const open = points.rows.some((r) => r.label !== 'agrees' && r.label !== 'supplied') || (invoice !== null && invoice.state !== 'fits');
  return { ...base, ...points, ...(invoice ? { invoice } : {}), status: points.rows.length || invoice ? 'compared' : 'nothing', attention: open };
}

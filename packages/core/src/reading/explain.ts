/**
 * Level 2: the plain meaning of one block, by checked rules. The paper's own words are copied and only the frame is ours.
 * Every limiting word (if, unless, except, only, ...) must end up in `limits`, tied to the rule it limits.
 * When that cannot be done with certainty the block is not explained: a lost exception is worse than no explanation.
 */
import type { Block } from './layout.ts';
import { splitSentences, type ReadClaim } from './claims.ts';
import type { LineRef, ReadLine, ReadPage } from './page.ts';

export type Move = 'must' | 'must-not' | 'may' | 'deadline' | 'amount' | 'definition' | 'consequence';
/** `of`: the parts it limits, by index. Never empty. */
export type Limit = { kind: 'condition' | 'exception'; words: string; lines: LineRef[]; of: number[] };
export interface Part { move: Move; who: string | null; what: string; claims: string[]; lines: LineRef[] }
export interface Explained { state: 'explained'; block: string; parts: Part[]; limits: Limit[]; missing: string[] }
export type NotExplained = {
  state: 'not-explained'; block: string;
  why: 'unread-line' | 'uncertain-line' | 'unclear-scope' | 'unsupported' | 'nested-exception' | 'unresolved-reference' | 'misaligned-table';
};
export type Explanation = Explained | NotExplained;

const NOT_LETTER = '(?<![\\p{L}\\p{M}])';
const NOT_LETTER_AFTER = "(?![\\p{L}\\p{M}'’])";
const EXCEPTION = 'except(?:\\s+(?:where|when|if|for|in|that))?|excluding|other\\s+than|unless(?:\\s+and\\s+until)?|notwithstanding|save\\s+(?:for|that|where)|barring|apart\\s+from|however|but\\s+not|सिवाय|छोड़कर|छोडकर|के\\s+अलावा|अलावा|परंतु|लेकिन|किंतु|मगर';
const CONDITION = 'only\\s+if|provided(?:\\s+that)?|subject\\s+to|in\\s+case|in\\s+the\\s+event|as\\s+long\\s+as|so\\s+long\\s+as|if|only|when|whenever|where|बशर्ते|यदि|अगर|जब\\s+तक|केवल|जब|जहाँ|जहां';
const limiterRe = (): RegExp => new RegExp(`${NOT_LETTER}(?:(${EXCEPTION})|(${CONDITION}))${NOT_LETTER_AFTER}`, 'giu');

// Modals, negative first so that "must not" is never read as "must".
const NEG = "(?:must|shall|may|will|can|could)\\s+not|cannot|can't|mustn't|shan't|won't|do\\s+not|don't|(?:is|are)\\s+(?:prohibited|forbidden|barred)|नहीं\\s+(?:होगा|होंगे|होगी|चाहिए|करना\\s+चाहिए|सकता|सकते|सकती|सकेगा|सकेंगे|सकेगी)|मना|वर्जित|निषिद्ध";
const NOT_RULE_RE = /(?<![\p{L}\p{M}])(?:(?:is|are)\s+not\s+(?:refundable|transferable|allowed|permitted|valid|accepted)|non[\s-]refundable)(?![\p{L}\p{M}])/iu;
const MUST = '(?:must|shall|(?:is|are)\\s+required\\s+to|(?:is|are)\\s+obliged\\s+to|has\\s+to|have\\s+to|needs?\\s+to|अनिवार्य|आवश्यक|होगा|होंगे|होगी|चाहिए)';
const MAY = '(?:may|can|(?:is|are)\\s+(?:allowed|permitted|entitled)\\s+to|सकता|सकते|सकती|सकेगा|सकेंगे|सकेगी)';
const modalRe = (): RegExp => new RegExp(`${NOT_LETTER}(?:(${NEG})|(${MUST})|(${MAY}))${NOT_LETTER_AFTER}`, 'giu');

/** "May" with a capital is a month, not a permission. */
const hasModalWord = (t: string): boolean => [...t.matchAll(modalRe())].some((m) => m[0] !== 'May') || NOT_RULE_RE.test(t);
/** Words that cut a rule down without being on the list of limiting words: they must not slip through inside a plain sentence. */
const CUTS_RE = /(?<![\p{L}\p{M}])(?:exempt(?:ed|ion)?|waive[sd]?|waiver|not\s+apply|does\s+not|free\s+of|free\s+from|unapplicable)(?![\p{L}\p{M}])|छूट|मुक्त|माफ/iu;
const NEGATION_RE = /(?<![\p{L}\p{M}])(?:not|no|never|neither|nor|without|none)(?![\p{L}\p{M}])|नहीं|बिना/iu;
const DEFINITION_RE = /(?<![\p{L}\p{M}])(?:means|shall\s+mean|is\s+defined\s+as|refers\s+to)(?![\p{L}\p{M}])|का\s+अर्थ|से\s+तात्पर्य/iu;
const CONSEQUENCE_RE = /^(?:otherwise|failing\s+which|in\s+default|failing\s+that|अन्यथा)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])(?:will|shall)\s+be\s+(?:forfeited|cancelled|canceled|charged|levied|withdrawn|rejected|refused|deducted|liable)|जब्त|रद्द\s+कर\s+दिया\s+जाएगा/iu;
const DEADLINE_RE = /(?<![\p{L}\p{M}])(?:last\s+date|deadline|due|by|before|till|until|extended|on\s+or\s+before)(?![\p{L}\p{M}])|तिथि|तक|अंतिम/iu;
const REFERENCE_RE = /(?<![\p{L}\p{M}])(clause|section|rule|article|paragraph|para|schedule|annexure|annex|appendix|खंड|धारा|अनुच्छेद|नियम|अनुसूची|परिशिष्ट|संलग्नक)\s+(\d+(?:\.\d+)*(?:\([a-z0-9]+\))?|[A-Z]|[IVX]{1,5}|[क-ह])(?![\p{L}\p{M}\d])/giu;
const LIST_PREFIX_RE = /^(?:[-•●▪◦]\s+|\d+[.)]\s+|\([a-zA-Z0-9]+\)\s+|[a-zA-Z][.)]\s+)/;

interface Source { text: string; segs: { id: LineRef; start: number; end: number }[] }
interface Found { index: number; end: number; kind: 'condition' | 'exception' }
const trimEdge = (s: string): string => s.replace(/^[\s,;:–—-]+|[\s,;:–—-]+$/g, '');
const no = (block: Block, why: NotExplained['why']): NotExplained => ({ state: 'not-explained', block: block.id, why });

/** The block's own text, rebuilt from its lines, or the reason it cannot be trusted. */
function sourceOf(block: Block, lineById: Map<LineRef, ReadLine>): Source | NotExplained['why'] {
  const segs: Source['segs'] = [];
  const parts: string[] = [];
  let at = 0;
  for (const id of block.lines) {
    const l = lineById.get(id);
    if (!l) return 'unsupported';
    if (l.state === 'unread' || l.text === null || l.doubts.some((d) => d.kind === 'cut-off')) return 'unread-line';
    if (l.state === 'uncertain') return 'uncertain-line';
    const t = l.text.trim();
    if (parts.length) at += 1;
    segs.push({ id, start: at, end: at + t.length });
    parts.push(t);
    at += t.length;
  }
  const text = parts.join(' ');
  return text.includes('▨') ? 'unread-line' : { text, segs };
}
const linesOf = (src: Source, a: number, b: number): LineRef[] => src.segs.filter((s) => s.end > a && s.start < b).map((s) => s.id);

function limitersIn(text: string, from = 0, to = text.length): Found[] {
  const re = limiterRe();
  const out: Found[] = [];
  for (const m of text.slice(from, to).matchAll(re)) out.push({ index: from + (m.index ?? 0), end: from + (m.index ?? 0) + m[0].length, kind: m[1] ? 'exception' : 'condition' });
  return out;
}

/** Two limiting words close together are one limit only when they are a fixed phrase; otherwise the scope is not certain. */
function nestedWhy(found: readonly Found[]): NotExplained['why'] | null {
  if (found.length < 2) return null;
  return found.some((f) => f.kind === 'exception') ? 'nested-exception' : 'unclear-scope';
}

function clauseExists(all: readonly Block[], self: Block, word: string, id: string): boolean {
  const esc = id.replace(/[.()]/g, (c) => `\\${c}`);
  const own = new RegExp(`^\\s*(?:\\(?${esc}\\)?(?![\\p{L}\\p{M}\\d])|${word}\\s+${esc}(?![\\p{L}\\p{M}\\d]))`, 'iu');
  return all.some((b) => b.id !== self.id && b.kind !== 'page-furniture' && own.test(b.text));
}

/** Every "clause 14", "Annexure B" and the like must be a heading or item somewhere else in the paper. */
function referencesResolved(texts: readonly string[], all: readonly Block[], self: Block): boolean {
  for (const t of texts) {
    for (const m of t.matchAll(REFERENCE_RE)) if (!clauseExists(all, self, m[1]!, m[2]!)) return false;
  }
  return true;
}

function footnoteMarks(text: string): string[] {
  const marks = new Set<string>();
  for (const m of text.matchAll(/([*†‡§]+)/g)) marks.add(m[1]!);
  for (const m of text.matchAll(/\[(\d{1,2})\]/g)) marks.add(m[1]!);
  for (const m of text.matchAll(/([¹²³⁴⁵⁶⁷⁸⁹⁰]+)/g)) marks.add([...m[1]!].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
  for (const m of text.matchAll(/[A-Za-z](\d{1,2})(?=[\s.,;:!?)]|$)/g)) marks.add(m[1]!);
  for (const m of text.matchAll(/(?<=\S)\s?\(([a-z])\)/g)) marks.add(`(${m[1]!})`);
  return [...marks];
}

interface Draft { parts: Part[]; limits: Limit[]; sentenceParts: number[][]; ranges: [number, number][] }

export function explainBlock(block: Block, all: readonly Block[], claims: readonly ReadClaim[], pages: readonly ReadPage[]): Explanation {
  if (block.kind === 'table') return no(block, block.table?.state === 'misaligned' ? 'misaligned-table' : 'unsupported');
  if (block.kind !== 'paragraph' && block.kind !== 'list-item') return no(block, 'unsupported');
  const lineById = new Map<LineRef, ReadLine>();
  for (const p of pages) for (const l of p.lines) lineById.set(l.id, l);
  const src = sourceOf(block, lineById);
  if (typeof src === 'string') return no(block, src);

  const myClaims = claims.filter((c) => c.block === block.id);
  const d: Draft = { parts: [], limits: [], sentenceParts: [], ranges: [] };
  const prefix = block.kind === 'list-item' ? (LIST_PREFIX_RE.exec(src.text)?.[0].length ?? 0) : 0;
  const sentences = splitSentences(src.text).map(([a, b]): [number, number] => [Math.max(a, prefix), b]).filter(([a, b]) => b > a);
  if (sentences.length === 0) return no(block, 'unsupported');
  d.ranges = sentences;

  const fail = readSentences(block, src, sentences, myClaims, d);
  if (fail) return no(block, fail);

  const texts = [src.text];
  const extra = attachOutside(block, all, src, d, texts, lineById);
  if (extra) return no(block, extra);
  if (!referencesResolved(texts, all, block)) return no(block, 'unresolved-reference');
  if (d.parts.length === 0) return no(block, 'unsupported');

  const missing = d.parts.some((p) => (p.move === 'must' || p.move === 'must-not' || p.move === 'may') && p.who === null && /[A-Za-z]/.test(p.what)) ? ['who'] : [];
  return { state: 'explained', block: block.id, parts: d.parts, limits: d.limits, missing };
}

function readSentences(block: Block, src: Source, sentences: readonly [number, number][], claims: readonly ReadClaim[], d: Draft): NotExplained['why'] | null {
  for (let si = 0; si < sentences.length; si += 1) {
    const [a, b] = sentences[si]!;
    const text = src.text;
    if (CUTS_RE.test(text.slice(a, b))) return 'unclear-scope';
    const found = limitersIn(text, a, b);
    const modals = [...text.slice(a, b).matchAll(modalRe())].filter((m) => m[0] !== 'May').map((m) => ({ index: a + (m.index ?? 0), end: a + (m.index ?? 0) + m[0].length, move: (m[1] ? 'must-not' : m[2] ? 'must' : 'may') as Move }));
    const first = found[0];
    // A sentence that opens with an exception word, or with a condition word and no rule of its own, limits the sentence before it.
    const startsWithLimit = first !== undefined && first.index === a && (first.kind === 'exception' || modals.length === 0);
    if (startsWithLimit) {
      const why = nestedWhy(found.slice(1).length ? found : []);
      if (why) return why;
      const prev = d.sentenceParts[si - 1];
      if (!prev || prev.length !== 1) return 'unclear-scope';
      d.limits.push({ kind: first.kind, words: trimEdge(text.slice(a, b)), lines: linesOf(src, a, b), of: [...prev] });
      d.sentenceParts.push([]);
      continue;
    }
    if (modals.length >= 2) {
      if (found.length) return 'unclear-scope';
      const idx = splitModalClauses(text, a, b, modals);
      if (!idx) return 'unclear-scope';
      d.sentenceParts.push(idx.map((r) => addPart(d, src, claims, r.move, r.a, r.b, r.modal)));
      continue;
    }
    if (modals.length === 1) {
      const m = modals[0]!;
      const idx = addModalSentence(d, src, claims, a, b, m, found);
      if (typeof idx === 'string') return idx;
      d.sentenceParts.push([idx]);
      continue;
    }
    // No modal: a deadline, an amount, a definition or a consequence, or the block is not explained.
    const here = claims.filter((c) => c.value.state === 'known' && text.slice(a, b).includes(c.raw));
    const body = text.slice(a, b);
    const ruleEnd = found[0] ? found[0].index : b;
    const notRule = NOT_RULE_RE.test(text.slice(a, ruleEnd));
    if (!notRule && NEGATION_RE.test(body)) return 'unsupported';
    const move: Move | null = notRule ? 'must-not'
      : CONSEQUENCE_RE.test(body) ? 'consequence'
      : DEFINITION_RE.test(body) ? 'definition'
      : here.some((c) => c.kind === 'date') && DEADLINE_RE.test(body) ? 'deadline'
      : here.some((c) => c.kind === 'money' || c.kind === 'percent') ? 'amount'
      : null;
    if (!move) return 'unsupported';
    const why = nestedWhy(found);
    if (why) return why;
    let end = b;
    if (found[0]) end = found[0].index;
    const idx = pushPart(d, src, claims, move, null, trimEdge(text.slice(a, end)), a, end);
    if (found[0]) d.limits.push({ kind: found[0].kind, words: trimEdge(text.slice(found[0].index, b)), lines: linesOf(src, found[0].index, b), of: [idx] });
    d.sentenceParts.push([idx]);
  }
  void block;
  return null;
}

function pushPart(d: Draft, src: Source, claims: readonly ReadClaim[], move: Move, who: string | null, what: string, a: number, b: number): number {
  const ids = claims.filter((c) => src.text.slice(a, b).includes(c.raw) && c.lines.some((l) => linesOf(src, a, b).includes(l))).map((c) => c.id);
  d.parts.push({ move, who: who && who.length ? who : null, what, claims: ids, lines: linesOf(src, a, b) });
  return d.parts.length - 1;
}

const isHindi = (s: string): boolean => /[\u0900-\u097F]/.test(s);

/** One rule, with the limits on either side of its modal word. */
function addModalSentence(d: Draft, src: Source, claims: readonly ReadClaim[], a: number, b: number, m: { index: number; end: number; move: Move }, found: readonly Found[]): number | NotExplained['why'] {
  const text = src.text;
  const before = found.filter((f) => f.end <= m.index), after = found.filter((f) => f.index >= m.end);
  if (before.length + after.length !== found.length) return 'unclear-scope';   // a limiting word inside the modal phrase
  if (before.length > 1 || after.length > 1) return nestedWhy(found) ?? 'unclear-scope';
  let whoFrom = a, whoTo = m.index, tailFrom = m.end, tailTo = b;
  const limits: Omit<Limit, 'of'>[] = [];
  if (before[0]) {
    const f = before[0];
    // The condition runs to the last comma (or "then", "तो") before the modal word; without one its end is not known.
    const seg = text.slice(f.index, m.index);
    const cut = Math.max(seg.lastIndexOf(','), seg.search(/\s(?:then|तो)\s[^,]*$/u));
    if (cut <= 0) return 'unclear-scope';
    const stop = f.index + cut;
    limits.push({ kind: f.kind, words: trimEdge(text.slice(f.index, stop)), lines: linesOf(src, f.index, stop) });
    if (f.index === a) whoFrom = stop; else whoTo = f.index;
  }
  if (after[0]) {
    const f = after[0];
    limits.push({ kind: f.kind, words: trimEdge(text.slice(f.index, b)), lines: linesOf(src, f.index, b) });
    tailTo = f.index;
  }
  const hindi = isHindi(text.slice(a, b));
  const whoText = hindi ? '' : trimEdge(text.slice(whoFrom, whoTo));
  // In Hindi the modal ends the clause, so what comes before it is the rule; keep a must-not word so the text never reads as its opposite.
  const what = hindi ? trimEdge(text.slice(whoFrom, m.move === 'must-not' ? m.end : whoTo)) : trimEdge(text.slice(tailFrom, tailTo));
  if (!what) return 'unclear-scope';
  const idx = pushPart(d, src, claims, m.move, whoText, what, Math.min(whoFrom, tailFrom), Math.max(whoTo, tailTo));
  for (const l of limits) d.limits.push({ ...l, of: [idx] });
  return idx;
}

/** Two rules in one sentence, cut at a joining word between their modal words. */
function splitModalClauses(text: string, a: number, b: number, modals: readonly { index: number; end: number; move: Move }[]): { a: number; b: number; move: Move; modal: { index: number; end: number } }[] | null {
  if (modals.length !== 2) return null;
  const [m1, m2] = [modals[0]!, modals[1]!];
  if (isHindi(text.slice(a, b))) return null;
  const between = text.slice(m1.end, m2.index);
  const cut = Math.max(between.lastIndexOf(' and '), between.lastIndexOf(', '));
  if (cut < 0) return null;
  const split = m1.end + cut;
  return [{ a, b: split, move: m1.move, modal: m1 }, { a: split + (between[cut] === ',' ? 2 : 5), b, move: m2.move, modal: m2 }];
}

function addPart(d: Draft, src: Source, claims: readonly ReadClaim[], move: Move, a: number, b: number, modal: { index: number; end: number }): number {
  return pushPart(d, src, claims, move, trimEdge(src.text.slice(a, modal.index)), trimEdge(src.text.slice(modal.end, b)), a, b);
}

/** Limits that sit outside the block's own sentences: a footnote it points to, and an exception that opens the next block. */
function attachOutside(block: Block, all: readonly Block[], src: Source, d: Draft, texts: string[], lineById: Map<LineRef, ReadLine>): NotExplained['why'] | null {
  const at = all.findIndex((b) => b.id === block.id);
  for (const mark of footnoteMarks(src.text)) {
    const note = all.slice(at + 1).find((b) => b.kind === 'footnote' && b.mark === mark);
    if (!note) continue;   // a number that is not a mark
    const nsrc = sourceOf(note, lineById);
    if (typeof nsrc === 'string') return nsrc;
    const body = nsrc.text.replace(/^\s*(?:[*†‡§]+|\(\w+\)|\d+[.)])\s*/, '');
    const offset = nsrc.text.length - body.length;
    texts.push(body);
    const found = limitersIn(body);
    const sentence = d.sentenceParts.find((_, i) => { const [a, b] = d.ranges[i] ?? [0, 0]; return footnoteMarks(src.text.slice(a, b)).includes(mark); });
    if (found.length === 0) {
      // A note with no limiting word is background only if it holds no rule, figure or date.
      if (hasModalWord(body) || /\d/.test(body)) return 'unclear-scope';
      continue;
    }
    const why = nestedWhy(found);
    if (why) return why;
    if (!sentence || sentence.length !== 1) return 'unclear-scope';
    const f = found[0]!;
    d.limits.push({ kind: f.kind, words: trimEdge(body.slice(f.index)), lines: linesOf(nsrc, offset + f.index, nsrc.text.length), of: [...sentence] });
  }
  // An exception at the start of the next block (also on the next page) belongs to the last rule of this one.
  const next = all.slice(at + 1).find((b) => b.kind !== 'footnote' && b.kind !== 'page-furniture');
  if (next && (next.kind === 'paragraph' || next.kind === 'list-item')) {
    const nsrc = sourceOf(next, lineById);
    if (typeof nsrc !== 'string') {
      const [a, b] = splitSentences(nsrc.text)[0] ?? [0, 0];
      const found = limitersIn(nsrc.text, a, b);
      const hasModal = hasModalWord(nsrc.text.slice(a, b));
      if (found[0] && found[0].index === a && (found[0].kind === 'exception' || !hasModal)) {
        const why = nestedWhy(found.length > 1 ? found : []);
        if (why) return why;
        const last = d.sentenceParts.at(-1);   // a fragment before it leaves none: then the scope is not known
        if (!last || last.length !== 1) return 'unclear-scope';
        texts.push(nsrc.text.slice(a, b));
        d.limits.push({ kind: found[0].kind, words: trimEdge(nsrc.text.slice(a, b)), lines: linesOf(nsrc, a, b), of: [...last] });
      }
    } else if (nsrc === 'unread-line' || nsrc === 'uncertain-line') {
      // The first words of the next block cannot be read: an exception might be hidden there.
      const first = lineById.get(next.lines[0] ?? '');
      if (first && (first.state !== 'read' || first.text === null)) return nsrc;
    }
  }
  return null;
}

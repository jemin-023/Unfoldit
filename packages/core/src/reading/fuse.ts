/**
 * Turns two OCR readings and any hidden PDF text into one set of lines.
 * Decisive words are compared as an ordered sequence; any disagreement keeps the line uncertain rather than guessing.
 */
import { iou, mergeBoxes, unionBox, xOverlap, yOverlap } from './box.ts';
import type { Doubt, Engine, PageBox, RawLine, RawPage, RawWord, ReadLine, ReadPage } from './page.ts';

/** Below this on a decisive word, the line is marked low-confidence. Not a probability; tuned and frozen in Task 16. */
export const MIN_CONFIDENCE = 0.5;

const DECISIVE_PHRASES: readonly (readonly string[])[] = [
  ['कम', 'से', 'कम'], ['अधिक', 'से', 'अधिक'], ['ज्यादा', 'से', 'ज्यादा'],
  ['at', 'least'], ['at', 'most'], ['up', 'to'], ['no', 'more'], ['no', 'less'], ['not', 'more'], ['not', 'less'],
  ['जब', 'तक'], ['कोई', 'नहीं'], ['कभी', 'नहीं'], ['के', 'भीतर'],
];

const DECISIVE_WORDS = new Set([
  // Negation, modality, boundaries, conditions, quantifiers, bounds (English).
  'not', 'no', 'never', 'without', 'nor', 'neither', 'cannot', "can't", "won't", "don't", "doesn't", "didn't",
  "isn't", "aren't", "wasn't", "weren't", "shouldn't", "mustn't", "haven't", "hasn't", "hadn't", "wouldn't", "couldn't",
  'may', 'must', 'shall', 'should', 'will', 'can',
  'before', 'after', 'by', 'until', 'till', 'from', 'prior', 'within', 'between', 'since',
  'if', 'unless', 'except', 'excluding', 'only', 'solely',
  'all', 'any', 'each', 'every', 'some', 'selected', 'none', 'both', 'either',
  'more', 'less', 'fewer', 'least', 'most', 'minimum', 'maximum', 'min', 'max', 'above', 'below', 'over', 'under', 'exceed', 'exceeds', 'exceeding',
  // Dates, units, currency (English).
  'january', 'february', 'march', 'april', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
  'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec',
  'percent', 'percentage', 'rs', 'inr', 'rupee', 'rupees', 'paisa', 'paise', 'usd', 'dollar', 'dollars', 'gbp', 'pound', 'pounds', 'eur', 'euro', 'euros',
  'crore', 'crores', 'lakh', 'lakhs', 'thousand', 'million', 'billion',
  'day', 'days', 'week', 'weeks', 'month', 'months', 'year', 'years', 'hour', 'hours', 'minute', 'minutes',
  'kg', 'mg', 'km', 'cm', 'mm', 'ml',
  // Negation, modality, boundaries, conditions, quantifiers, bounds (Hindi; nukta stripped during lookup).
  'नहीं', 'नहिं', 'न', 'ना', 'बिना', 'बगैर', 'रहित', 'मना',
  'सकता', 'सकती', 'सकते', 'चाहिए', 'चाहिये', 'अनिवार्य', 'अवश्य', 'होगा', 'होगी', 'होंगे', 'पड़ेगा', 'पडेगा',
  'पहले', 'पूर्व', 'बाद', 'पश्चात', 'पश्चात्', 'तक', 'से', 'भीतर', 'अंदर',
  'यदि', 'अगर', 'सिवाय', 'अलावा', 'छोड़कर', 'केवल', 'सिर्फ', 'मात्र',
  'सभी', 'सब', 'कोई', 'प्रत्येक', 'हर', 'कुछ', 'चयनित', 'चुने', 'दोनों',
  'कम', 'अधिक', 'ज्यादा', 'न्यूनतम', 'अधिकतम', 'ऊपर', 'नीचे',
  // Dates, units, currency (Hindi).
  'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'सितम्बर', 'अक्टूबर', 'अक्तूबर', 'नवंबर', 'नवम्बर', 'दिसंबर', 'दिसम्बर',
  'प्रतिशत', 'फीसदी', 'रुपए', 'रुपये', 'रुपया', 'रु', 'पैसे', 'पैसा', 'लाख', 'करोड़', 'करोड', 'हजार',
  'दिन', 'सप्ताह', 'हफ्ता', 'हफ्ते', 'माह', 'महीना', 'महीने', 'वर्ष', 'साल', 'घंटे', 'घंटा', 'मिनट',
  'किमी', 'किलो', 'मीटर', 'ग्राम', 'लीटर',
]);

const DIGIT_RE = /\d/;
const SYMBOL_RE = /[%₹$£€¥]/;
const LETTER_RE = /\p{L}/u;
const LATIN_RE = /\p{Script=Latin}/u;
const DEVANAGARI_RE = /\p{Script=Devanagari}/u;
const DASH_RE = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;
const CURRENCY_PREFIX_RE = /^((?:rs|inr|usd|gbp|eur|रु)\.?)(?=\d)/i;

const toLatinDigits = (s: string): string => s.replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966));

/** Normalizes digits, dashes, nukta variants, quotes and edge punctuation while preserving currency, percent and negative signs. */
const normToken = (raw: string): string => {
  const t = toLatinDigits(raw.normalize('NFD').replace(/\u093C/g, '').normalize('NFC'))
    .replace(DASH_RE, '-')
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .trim();
  const stripped = t.replace(/^[.,;:!?"'“”()[\]{}<>|/\\।॥]+|[.,;:!?"'“”()[\]{}<>|/\\।॥]+$/g, '');
  return stripped.replace(/^-+(?!\d)/, '').replace(/-+$/, '');
};

const hasDevanagari = (s: string): boolean => DEVANAGARI_RE.test(toLatinDigits(s));
const hasReadable = (s: string): boolean => {
  const t = toLatinDigits(s);
  return DIGIT_RE.test(t) || LATIN_RE.test(t) || DEVANAGARI_RE.test(t);
};
const hasOtherScript = (s: string): boolean => {
  for (const ch of s) if (LETTER_RE.test(ch) && !LATIN_RE.test(ch) && !DEVANAGARI_RE.test(ch)) return true;
  return false;
};

interface Token { text: string; box: PageBox | null; confidence: number | null }
interface DecisiveItem { token: string; box: PageBox | null }

const tokensOf = (line: { text: string; words: readonly RawWord[]; box: PageBox }): Token[] =>
  line.words.length > 0
    ? line.words.map((w) => ({ text: w.text, box: w.box, confidence: w.confidence }))
    : line.text.trim().split(/\s+/).filter(Boolean).map((text) => ({ text, box: line.box, confidence: null }));

const tokensOfText = (text: string, box: PageBox | null): Token[] =>
  text.trim().split(/\s+/).filter(Boolean).map((t) => ({ text: t, box, confidence: null }));

/** Splits money/percent signs and currency prefixes off numbers so "₹10,000" matches "₹ 10,000" and "10%" matches "10 %". */
function expandTokens(tokens: readonly Token[]): { raw: Token; norm: string }[] {
  const out: { raw: Token; norm: string }[] = [];
  for (const tok of tokens) {
    const base = normToken(tok.text);
    if (!base) continue;
    for (const part of base.split(/([%₹$£€¥])/)) {
      const p = normToken(part);
      if (!p) continue;
      const m = CURRENCY_PREFIX_RE.exec(p);
      if (m && m[1]) {
        const prefix = normToken(m[1]);
        const rest = normToken(p.slice(m[1].length));
        if (prefix) out.push({ raw: tok, norm: prefix });
        if (rest) out.push({ raw: tok, norm: rest });
      } else {
        out.push({ raw: tok, norm: p });
      }
    }
  }
  return out;
}

const isDecisiveSingle = (norm: string): boolean =>
  norm.length > 0 && (DIGIT_RE.test(norm) || SYMBOL_RE.test(norm) || DECISIVE_WORDS.has(norm));

/** Extracts the ordered decisive sequence; skips Devanagari words when comparing against a Latin-only reading. */
function decisiveOf(tokens: readonly Token[], includeDevanagari: boolean): { items: DecisiveItem[]; sourceTokens: Token[][] } {
  const expanded = expandTokens(tokens);
  const items: DecisiveItem[] = [];
  const sourceTokens: Token[][] = [];
  for (let i = 0; i < expanded.length;) {
    let matched: readonly string[] | null = null;
    for (const phrase of DECISIVE_PHRASES) {
      if (i + phrase.length > expanded.length) continue;
      const hit = phrase.every((p, j) => expanded[i + j]!.norm === p);
      if (hit) { matched = phrase; break; }
    }
    if (matched) {
      const joined = matched.join(' ');
      if (includeDevanagari || !hasDevanagari(joined)) {
        const group = expanded.slice(i, i + matched.length).map((e) => e.raw);
        items.push({ token: joined, box: mergeBoxes(group.map((g) => g.box), null) });
        sourceTokens.push(group);
      }
      i += matched.length;
      continue;
    }
    const { raw, norm: n } = expanded[i]!;
    if (!includeDevanagari && hasDevanagari(n)) {
      // Keep Latin digits fused with a Hindi suffix (e.g. "20वीं" -> "20") so digits are still checked.
      const rest = n.replace(/\p{Script=Devanagari}/gu, '');
      if (DIGIT_RE.test(rest) || SYMBOL_RE.test(rest)) {
        items.push({ token: rest, box: raw.box });
        sourceTokens.push([raw]);
      }
    } else if (isDecisiveSingle(n)) {
      items.push({ token: n, box: raw.box });
      sourceTokens.push([raw]);
    }
    i += 1;
  }
  return { items, sourceTokens };
}

const sameMultiset = (a: readonly string[], b: readonly string[]): boolean => {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (const t of a) counts.set(t, (counts.get(t) ?? 0) + 1);
  for (const t of b) {
    const n = counts.get(t) ?? 0;
    if (n === 0) return false;
    counts.set(t, n - 1);
  }
  return true;
};

/** Returns the box covering the first differing slice of two ordered decisive sequences, or null when equal. */
function decisiveDiff(a: readonly DecisiveItem[], b: readonly DecisiveItem[], fallback: PageBox): PageBox | null {
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre]!.token === b[pre]!.token) pre += 1;
  if (pre === a.length && pre === b.length) return null;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf]!.token === b[b.length - 1 - suf]!.token) suf += 1;
  const diffBoxes = [
    ...a.slice(pre, a.length - suf).map((x) => x.box),
    ...b.slice(pre, b.length - suf).map((x) => x.box),
  ];
  return mergeBoxes(diffBoxes, fallback);
}

/** One-to-one greedy matching by box overlap so no line is ever paired twice. */
function pairByBox<A extends { box: PageBox }, B extends { box: PageBox }>(as: readonly A[], bs: readonly B[]): Map<number, number> {
  const cands: { i: number; j: number; score: number }[] = [];
  for (let i = 0; i < as.length; i += 1) {
    for (let j = 0; j < bs.length; j += 1) {
      const a = as[i]!.box, b = bs[j]!.box;
      const yo = yOverlap(a, b), xo = xOverlap(a, b), ov = iou(a, b);
      if (ov >= 0.3 || (yo >= 0.5 && xo >= 0.3)) {
        cands.push({ i, j, score: ov + 0.5 * yo * xo });
      }
    }
  }
  cands.sort((p, q) => q.score - p.score || p.i - q.i || p.j - q.j);
  const usedA = new Set<number>(), usedB = new Set<number>(), pairs = new Map<number, number>();
  for (const c of cands) {
    if (usedA.has(c.i) || usedB.has(c.j)) continue;
    usedA.add(c.i);
    usedB.add(c.j);
    pairs.set(c.i, c.j);
  }
  return pairs;
}

const avgConfidence = (words: readonly RawWord[]): number | null => {
  const vals = words.map((w) => w.confidence).filter((c): c is number => c !== null);
  return vals.length > 0 ? vals.reduce((s, v) => s + v, 0) / vals.length : null;
};

const cleanLines = (lines: readonly RawLine[]): RawLine[] => lines.filter((l) => l.text.trim().length > 0);

const isGroupLow = (group: readonly Token[]): boolean =>
  group.some((t) => t.confidence !== null && t.confidence < MIN_CONFIDENCE);
const isGroupConfident = (group: readonly Token[]): boolean =>
  group.length > 0 && group.every((t) => t.confidence !== null && t.confidence >= MIN_CONFIDENCE);

function lowConfidenceDoubts(tokens: readonly Token[]): { kind: Doubt; at: PageBox | null }[] {
  const { sourceTokens } = decisiveOf(tokens, true);
  const seen = new Set<Token>();
  const doubts: { kind: Doubt; at: PageBox | null }[] = [];
  for (const group of sourceTokens) {
    for (const tok of group) {
      if (seen.has(tok)) continue;
      seen.add(tok);
      if (tok.confidence !== null && tok.confidence < MIN_CONFIDENCE) {
        doubts.push({ kind: 'low-confidence', at: tok.box });
      }
    }
  }
  return doubts;
}

function judgeScript(tokens: readonly Token[], text: string, box: PageBox): { unread: boolean; doubts: { kind: Doubt; at: PageBox | null }[] } {
  if (!hasOtherScript(text)) return { unread: false, doubts: [] };
  if (!hasReadable(text)) return { unread: true, doubts: [{ kind: 'unknown-script', at: box }] };
  const doubts: { kind: Doubt; at: PageBox | null }[] = [];
  for (const t of tokens) if (hasOtherScript(t.text)) doubts.push({ kind: 'unknown-script', at: t.box });
  if (doubts.length === 0) doubts.push({ kind: 'unknown-script', at: box });
  return { unread: false, doubts };
}

function pickPrimary(lat: RawLine, dev: RawLine): { from: Engine; line: RawLine } {
  // The Hindi reader sometimes gives a capital in the middle of an English word.
  if (lat.text !== dev.text && lat.text.toLowerCase() === dev.text.toLowerCase()) return { from: 'latin', line: lat };
  // Latin cannot read Devanagari, so Devanagari always wins when it contains Devanagari characters.
  if (hasDevanagari(dev.text)) return { from: 'devanagari', line: dev };
  const lc = avgConfidence(lat.words), dc = avgConfidence(dev.words);
  if (dc !== null && (lc === null || dc > lc)) return { from: 'devanagari', line: dev };
  return { from: 'latin', line: lat };
}

function buildPairedLine(lat: RawLine, dev: RawLine): Omit<ReadLine, 'id' | 'number'> {
  const primary = pickPrimary(lat, dev).line;
  const primaryTokens = tokensOf(primary);
  const readings: { from: Engine | 'hidden'; text: string }[] = [
    { from: 'latin', text: lat.text },
    { from: 'devanagari', text: dev.text },
  ];
  const doubts: { kind: Doubt; at: PageBox | null }[] = [];
  const box = unionBox(lat.box, dev.box);

  const script = judgeScript(primaryTokens, primary.text, box);
  doubts.push(...script.doubts);
  if (script.unread) {
    return { box, words: primary.words, source: 'page', state: 'unread', text: null, doubts, readings };
  }

  // Compare Devanagari decisive words only when both readings actually contain Devanagari text.
  const bothDevanagari = hasDevanagari(lat.text) && hasDevanagari(dev.text);
  const latDec = decisiveOf(tokensOf(lat), bothDevanagari);
  const devTokens = tokensOf(dev);
  const devDec = decisiveOf(devTokens, bothDevanagari);
  const diffBox = decisiveDiff(latDec.items, devDec.items, box);
  if (diffBox) {
    doubts.push({ kind: 'readings-differ', at: diffBox });
    doubts.push(...lowConfidenceDoubts(primaryTokens));
  } else {
    // A shared decisive word is low-confidence only when no agreeing reader is confident on it.
    const seen = new Set<string>();
    for (let k = 0; k < latDec.items.length; k += 1) {
      const lg = latDec.sourceTokens[k]!;
      const dg = devDec.sourceTokens[k]!;
      if ((isGroupLow(lg) || isGroupLow(dg)) && !isGroupConfident(lg) && !isGroupConfident(dg)) {
        const at = mergeBoxes([latDec.items[k]!.box, devDec.items[k]!.box], box);
        const key = at ? at.join(',') : 'none';
        if (!seen.has(key)) {
          seen.add(key);
          doubts.push({ kind: 'low-confidence', at });
        }
      }
    }
    if (!bothDevanagari) {
      const fullDev = decisiveOf(devTokens, true);
      const seenTok = new Set<Token>();
      for (let k = 0; k < fullDev.items.length; k += 1) {
        if (!hasDevanagari(fullDev.items[k]!.token)) continue;
        for (const tok of fullDev.sourceTokens[k]!) {
          if (seenTok.has(tok)) continue;
          seenTok.add(tok);
          if (tok.confidence !== null && tok.confidence < MIN_CONFIDENCE) {
            doubts.push({ kind: 'low-confidence', at: tok.box });
          }
        }
      }
    }
  }

  const state: ReadLine['state'] = doubts.length > 0 ? 'uncertain' : 'read';
  return { box, words: primary.words, source: 'page', state, text: primary.text, doubts, readings };
}

function buildSingleLine(from: Engine, line: RawLine, otherFailed: boolean): Omit<ReadLine, 'id' | 'number'> {
  const tokens = tokensOf(line);
  const readings: { from: Engine | 'hidden'; text: string }[] = [{ from, text: line.text }];
  const doubts: { kind: Doubt; at: PageBox | null }[] = [];

  const script = judgeScript(tokens, line.text, line.box);
  if (script.unread) {
    return { box: line.box, words: line.words, source: 'page', state: 'unread', text: null, doubts: script.doubts, readings };
  }

  // When Devanagari fails, lines that only Devanagari can read stay unread.
  if (from === 'latin' && hasDevanagari(line.text)) {
    return { box: line.box, words: line.words, source: 'page', state: 'unread', text: null, doubts: [{ kind: 'one-reading-only', at: line.box }], readings };
  }

  let uncertain = false;
  if (otherFailed) {
    doubts.push({ kind: 'one-reading-only', at: line.box });
  } else {
    // When both finished, a missed line with words the other reader can read is uncertain.
    const decisive = decisiveOf(tokens, from === 'latin');
    const sharedDecisive = decisive.items.length > 0;
    // The Latin reader often skips a whole Hindi line, numbers included. That is no disagreement, as long as the Hindi reader is sure of every word that decides something.
    if (sharedDecisive && from === 'devanagari' && hasDevanagari(line.text) && decisive.sourceTokens.every(isGroupConfident)) {
      doubts.push({ kind: 'one-reading-only', at: null });
    } else if (sharedDecisive) {
      doubts.push({ kind: 'one-reading-only', at: line.box });
      uncertain = true;
    } else if (!hasDevanagari(line.text)) {
      doubts.push({ kind: 'one-reading-only', at: line.box });
    }
  }

  const low = lowConfidenceDoubts(tokens);
  doubts.push(...script.doubts, ...low);
  // one-reading-only from a failed reader is not a conflict; only script/confidence/missed-decisive doubts are uncertain.
  const state: ReadLine['state'] = uncertain || script.doubts.length > 0 || low.length > 0 ? 'uncertain' : 'read';
  return { box: line.box, words: line.words, source: 'page', state, text: line.text, doubts, readings };
}

function compareHiddenSpans(lines: ReadLine[], spans: readonly { text: string; box: PageBox }[]): void {
  const byLine = new Map<number, { text: string; box: PageBox }[]>();
  for (const span of spans) {
    if (span.text.trim().length === 0) continue;
    let bestIdx = -1, bestScore = 0;
    for (let i = 0; i < lines.length; i += 1) {
      const l = lines[i]!;
      const yo = yOverlap(l.box, span.box), xo = xOverlap(l.box, span.box), ov = iou(l.box, span.box);
      if (ov >= 0.2 || (yo >= 0.4 && xo >= 0.2)) {
        const score = ov + 0.5 * yo * xo;
        if (score > bestScore) { bestScore = score; bestIdx = i; }
      }
    }
    if (bestIdx >= 0) {
      const list = byLine.get(bestIdx) ?? [];
      list.push(span);
      byLine.set(bestIdx, list);
    }
  }

  for (const [idx, matched] of byLine) {
    const line = lines[idx]!;
    if (line.text === null) continue;
    matched.sort((a, b) => a.box[0] - b.box[0]);
    const hiddenText = matched.map((s) => s.text.trim()).join(' ');
    line.readings.push({ from: 'hidden', text: hiddenText });

    const spanBox = mergeBoxes(matched.map((s) => s.box), line.box)!;
    const coversLine = xOverlap(line.box, spanBox) >= 0.7 || (spanBox[2] >= line.box[2] * 0.7);
    const lineTokens = tokensOf({ text: line.text, words: line.words, box: line.box });
    const targetTokens = coversLine || line.words.length === 0
      ? lineTokens
      : lineTokens.filter((t) => t.box !== null && yOverlap(t.box, spanBox) >= 0.4 && xOverlap(t.box, spanBox) >= 0.3);
    const comparedTokens = targetTokens.length > 0 ? targetTokens : lineTokens;

    const lineDec = decisiveOf(comparedTokens, true).items;
    const hiddenDec = decisiveOf(tokensOfText(hiddenText, spanBox), true).items;
    const diffBox = decisiveDiff(lineDec, hiddenDec, spanBox);
    if (diffBox) {
      line.doubts.push({ kind: 'hidden-text-differs', at: diffBox });
      line.state = 'uncertain';
    }
  }
}

/** ₹500 is what the Hindi reader sees. The Latin one does not know the sign, and gives 500, 7500 or F500 for the same word. */
const RUPEE_RE = /^([("']*)₹\s?([\d,.]*\d)(\D*)$/u;
const RUPEE_SURE = 0.7;
/** Where the two readings of one word differ only by the rupee sign, the Latin line takes the word of the reader that knows the sign. */
function withRupees(latin: readonly RawLine[], devanagari: readonly RawLine[]): RawLine[] {
  const signs = devanagari.flatMap((l) => l.words).filter((w) => RUPEE_RE.test(w.text) && w.confidence !== null && w.confidence >= RUPEE_SURE);
  if (signs.length === 0) return [...latin];
  return latin.map((line) => {
    let text = line.text, changed = false;
    const words = line.words.map((w) => {
      const sign = signs.find((s) => iou(s.box, w.box) > 0.4), m = sign ? RUPEE_RE.exec(sign.text) : null;
      if (!sign || !m) return w;
      const bare = w.text.replace(/^[("']+/, '').replace(/[^\d]+$/u, '');
      // The same number, or the same number with one wrong character where the sign stands.
      if (bare !== m[2] && !([...bare].length === m[2]!.length + 1 && bare.endsWith(m[2]!))) return w;
      const at = text.indexOf(w.text);
      if (at < 0) return w;
      text = text.slice(0, at) + sign.text + text.slice(at + w.text.length); changed = true;
      return { ...w, text: sign.text, confidence: sign.confidence };
    });
    return changed ? { ...line, text, words } : line;
  });
}

export function fusePage(input: RawPage): ReadPage {
  const raw: RawPage = input.latin.state === 'done' && input.devanagari.state === 'done' ? { ...input, latin: { state: 'done', lines: withRupees(input.latin.lines, input.devanagari.lines) } } : input;
  const latLines = raw.latin.state === 'done' ? cleanLines(raw.latin.lines) : [];
  const devLines = raw.devanagari.state === 'done' ? cleanLines(raw.devanagari.lines) : [];
  const latFailed = raw.latin.state !== 'done';
  const devFailed = raw.devanagari.state !== 'done';

  const built: Omit<ReadLine, 'id' | 'number'>[] = [];
  if (!latFailed && !devFailed) {
    const pairs = pairByBox(latLines, devLines);
    const matchedDev = new Set(pairs.values());
    for (let i = 0; i < latLines.length; i += 1) {
      const j = pairs.get(i);
      built.push(j !== undefined ? buildPairedLine(latLines[i]!, devLines[j]!) : buildSingleLine('latin', latLines[i]!, false));
    }
    for (let j = 0; j < devLines.length; j += 1) {
      if (!matchedDev.has(j)) built.push(buildSingleLine('devanagari', devLines[j]!, false));
    }
  } else if (!latFailed) {
    for (const l of latLines) built.push(buildSingleLine('latin', l, true));
  } else if (!devFailed) {
    for (const l of devLines) built.push(buildSingleLine('devanagari', l, true));
  }

  built.sort((a, b) => (Math.abs(a.box[1] - b.box[1]) > 0.0001 ? a.box[1] - b.box[1] : a.box[0] - b.box[0]));
  const lines: ReadLine[] = built.map((b, i) => ({
    ...b,
    id: `${raw.pageId}/${raw.reading}/${i + 1}`,
    number: i + 1,
  }));

  let hidden: ReadPage['hidden'];
  if (raw.hidden.state === 'none') {
    hidden = 'none';
  } else if (raw.hidden.state === 'not-available') {
    hidden = 'not-available';
  } else if (raw.hidden.spans !== null && (raw.hidden.spans.length > 0 || raw.hidden.text.trim().length === 0)) {
    hidden = 'compared';
    compareHiddenSpans(lines, raw.hidden.spans);
  } else {
    // Without spans, compare decisive words across the whole page as a multiset and never blame a line.
    const pageTokens = lines.flatMap((l) => (l.text !== null ? tokensOf({ text: l.text, words: l.words, box: l.box }) : []));
    const pageDec = decisiveOf(pageTokens, true).items.map((x) => x.token);
    const hiddenDec = decisiveOf(tokensOfText(raw.hidden.text, null), true).items.map((x) => x.token);
    hidden = sameMultiset(pageDec, hiddenDec) ? 'compared-page-only' : 'page-differs';
  }

  return { pageId: raw.pageId, reading: raw.reading, lines, gaps: [], hidden };
}

const wordDice = (a: string, b: string): number => {
  const ta = a.split(/\s+/).map(normToken).filter(Boolean);
  const tb = b.split(/\s+/).map(normToken).filter(Boolean);
  if (ta.length === 0 && tb.length === 0) return 1;
  if (ta.length === 0 || tb.length === 0) return 0;
  if (ta.length === tb.length && ta.every((w, i) => w === tb[i])) return 1;
  const counts = new Map<string, number>();
  for (const w of ta) counts.set(w, (counts.get(w) ?? 0) + 1);
  let common = 0;
  for (const w of tb) {
    const n = counts.get(w) ?? 0;
    if (n > 0) { common += 1; counts.set(w, n - 1); }
  }
  return (2 * common) / (ta.length + tb.length);
};

/** Which old line is which new one after a new crop or retake, by place in the original and by words. */
export function carryLines(old: ReadPage, now: ReadPage): Map<string, string> {
  const cands: { oi: number; ni: number; score: number }[] = [];
  for (let oi = 0; oi < old.lines.length; oi += 1) {
    const o = old.lines[oi]!;
    for (let ni = 0; ni < now.lines.length; ni += 1) {
      const n = now.lines[ni]!;
      const geo = Math.max(iou(o.box, n.box), 0.7 * yOverlap(o.box, n.box) * xOverlap(o.box, n.box));
      if (o.text !== null && n.text !== null) {
        const words = wordDice(o.text, n.text);
        if (geo < 0.2 || (words < 0.3 && geo < 0.5)) continue;
        cands.push({ oi, ni, score: geo * (0.5 + 0.5 * words) });
      } else {
        if (geo < 0.5) continue;
        cands.push({ oi, ni, score: geo * 0.7 });
      }
    }
  }
  cands.sort((a, b) => b.score - a.score || a.oi - b.oi || a.ni - b.ni);
  const usedOld = new Set<number>(), usedNew = new Set<number>(), map = new Map<string, string>();
  for (const c of cands) {
    if (usedOld.has(c.oi) || usedNew.has(c.ni)) continue;
    usedOld.add(c.oi);
    usedNew.add(c.ni);
    map.set(old.lines[c.oi]!.id, now.lines[c.ni]!.id);
  }
  return map;
}

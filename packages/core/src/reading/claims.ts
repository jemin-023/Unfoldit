/**
 * Extracts typed claims (percent, money, date, duration, count, range, identifier) from layout blocks.
 * Reuses Field from model.ts and Decimal/CivilDate/dec/parseDate from values.ts without changing any frozen file.
 */
import type { Field } from '../model.ts';
import { dec, parseDate, type CivilDate, type Decimal } from '../values.ts';
import { boxesOverlap, mergeBoxes, sameBox } from './box.ts';
import type { Block } from './layout.ts';
import type { Doubt, LineRef, PageBox, ReadLine, ReadPage } from './page.ts';

export type ClaimKind = 'percent' | 'money' | 'date' | 'duration' | 'count' | 'range' | 'identifier';
export type ClaimValue =
  | { type: 'number'; value: Decimal; unit: string | null }
  | { type: 'date'; value: CivilDate }
  | { type: 'range'; lower: Bound | null; upper: Bound | null; unit: string | null }
  | { type: 'text'; value: string };
export interface Bound { value: Decimal; inclusive: boolean | null }
export interface ReadClaim {
  id: string;                       // `${line id}/${start}-${end}-${kind}`: this reading
  occurrence: string;               // kept by carryClaims through a new crop, order or correction
  kind: ClaimKind;
  raw: string;
  value: Field<ClaimValue>;
  label: Field<string>;
  group: Field<string>;
  period: Field<string>;
  doubts: Doubt[];
  source: 'page' | 'user';
  lines: LineRef[];
  block: string;
  box: PageBox;
}

const GAP_MARK = '▨';
const DASH_RE = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;
const DIGIT_RE = /\d/;
/** Hindi and Gujarati digits. Both blocks are laid out alike, so the last four bits less six are the value. */
const toLatinDigits = (s: string): string => s.replace(/[\u0966-\u096F\u0AE6-\u0AEF]/g, (c) => String((c.charCodeAt(0) & 15) - 6));
const normSearch = (s: string): string => toLatinDigits(s.normalize('NFD').replace(/\u093C/g, '').normalize('NFC')).replace(DASH_RE, '-');

/** Builds a search string with the exact same UTF-16 length as `s` so regex indices map 1-to-1 to `s`. */
const sameLenNorm = (s: string): string => toLatinDigits(s).replace(DASH_RE, '-');

const MONTHS: Record<string, number> = {
  january: 1, jan: 1, 'जनवरी': 1,
  february: 2, feb: 2, 'फरवरी': 2, 'फ़रवरी': 2,
  march: 3, mar: 3, 'मार्च': 3,
  april: 4, apr: 4, 'अप्रैल': 4,
  may: 5, 'मई': 5,
  june: 6, jun: 6, 'जून': 6,
  july: 7, jul: 7, 'जुलाई': 7,
  august: 8, aug: 8, 'अगस्त': 8,
  september: 9, sept: 9, sep: 9, 'सितंबर': 9, 'सितम्बर': 9,
  october: 10, oct: 10, 'अक्टूबर': 10, 'अक्तूबर': 10,
  november: 11, nov: 11, 'नवंबर': 11, 'नवम्बर': 11,
  december: 12, dec: 12, 'दिसंबर': 12, 'दिसम्बर': 12,
};

const WEEKDAYS: Record<string, number> = {
  sunday: 0, sun: 0, 'रविवार': 0,
  monday: 1, mon: 1, 'सोमवार': 1,
  tuesday: 2, tue: 2, tues: 2, 'मंगलवार': 2,
  wednesday: 3, wed: 3, 'बुधवार': 3,
  thursday: 4, thu: 4, thur: 4, thurs: 4, 'गुरुवार': 4, 'बृहस्पतिवार': 4,
  friday: 5, fri: 5, 'शुक्रवार': 5,
  saturday: 6, sat: 6, 'शनिवार': 6,
};

const MONTH_SRC = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');
const WEEKDAY_SRC = Object.keys(WEEKDAYS).sort((a, b) => b.length - a.length).join('|');

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const URL_RE = /https?:\/\/\S+|www\.\S+/gi;
const REF_RE = /\b(?:ref|f\.?no|file\s+no|notice\s+no|circular\s+no|order\s+no|advt\.?\s*no|no)\.?\s*[:#-]?\s*[A-Za-z0-9]+(?:[/-][A-Za-z0-9]+)+/gi;
const CODE_RE = /\b[A-Z]{2,}(?:[/-][A-Za-z0-9]+){2,}\b/g;
const PHONE_RE = /(?:phone|tel|mob|mobile|call|contact)[\s:.-]*(?:\+\d{1,3}[\s-]?)?[\d()\s-]{7,18}\d\b|\+\d{1,3}[\s-]?(?:\(?\d{2,5}\)?[\s-]){1,3}\d{3,5}\b|\b(?:\+91[\s-]?)?[6-9]\d{9}\b|\b\d{3,5}[\s-]\d{3,5}[\s-]\d{4}\b/gi;
const POSTCODE_RE = /(?:pin(?:\s+code)?|post\s*code|zip(?:\s+code)?)[\s:.-]*\d{5,6}\b/gi;
const PLACE_PIN_RE = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})[\s,-]+([1-9]\d{5})\b/g;
const NOT_PLACE_RE = /\b(?:fee|fees|amount|sum|total|balance|refund|deposit|salary|rent|tax|fine|penalty|dues|payment|cost|price|budget|limit|count|population|value|number|no|rs|inr)\b/i;
const PAGE_NO_RE = /\bpage\s+\d+(?:\s*(?:of|\/)\s*\d+)?\b|पृष्ठ\s+\d+(?:\s*(?:का|\/)\s*\d+)?/gi;
const CLAUSE_RE = /\b(?:clause|section|rule|para|paragraph|article|part|annex|annexure|appendix|schedule|item|chapter|table|fig|figure)\s+\d+(?:\.\d+)*(?:\([a-z0-9]+\))?/gi;

const DMY_NAMED_RE = new RegExp(`(?<![\\d.])(\\d{1,2})(?:st|nd|rd|th)?[\\s,./-]*(?:of\\s+)?(${MONTH_SRC})[\\s,./-]+(\\d{4})(?!\\d)`, 'gi');
const MDY_NAMED_RE = new RegExp(`(${MONTH_SRC})[\\s.,]+(\\d{1,2})(?:st|nd|rd|th)?[\\s,]+(\\d{4})(?!\\d)`, 'gi');
const ISO_DATE_RE = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/g;
const NUM_DATE_RE = /(?<![\d.])(\d{1,2})([./-])(\d{1,2})\2(\d{4})(?!\d|\.\d)/g;
const MALFORMED_DATE_RE = /(?<![\d.])\d{1,4}([./-])\d{1,2}\1\d{1,4}(?!\d|\.\d)/g;
const DM_NO_YEAR_RE = new RegExp(`(?<![\\d.])(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTH_SRC})(?![\\p{L}])`, 'giu');
const MD_NO_YEAR_RE = new RegExp(`(${MONTH_SRC})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?![\\d.])`, 'giu');
const NEAR_WEEKDAY_RE = new RegExp(`(${WEEKDAY_SRC})[\\s,]+$`, 'i');

const SCALE_SRC = 'thousands?|lakhs?|crores?|millions?|billions?|हज़ार|हजार|लाख|करोड़|करोड';
const NUM_SRC = '\\d{1,3}(?:,\\d{2,3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?';
const UNIT_WORD_SRC = 'days?|weeks?|months?|years?|hours?|hrs?|minutes?|mins?|percent|per\\s+cent|km|kg|cm|mm|ml|pages?|credits?|marks?|seats?|units?|items?|points?|m|g|l|दिन|सप्ताह|हफ्ते|हफ्ता|माह|महीने|महीना|वर्ष|साल|घंटे|घंटा|मिनट|प्रतिशत|फ़ीसदी|फीसदी';

// One quantity: optional currency sign, number, optional scale word (lakh), optional unit or currency word.
const CUR_SRC = '₹|Rs\\.?|INR|रु\\.?|£|\\$|€';
const CURW_SRC = 'rupees?|रुपए|रुपये|रुपया|pounds?|dollars?|euros?';
const QTY_SRC = `(?:(${CUR_SRC})\\s*)?(${NUM_SRC})(?:\\s*(${SCALE_SRC}))?(?:\\s*(%|(?:${UNIT_WORD_SRC}|${CURW_SRC})(?![\\p{L}])))?`;
const CURW_RE = new RegExp(`^(?:${CURW_SRC})$`, 'iu');
/** 011-27666073, DELHI -110007 and Gate No.4 say where something is. They are never an amount or a count. */
const LANDLINE_RE = /(?<!\d)0\d{2,4}[\s-]{1,2}\d{6,8}(?!\d)/gu;
const PIN_RE = /(?<=\p{L}\p{M}*\s?-\s?)[1-9]\d{5}(?![\d,.]\d|\d)/gu;
const PLACE_NUMBER_RE = /(?<![\p{L}\p{M}])(?:gate|room|phase|floor|sector|ward|गेट|कमरा)\s*(?:no\.?|number|नं\.?|न\.?)?\s*\d+(?![\d,.]\d)/giu;
/** The text without telephone, postcode and gate numbers. */
export const withoutPlaces = (text: string): string => text.replace(LANDLINE_RE, ' ').replace(PIN_RE, ' ').replace(PLACE_NUMBER_RE, ' ');
const pairRe = (head: string, joiner: string): RegExp => new RegExp(`${head}${QTY_SRC}\\s*${joiner}\\s*${QTY_SRC}`, 'giu');
const boundRe = (words: string, symbols: string): RegExp => new RegExp(`(?:\\b(?:${words})|${symbols})\\s*${QTY_SRC}`, 'giu');
const BETWEEN_RE = pairRe('\\bbetween\\s+', 'and');
const FROM_TO_RE = pairRe('\\bfrom\\s+', 'to');
const NUM_TO_RE = pairRe('(?<![\\d.])', 'to');
const NUM_DASH_RE = pairRe('(?<![\\d.])', '-');
const UPPER_INC_RE = boundRe('up\\s*to|at\\s+most|no\\s+more\\s+than|not\\s+more\\s+than|not\\s+exceeding|not\\s+to\\s+exceed|maximum(?:\\s+of)?|max\\.?|within', '<=|≤');
const UPPER_EXC_RE = boundRe('less\\s+than|below|under|fewer\\s+than', '<');
const LOWER_INC_RE = boundRe('at\\s+least|no\\s+less\\s+than|not\\s+less\\s+than|minimum(?:\\s+of)?|min\\.?', '>=|≥');
const LOWER_EXC_RE = boundRe('more\\s+than|above|over|exceeding|in\\s+excess\\s+of', '>');
// A limit or hedge word right before or after a claim that no range absorbed: the value is then not given exactly.
const HEDGE_BEFORE_RE = /(?:\b(?:about|around|approximately|approx\.?|nearly|roughly|almost|circa|up\s*to|at\s+most|at\s+least|more\s+than|less\s+than|fewer\s+than|over|under|above|below|minimum|maximum|max|min|exceeding|within|not\s+(?:more|less)\s+than|no\s+(?:more|less)\s+than)|~|लगभग|करीब|क़रीब|तकरीबन|कम\s+से\s+कम|अधिकतम|न्यूनतम)[\s:.]*(?:of\s+)?$/iu;
const APPROX_BEFORE_RE = /(?:\b(?:about|around|approximately|approx\.?|nearly|roughly|almost|circa)|~|लगभग|करीब|क़रीब|तकरीबन)[\s:.]*$/iu;
const HEDGE_AFTER_RE = /^\s*(?:or\s+(?:more|less|fewer|above|below|higher|lower|greater|so)\b|(?:or|and\/or)\s+(?:[₹£$€]|rs\b|inr\b|\d)|and\s+(?:above|below|over|under|more|less|up)\b|onwards?\b|plus\b|\+|तक|से\s+(?:कम|अधिक|ज़्यादा|ज्यादा|ऊपर|नीचे))/iu;

const MONEY_PRE_RE = new RegExp(`(₹|Rs\\.?|INR|रु\\.?|£|\\$|€)\\s*(${NUM_SRC})(?:\\s*(${SCALE_SRC}))?`, 'gi');
const MONEY_POST_RE = new RegExp(`(?<![\\d.])(${NUM_SRC})(?:\\s*(${SCALE_SRC}))?\\s*(rupees?|रुपए|रुपये|रुपया|pounds?|dollars?|euros?|INR|Rs\\.?)`, 'gi');
const PERCENT_RE = new RegExp(`(?<![\\d.])(${NUM_SRC})\\s*(%|percent\\b|per\\s+cent\\b|प्रतिशत|फ़ीसदी|फीसदी)`, 'gi');
const DURATION_RE = new RegExp(`(?<![\\d.])(${NUM_SRC})\\s*(days?|weeks?|months?|years?|hours?|hrs?|minutes?|mins?|दिन|सप्ताह|हफ्ते|हफ्ता|माह|महीने|महीना|वर्ष|साल|घंटे|घंटा|मिनट)(?![\\p{L}])`, 'giu');
const COUNT_RE = new RegExp(`(?<![\\p{L}\\d.])(${NUM_SRC})(?!\\d|\\.\\d)`, 'gu');

const AMOUNT_LABEL_RE = /\b(amount|sum|fee|fees|charge|charges|price|cost|total|balance|refund|deposit|salary|rent|tax|fine|penalty|dues|payment|prepaid|payable|paid)\b|(राशि|शुल्क|कीमत|लागत|कुल|बकाया|जमा|किराया|वेतन|कर|जुर्माना|भुगतान)/i;
const LEADING_ARTICLE_RE = /^(?:the|a|an)\s+/i;
const ABBREV_TOKENS = new Set([
  'ph', 'd', 'no', 'br', 'ref', 'dr', 'mr', 'mrs', 'ms', 'prof', 'rs', 'st',
  'vs', 'e.g', 'i.e', 'etc', 'sr', 'jr', 'govt', 'dept', 'm.a', 'm.sc', 'b.a', 'b.sc', 'b.tech', 'm.tech',
]);
const SENT_START_LETTER_RE = /[\p{Lu}\p{Script=Devanagari}]/u;
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'of', 'to', 'by', 'for', 'at', 'on', 'in', 'from', 'with', 'without', 'within',
  'and', 'or', 'but', 'nor', 'so', 'yet', 'as', 'if', 'unless', 'except', 'only', 'than', 'then',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am', 'has', 'have', 'had', 'do', 'does', 'did',
  'will', 'shall', 'would', 'should', 'can', 'could', 'may', 'might', 'must', 'not', 'no', 'never',
  'it', 'its', 'this', 'that', 'these', 'those', 'there', 'here', 'such', 'all', 'any', 'each', 'every',
  'some', 'many', 'more', 'most', 'less', 'least', 'very', 'also', 'even', 'just', 'still',
  'till', 'until', 'before', 'after', 'during', 'through', 'under', 'over', 'above', 'below', 'between',
  'up', 'down', 'out', 'off', 'per', 'via', 'about', 'around', 'nearly', 'approx',
  'को', 'का', 'के', 'की', 'से', 'में', 'पर', 'तक', 'या', 'और', 'है', 'हैं', 'था', 'थे', 'थी', 'होगा',
]);
const BAD_LAST_WORD = new Set([
  ...STOP_WORDS,
  'applies', 'apply', 'applied', 'pay', 'paid', 'payable', 'call', 'contact', 'send', 'submit',
  'see', 'refer', 'read', 'check', 'use', 'used', 'give', 'given', 'take', 'taken', 'make', 'made',
  'get', 'got', 'set', 'put', 'keep', 'kept', 'hold', 'held', 'find', 'found', 'show', 'shown',
  'include', 'includes', 'included', 'including', 'exclude', 'excludes', 'excluded', 'excluding',
  'require', 'requires', 'required', 'exceed', 'exceeds', 'exceeded', 'exceeding',
  'reach', 'reaches', 'reached', 'equal', 'equals', 'fall', 'falls', 'fell', 'end', 'ends', 'ended',
  'begin', 'begins', 'began', 'start', 'starts', 'started', 'extend', 'extends', 'extended',
  'revise', 'revises', 'revised', 'change', 'changes', 'changed', 'fix', 'fixes', 'fixed',
  'due', 'late', 'new', 'old', 'vide', 'plus', 'minus', 'times', 'into', 'onto',
]);
const FINITE_VERBS = new Set([
  'is', 'are', 'was', 'were', 'am', 'has', 'have', 'had', 'do', 'does', 'did',
  'will', 'shall', 'would', 'should', 'can', 'could', 'may', 'might', 'must',
  'applies', 'apply', 'applied', 'pays', 'pay', 'paid', 'calls', 'call', 'called',
  'falls', 'fall', 'ends', 'end', 'begins', 'begin', 'starts', 'start',
  'stands', 'goes', 'comes', 'takes', 'gives', 'makes', 'keeps', 'holds',
  'requires', 'require', 'includes', 'include', 'excludes', 'exclude',
  'exceeds', 'exceed', 'says', 'said', 'states', 'stated', 'notified',
]);
const STRIP_WEEKDAY_END_RE = new RegExp(`(?:^|[^\\p{L}])(?:${WEEKDAY_SRC})[\\s,()\\[\\]-]*(?:को[\\s,]*)?$`, 'iu');

const known = <T>(value: T, evidence: LineRef[]): Field<T> => ({ state: 'known', value, evidence });

/** Exact decimal multiplication by 10^pow without floating point. */
function scale10(d: Decimal, pow: number): Decimal {
  if (pow === 0) return d;
  const neg = d.startsWith('-');
  const abs = neg ? d.slice(1) : d;
  const [whole = '0', frac = ''] = abs.split('.');
  const digits = whole + frac;
  const shift = pow - frac.length;
  const scaled = shift >= 0
    ? digits + '0'.repeat(shift)
    : `${digits.slice(0, digits.length + shift) || '0'}.${digits.slice(digits.length + shift)}`;
  return dec((neg ? '-' : '') + scaled);
}

const parseNum = (raw: string): Decimal | null => {
  const clean = toLatinDigits(raw).replace(/,/g, '');
  try { return dec(clean); } catch { return null; }
};

const scalePow = (word: string | undefined): number => {
  if (!word) return 0;
  const w = normSearch(word).toLowerCase();
  if (w.startsWith('thousand') || w === 'हजार') return 3;
  if (w.startsWith('lakh') || w === 'लाख') return 5;
  if (w.startsWith('million')) return 6;
  if (w.startsWith('crore') || w === 'करोड') return 7;
  if (w.startsWith('billion')) return 9;
  return 0;
};

const normCurrency = (raw: string): string => {
  const s = raw.toLowerCase().replace(/\./g, '');
  if (s === '₹' || s === 'rs' || s === 'inr' || s === 'रु' || s.startsWith('rupee') || s.startsWith('रुप')) return 'rupees';
  if (s === '£' || s.startsWith('pound')) return 'pounds';
  if (s === '$' || s.startsWith('dollar')) return 'dollars';
  return 'euros';
};

const normUnit = (raw: string | undefined): string | null => {
  if (!raw) return null;
  const u = normSearch(raw).toLowerCase().trim();
  if (u === '%' || u.startsWith('percent') || u.startsWith('per cent') || u === 'प्रतिशत' || u === 'फीसदी') return 'percent';
  if (u.startsWith('day') || u === 'दिन') return 'days';
  if (u.startsWith('week') || u === 'सप्ताह' || u === 'हफ्ता' || u === 'हफ्ते') return 'weeks';
  if (u.startsWith('month') || u === 'माह' || u === 'महीना' || u === 'महीने') return 'months';
  if (u.startsWith('year') || u === 'वर्ष' || u === 'साल') return 'years';
  if (u.startsWith('hour') || u === 'hr' || u === 'hrs' || u === 'घंटा' || u === 'घंटे') return 'hours';
  if (u.startsWith('min') || u === 'मिनट') return 'minutes';
  return raw.trim().toLowerCase();
};

const pad2 = (n: number): string => String(n).padStart(2, '0');
const makeCivil = (y: number, m: number, d: number): CivilDate | null =>
  m >= 1 && m <= 12 && d >= 1 && d <= 31 ? parseDate(`${y}-${pad2(m)}-${pad2(d)}`) : null;
const weekdayOf = (d: CivilDate): number => new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)))).getUTCDay();

/** Infers document-wide numeric date order when any date unambiguously has day > 12. */
function inferDateOrder(pages: readonly ReadPage[]): 'dmy' | 'mdy' | null {
  let dmy = false, mdy = false;
  for (const p of pages) {
    for (const l of p.lines) {
      if (l.text === null) continue;
      const t = sameLenNorm(l.text);
      for (const m of t.matchAll(NUM_DATE_RE)) {
        const a = Number(m[1]), b = Number(m[3]);
        if (a > 12 && b <= 12) dmy = true;
        if (b > 12 && a <= 12) mdy = true;
      }
    }
  }
  if (dmy && !mdy) return 'dmy';
  if (mdy && !dmy) return 'mdy';
  return null;
}

interface LineSpan { line: ReadLine; start: number; end: number; text: string }

function buildSpans(lines: readonly ReadLine[]): { text: string; spans: LineSpan[] } {
  const spans: LineSpan[] = [];
  let cursor = 0;
  const parts: string[] = [];
  for (const line of lines) {
    const t = line.text !== null ? line.text.trim() : GAP_MARK;
    if (parts.length > 0) cursor += 1;
    const start = cursor;
    parts.push(t);
    cursor += t.length;
    spans.push({ line, start, end: cursor, text: t });
  }
  return { text: parts.join(' '), spans };
}

function wordBoxForSpan(line: ReadLine, localStart: number, localEnd: number): PageBox {
  if (line.words.length === 0) return line.box;
  const boxes: PageBox[] = [];
  let cursor = 0;
  for (const w of line.words) {
    const idx = line.text !== null ? line.text.trim().indexOf(w.text, cursor) : -1;
    if (idx < 0) continue;
    const wEnd = idx + w.text.length;
    cursor = wEnd;
    if (wEnd > localStart && idx < localEnd) boxes.push(w.box);
  }
  return mergeBoxes(boxes, line.box) ?? line.box;
}

function spanGeometry(spans: readonly LineSpan[], start: number, end: number): { lines: LineRef[]; box: PageBox; firstIdx: number; lastIdx: number; localStart: number; localEnd: number } {
  const covered: number[] = [];
  const boxes: PageBox[] = [];
  for (let i = 0; i < spans.length; i += 1) {
    const s = spans[i]!;
    if (s.end > start && s.start < end) {
      covered.push(i);
      const ls = Math.max(0, start - s.start);
      const le = Math.min(s.text.length, end - s.start);
      boxes.push(wordBoxForSpan(s.line, ls, le));
    }
  }
  const firstIdx = covered[0] ?? 0;
  const lastIdx = covered.at(-1) ?? firstIdx;
  const first = spans[firstIdx]!;
  return {
    lines: covered.map((i) => spans[i]!.line.id),
    box: mergeBoxes(boxes, first.line.box) ?? first.line.box,
    firstIdx,
    lastIdx,
    localStart: Math.max(0, start - first.start),
    localEnd: Math.max(0, end - first.start),
  };
}

function isSentenceEnd(text: string, i: number): boolean {
  const ch = text[i];
  if (ch === '।' || ch === '॥' || ch === ';' || ch === '\n') return true;
  if (ch !== '.') return false;
  const prev = text[i - 1], next = text[i + 1];
  // Never end inside a number (e.g. 4.2, 15.12.2026).
  if (prev !== undefined && /\d/.test(prev) && next !== undefined && /\d/.test(next)) return false;
  if (i + 1 < text.length) {
    if (!next || !/\s/.test(next)) return false;
    let j = i + 1;
    while (j < text.length && /\s/.test(text[j]!)) j += 1;
    if (j < text.length && !SENT_START_LETTER_RE.test(text[j]!)) return false;
  }
  const tokMatch = /([A-Za-z.]+)$/.exec(text.slice(Math.max(0, i - 24), i));
  if (tokMatch && tokMatch[1]) {
    const raw = tokMatch[1].toLowerCase().replace(/^\.+/, '');
    if (raw.length === 1 || ABBREV_TOKENS.has(raw)) return false;
    const lastSeg = raw.split('.').at(-1) ?? '';
    if (lastSeg.length === 1 || ABBREV_TOKENS.has(lastSeg)) return false;
  }
  return true;
}

/** Index of the first item whose key is at least `at`, in a list sorted by that key. */
const lowerBound = <T>(xs: readonly T[], at: number, key: (x: T) => number): number => {
  let lo = 0, hi = xs.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (key(xs[mid]!) < at) lo = mid + 1; else hi = mid; }
  return lo;
};

/** A sentence longer than this has no known start or end (a list or table without full stops): nothing is read from it. */
const MAX_SENTENCE = 600;

function sentenceSpan(text: string, start: number, end: number): { start: number; end: number; complete: boolean } {
  let from = -1, to = -1;
  for (let i = start - 1; i >= 0 && i >= start - MAX_SENTENCE; i -= 1) if (isSentenceEnd(text, i)) { from = i + 1; break; }
  for (let i = end; i < text.length && i < end + MAX_SENTENCE; i += 1) if (isSentenceEnd(text, i)) { to = i; break; }
  const sentStart = from >= 0 ? from : start - MAX_SENTENCE <= 0 ? 0 : start - MAX_SENTENCE;
  const sentEnd = to >= 0 ? to : end + MAX_SENTENCE >= text.length ? text.length : end + MAX_SENTENCE;
  return { start: sentStart, end: sentEnd, complete: (from >= 0 || start - MAX_SENTENCE <= 0) && (to >= 0 || end + MAX_SENTENCE >= text.length) };
}

/** Splits a text into sentences as [start, end) pairs; the full stop itself is left out. */
export function splitSentences(text: string): [number, number][] {
  const out: [number, number][] = [];
  let from = 0;
  for (let i = 0; i <= text.length; i += 1) {
    if (i < text.length && !isSentenceEnd(text, i)) continue;
    let a = from, b = i;
    while (a < b && /\s/.test(text[a]!)) a += 1;
    while (b > a && /\s/.test(text[b - 1]!)) b -= 1;
    if (b > a) out.push([a, b]);
    from = i + 1;
  }
  return out;
}

/** Finds sentence boundaries without breaking on abbreviations (Ph.D., No., Br., Ref., …) or decimals. */
export function sentenceBounds(text: string, start: number, end: number): [number, number] {
  const s = sentenceSpan(text, start, end);
  return [s.start, s.end];
}

// ---- Label, group and period. A label is a name the paper itself gives; when in doubt it stays absent. ----

/** Words that name what a figure is: a name that ends in one may stand before a figure without a colon. */
const LABEL_HEADS = new Set([
  'fee', 'fees', 'amount', 'total', 'balance', 'penalty', 'price', 'cost', 'rate', 'salary', 'tax', 'dues', 'discount', 'interest',
  'date', 'deadline', 'limit', 'duration', 'quota', 'charge', 'charges', 'deposit', 'refund', 'payment', 'rent', 'fine', 'period',
  'sum', 'premium', 'allowance', 'stipend', 'bonus', 'marks', 'score', 'percentage', 'seats', 'instalment', 'installment',
  'शुल्क', 'राशि', 'तिथि', 'तारीख', 'कर', 'जुर्माना', 'दंड', 'किराया', 'वेतन', 'कुल', 'बकाया', 'जमा', 'भुगतान', 'छूट', 'ब्याज', 'दर', 'सीमा',
  'अंक', 'अवधि', 'फीस', 'भत्ता', 'छात्रवृत्ति', 'सीटें',
]);
/** Whom a figure may cover. A group is only taken when one of these ends the phrase and nothing narrows it. */
const GROUP_HEADS = new Set([
  'students', 'student', 'staff', 'supervisors', 'supervisor', 'applicants', 'members', 'households', 'employees', 'departments',
  'teachers', 'faculty', 'candidates', 'residents', 'tenants', 'patients', 'citizens', 'workers', 'customers', 'users', 'parents',
  'children', 'seniors', 'women', 'men', 'schools', 'colleges', 'programmes', 'programs', 'borrowers', 'farmers', 'graduates', 'scholars',
  'छात्र', 'छात्रों', 'छात्राओं', 'कर्मचारी', 'कर्मचारियों', 'आवेदक', 'आवेदकों', 'विभाग', 'विभागों', 'शिक्षक', 'शिक्षकों', 'सदस्य', 'सदस्यों',
  'किरायेदार', 'किरायेदारों', 'ग्राहक', 'ग्राहकों',
]);
const GROUP_ADJ = new Set(['all', 'new', 'existing', 'eligible', 'registered', 'enrolled', 'selected', 'current', 'regular', 'full-time', 'part-time', 'few', 'some', 'various', 'certain', 'सभी', 'नए', 'कुछ']);
/** Words a name may hold inside but never begin or end with. */
const NAME_INNER = new Set(['of', 'for', 'and', '&']);
/** Words that make a phrase a sentence part, not a name: stop words, verbs, orders and the words that open a clause. */
const NOT_IN_NAME = new Set([
  ...[...BAD_LAST_WORD].filter((w) => !['due', 'late', 'new', 'old', 'plus', 'minus', 'times', 'into', 'onto', 'vide', 'fixed', 'set', 'revised', 'changed'].includes(w)), ...FINITE_VERBS,
  'kindly', 'please', 'note', 'remember', 'ensure', 'need', 'needs', 'remit', 'enclose', 'attach', 'bring', 'carry', 'visit', 'click', 'fill',
  'complete', 'register', 'enrol', 'enroll', 'sign', 'email', 'mail', 'write', 'notify', 'inform', 'receive', 'received', 'sent', 'returned',
  'refunded', 'charged', 'levied', 'imposed', 'waived', 'deducted', 'added', 'reduced', 'increased', 'raised', 'because', 'since', 'although',
  'while', 'whereas', 'once', 'when', 'whenever', 'where', 'whether', 'how', 'why', 'what', 'which', 'who', 'whom', 'whose', 'following',
  'तथा', 'एवं', 'कृपया', 'नोट',
]);
for (const w of NAME_INNER) NOT_IN_NAME.delete(w);

const wordKey = (w: string): string => w.toLowerCase().replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, '');
const hasDigitOutsideBrackets = (s: string): boolean => /[\d\u0966-\u096F]/.test(s.replace(/\([^)]*\)/g, '').replace(/\[[^\]]*\]/g, ''));
const wordList = (s: string): string[] => s.trim().split(/\s+/).filter(Boolean);
const stripArticle = (s: string): string => s.replace(LEADING_ARTICLE_RE, '').trim();

/** The sentence-level test for a name: letters only, no verb or clause word, does not begin or end on a joining word. */
function plainName(name: string, maxWords: number): boolean {
  const words = wordList(name);
  if (words.length < 1 || words.length > maxWords) return false;
  const keys = words.map(wordKey);
  if (keys.some((k) => k === '' || NOT_IN_NAME.has(k))) return false;
  if (NAME_INNER.has(keys[0]!) || NAME_INNER.has(keys.at(-1)!)) return false;
  return keys.some((k) => !NAME_INNER.has(k));
}
const isGroupPhrase = (g: string): boolean => {
  const keys = wordList(g).map(wordKey);
  return keys.length >= 1 && keys.length <= 3 && GROUP_HEADS.has(keys.at(-1)!) && keys.slice(0, -1).every((k) => GROUP_ADJ.has(k));
};

/** Source 3 frames: the noun phrase of "X is/was ... to <value>", "X has been extended to <value>", "X of <value>", "X falls on <value>". */
const FRAME_A_RE = /^(.+?)\s+(?:is|was|are|will\s+be|shall\s+be)(?:\s+[a-z]+ly)?(?:\s+(?:extended|fixed|set|revised|changed))?(?:\s+further)?(?:\s+(?:to|till|until|at|on|up\s+to))?\s*$/i;
const FRAME_B_RE = /^(.+?)\s+(?:has|have)\s+been(?:\s+further)?\s+(?:extended|revised|fixed|set|changed)(?:\s+further)?(?:\s+(?:to|till|until|at|on))?\s*$/i;
const FRAME_C_RE = /^(.+?)\s+of\s*$/i;
const FRAME_D_RE = /^(.+?)\s+(?:falls|ends|begins|starts)\s+on\s*$/i;

const HINDI_LABEL_HEADS = new Set(['तिथि', 'तारीख', 'शुल्क', 'राशि']);
const HINDI_NOT_IN_NAME = new Set([
  'है', 'हैं', 'था', 'थे', 'थी', 'थीं', 'हो', 'होगा', 'होगी', 'होंगे', 'होता', 'होती', 'होते', 'हुआ', 'हुई', 'हुए',
  'कर', 'करें', 'करना', 'करने', 'करनी', 'किया', 'किये', 'किए', 'कीजिए', 'गया', 'गई', 'गए', 'गयी',
  'जा', 'जाए', 'जाएगा', 'जाएगी', 'जाएंगे', 'जाता', 'जाती', 'जाते', 'रहा', 'रही', 'रहे',
  'दे', 'दें', 'देना', 'देने', 'दिया', 'दी', 'दिए', 'ले', 'लें', 'लेना', 'लिया', 'लिये', 'लिए',
  'भरें', 'भरना', 'भेजें', 'भेजना', 'पड़ता', 'पड़ेगा', 'चाहिए', 'सकता', 'सकती', 'सकते', 'सकेगा', 'सकेगी', 'सकेंगे',
  'नहीं', 'ना', 'मत', 'यदि', 'अगर', 'सिवाय', 'अलावा', 'लेकिन', 'परंतु', 'किंतु', 'मगर', 'कृपया', 'नोट',
]);
const HINDI_LEAD_SKIP = new Set(['का', 'की', 'के', 'को', 'से', 'में', 'पर']);

function frameLabel(before: string, sentStart: number): { np: string; from: number; group: string | null } | null {
  const viaOf = !FRAME_B_RE.test(before) && !FRAME_A_RE.test(before) && !FRAME_D_RE.test(before);
  const m = FRAME_B_RE.exec(before) ?? FRAME_A_RE.exec(before) ?? FRAME_D_RE.exec(before) ?? FRAME_C_RE.exec(before);
  if (!m || !m[1]) return null;
  let np = m[1], from = sentStart;
  const that = /.*\bthat\s+(?:the\s+|a\s+|an\s+)?/i.exec(np);
  if (that) { from += that[0].length; np = np.slice(that[0].length); }
  else if (!viaOf) {
    const commaThe = /.*,\s*the\s+/i.exec(np);
    if (commaThe) { from += commaThe[0].length; np = np.slice(commaThe[0].length); }
  }
  const lead = np.length - np.trimStart().length;
  from += lead;
  np = np.trim();
  const art = LEADING_ARTICLE_RE.exec(np);
  if (art) { from += art[0].length; np = np.slice(art[0].length); }
  let group: string | null = null;
  const split = /^(.+)\s+for\s+(.+)$/i.exec(np);
  if (split && isGroupPhrase(split[2]!.trim())) { np = split[1]!.trim(); group = split[2]!.trim(); }
  const validNp = (candidate: string, maxWords: number): boolean => {
    const keys = wordList(candidate).map(wordKey);
    if (keys.length < 1 || keys.length > maxWords) return false;
    if (/[,;:"“”?!]/.test(candidate) || hasDigitOutsideBrackets(candidate)) return false;
    if (keys.some((k) => FINITE_VERBS.has(k) || k === 'not' || k === 'no' || k === 'never')) return false;
    if (NOT_IN_NAME.has(keys[0]!) || NAME_INNER.has(keys[0]!) || STOP_WORDS.has(keys.at(-1)!) || NAME_INNER.has(keys.at(-1)!)) return false;
    if (!keys.some((k) => /\p{L}/u.test(k) && !STOP_WORDS.has(k))) return false;
    if (viaOf && !LABEL_HEADS.has(keys.at(-1)!)) return false;
    return true;
  };
  if (!validNp(np, 14)) {
    if (!viaOf) return null;
    const artOf = /.*\b(?:the|a|an)\s+/i.exec(m[1]);
    if (!artOf) return null;
    const shortFrom = sentStart + artOf[0].length;
    const shortNp = m[1].slice(artOf[0].length).trim();
    const shortKeys = wordList(shortNp).map(wordKey);
    if (shortKeys.length < 1 || shortKeys.length > 6 || shortKeys.some((k) => NOT_IN_NAME.has(k)) || !validNp(shortNp, 6)) return null;
    return { np: shortNp, from: shortFrom, group: null };
  }
  return { np, from, group };
}

const MONTH_START_RE = new RegExp(`^(?:${MONTH_SRC})\\b`, 'iu');
/** A group directly after the figure ("62% of supervisors in 2024") counts only when nothing after it narrows it. */
function groupAfter(text: string, end: number, sentEnd: number): { group: string; to: number } | null {
  const m = /^\s*(?:of|for|among)\s+((?:[\p{L}-]+\s+){0,2}[\p{L}]+)/u.exec(text.slice(end, sentEnd));
  if (!m || !m[1]) return null;
  // Take the shortest leading part that is a whole group phrase, then check what follows it.
  const words = m[1].split(/\s+/);
  for (let n = 1; n <= words.length; n += 1) {
    const phrase = words.slice(0, n).join(' ');
    if (!isGroupPhrase(phrase)) continue;
    const phraseEnd = end + m[0].indexOf(m[1]) + phrase.length;
    const rest = text.slice(phraseEnd, sentEnd).trim();
    const rawRest = rest.replace(/^[A-Za-z]+\s+/, '');
    const ok = rest === '' || /^[.,;:)।]/.test(rest) ||
      (/^(?:in|by|on|from|during|till|until|before|after)\s+[\d\u0966-\u096F]/i.test(rest)) ||
      (/^(?:in|by|on|from|during|till|until|before|after)\s+/i.test(rest) && MONTH_START_RE.test(rawRest));
    return ok ? { group: phrase, to: phraseEnd } : null;
  }
  return null;
}

const PERIOD_PHRASE_RE = /\b(?:FY|AY)\s*\d{4}(?:-\d{2,4})?\b|\b(?:in|for|during|year|session)\s+(?:the\s+(?:year|session)\s+)?((?:19|20)\d{2}(?:-\d{2,4})?)(?![\d/.-])/gi;

interface Ctx { label: Field<string>; group: Field<string>; period: Field<string>; spans: Record<'label' | 'group' | 'period', [number, number] | null> }

function extractContext(
  text: string,
  start: number,
  end: number,
  ev: (a: number, b: number) => LineRef[],
  taken: readonly (readonly [number, number])[],
  lineStarts: readonly number[],
  claimSpans: readonly (readonly [number, number])[],
): Ctx {
  const sent = sentenceSpan(text, start, end);
  const out: Ctx = { label: { state: 'absent' }, group: { state: 'absent' }, period: { state: 'absent' }, spans: { label: null, group: null, period: null } };
  const setLabel = (v: string, a: number, b: number) => { out.label = known(v, ev(a, b)); out.spans.label = [a, b]; };
  const setGroup = (v: string, a: number, b: number) => { out.group = known(v, ev(a, b)); out.spans.group = [a, b]; };

  // Source 2: a short name directly before the value, from the line start, sentence start or end of the previous claim.
  let lineStart = 0;
  for (const ls of lineStarts) if (ls <= start) lineStart = ls;
  let from = Math.max(sent.start, lineStart);
  for (const [, b] of taken) if (b <= start && b > from) from = b;
  const raw = text.slice(from, start);
  const sep = /\s*[:=\-–—]\s*$/.exec(raw);
  const bare = (sep ? raw.slice(0, sep.index) : raw).replace(/^[\s,;:]+/, '').trim();
  const name = stripArticle(bare);
  if (name && /^[\p{L}\p{M}][\p{L}\p{M} .&'’-]*$/u.test(name)) {
    const lastKey = wordKey(wordList(name).at(-1) ?? '');
    // With a colon or dash it is a field label ("Last date: ..."); without one it must end in a word that names a figure.
    if (plainName(name, sep ? 5 : 2) && (sep || LABEL_HEADS.has(lastKey))) {
      const at = from + raw.indexOf(name);
      setLabel(name, at, at + name.length);
    }
  }
  if (out.label.state === 'absent' && sent.complete && !taken.some(([a, b]) => a >= sent.start && b <= start)) {
    const leadRaw = text.slice(sent.start, start);
    const leadName = leadRaw.trim();
    if (leadName && !/[\d\u0966-\u096F,;:()]/.test(leadName) && /^[\p{Script=Devanagari}\p{M}][\p{Script=Devanagari}\p{M}\s]*$/u.test(leadName)) {
      const keys = wordList(leadName).map(wordKey);
      if (keys.length >= 1 && keys.length <= 6 && HINDI_LABEL_HEADS.has(keys.at(-1)!) && !HINDI_LEAD_SKIP.has(keys[0]!) && !keys.some((k) => HINDI_NOT_IN_NAME.has(k))) {
        const at = sent.start + leadRaw.indexOf(leadName);
        setLabel(leadName, at, at + leadName.length);
      }
    }
  }

  // Source 3: a noun phrase in a fixed frame in the same, whole sentence.
  if (out.label.state === 'absent' && sent.complete) {
    const before = text.slice(sent.start, start).replace(STRIP_WEEKDAY_END_RE, ' ');
    const f = frameLabel(before, sent.start);
    if (f && !taken.some(([a, b]) => f.from < b && f.from + f.np.length > a && !(a === start))) {
      setLabel(f.np, f.from, f.from + f.np.length);
      if (f.group) setGroup(f.group, f.from, f.from + f.np.length + f.group.length + 5);
    }
  }

  // Group: directly after the figure, or "for students:" opening the sentence.
  if (out.group.state === 'absent' && sent.complete) {
    const g = groupAfter(text, end, sent.end);
    if (g) setGroup(g.group, end, g.to);
    else {
      const lead = /^\s*(?:for|to)\s+((?:[\p{L}-]+\s+){0,2}[\p{L}]+)\s*[,:]\s*/iu.exec(text.slice(sent.start, start));
      if (lead && lead[1] && isGroupPhrase(lead[1]) && !taken.some(([a, b]) => a >= sent.start && b <= start)) setGroup(lead[1], sent.start, sent.start + lead[0].length);
    }
    const hi = /(?:(?:सभी|नए)\s+)?(?:छात्रों|छात्राओं|कर्मचारियों|आवेदकों|विभागों|शिक्षकों|सदस्यों|किरायेदारों|ग्राहकों)\s+के\s+लिए/u.exec(text.slice(sent.start, start));
    if (out.group.state === 'absent' && hi) {
      const gap = text.slice(sent.start + hi.index + hi[0].length, start);
      if (wordList(gap).length <= 3 && !taken.some(([a, b]) => a >= sent.start + hi.index && b <= start)) setGroup(hi[0].replace(/\s+के\s+लिए$/u, ''), sent.start + hi.index, sent.start + hi.index + hi[0].length);
    }
  }

  // Period: a phrase such as "in 2026" or "FY 2025-26" in the sentence, outside every claim. With one phrase it is the
  // sentence's; with several, only the one right after this figure counts.
  if (sent.complete) {
    const phrases = [...text.slice(sent.start, sent.end).matchAll(PERIOD_PHRASE_RE)]
      .map((m) => ({ a: sent.start + (m.index ?? 0), b: sent.start + (m.index ?? 0) + m[0].length, v: (m[1] ?? m[0]).trim() }))
      .filter((p) => !claimSpans.some(([x, y]) => p.a < y && p.b > x && !(x === start && y === end)));
    let pick = phrases.length === 1 ? phrases[0]! : null;
    if (!pick) pick = phrases.find((p) => p.a >= end && wordList(text.slice(end, p.a)).length <= 3 && !claimSpans.some(([x]) => x >= end && x < p.a)) ?? null;
    if (pick) { out.period = known(pick.v, ev(pick.a, pick.b)); out.spans.period = [pick.a, pick.b]; }
  }
  return out;
}

interface Hit { start: number; end: number; kind: ClaimKind; value: Field<ClaimValue> }

const PER_WORDS: Record<string, string> = {
  day: 'day', days: 'day', week: 'week', weeks: 'week', month: 'month', months: 'month', year: 'year', years: 'year', annum: 'year', hour: 'hour', hours: 'hour',
  term: 'term', semester: 'semester', quarter: 'quarter', student: 'student', person: 'person', head: 'person', unit: 'unit', page: 'page', km: 'km', kg: 'kg',
  credit: 'credit', class: 'class', installment: 'installment', instalment: 'installment', member: 'member', item: 'item', copy: 'copy', visit: 'visit',
  'दिन': 'day', 'माह': 'month', 'महीना': 'month', 'महीने': 'month', 'वर्ष': 'year', 'साल': 'year', 'घंटा': 'hour', 'व्यक्ति': 'person', 'छात्र': 'student',
};
const PER_AFTER_RE = /^\s*(?:(?:per|each|every|a)\s+|\/\s*|प्रति\s+)([\p{L}]+)|^\s*(p)\.?\s*a\.?(?![\p{L}])/iu;
const PER_BEFORE_RE = /(?:per|each|every|प्रति)\s+([\p{L}]+)[\s:.-]*$/iu;
const NEGATE_BEFORE_RE = /\b(?:not|no|never|except|excluding|without|either|or|nor|other\s+than|instead\s+of|besides)[\s:.]*$/iu;
const BASE_AFTER_RE = /^\s+of\s+(?:the|its|their|your|his|her|our|total|gross|net|basic|monthly|annual|such|any|that|this|each|every)\b/iu;
/** "₹100 per day" is not "₹100": the rate stays in the unit, so a plain figure never matches it. */
function perUnit(h: Hit, text: string): void {
  if (h.value.state !== 'known') return;
  const v = h.value.value;
  if (v.type !== 'number' && v.type !== 'range') return;
  const m = PER_AFTER_RE.exec(text.slice(h.end, h.end + 30)) ?? PER_BEFORE_RE.exec(text.slice(Math.max(0, h.start - 30), h.start));
  const word = m ? (m[1] ? PER_WORDS[normSearch(m[1]).toLowerCase()] : m[2] ? 'year' : undefined) : undefined;
  if (!word) return;
  const unit = `${v.unit ?? ''} per ${word}`.trim();
  h.value = { ...h.value, value: { ...v, unit } as ClaimValue };
}

function extractFromText(rawText: string, evidence: LineRef[], docOrder: 'dmy' | 'mdy' | null): { hits: Hit[]; taken: [number, number][] } {
  const text = sameLenNorm(rawText);
  const taken: [number, number][] = [];
  const mask = new Uint8Array(text.length + 1);
  const isFree = (s: number, e: number): boolean => { for (let i = s; i < e; i += 1) if (mask[i]) return false; return true; };
  const claimSpan = (s: number, e: number): void => { taken.push([s, e]); mask.fill(1, s, e); };
  const hits: Hit[] = [];

  const blockWith = (re: RegExp) => {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      const s = m.index ?? 0, e = s + m[0].length;
      if (isFree(s, e)) claimSpan(s, e);
    }
  };
  const takeIdent = (re: RegExp) => {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      const s = m.index ?? 0, e = s + m[0].length;
      if (isFree(s, e)) {
        claimSpan(s, e);
        hits.push({ start: s, end: e, kind: 'identifier', value: known({ type: 'text', value: rawText.slice(s, e) }, evidence) });
      }
    }
  };

  // Exclude non-claim numbers first so dates, refs, phones, postcodes, pages and clauses never become counts/money.
  blockWith(EMAIL_RE);
  blockWith(LANDLINE_RE);
  blockWith(PIN_RE);
  blockWith(PLACE_NUMBER_RE);
  blockWith(URL_RE);
  takeIdent(REF_RE);
  takeIdent(CODE_RE);
  takeIdent(PHONE_RE);
  blockWith(POSTCODE_RE);
  // Indian 6-digit PIN directly after a place name is not a numeric claim, unless preceded by an amount/limit cue.
  for (const m of text.matchAll(PLACE_PIN_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (!NOT_PLACE_RE.test(m[1]!) && isFree(s, e)) claimSpan(s, e);
  }
  blockWith(PAGE_NO_RE);
  blockWith(CLAUSE_RE);

  // Dates (with priority over bare numbers).
  const pushDate = (s: number, e: number, y: number | null, mo: number, d: number) => {
    if (!isFree(s, e)) return;
    claimSpan(s, e);
    if (y === null) {
      hits.push({ start: s, end: e, kind: 'date', value: { state: 'absent' } });
      return;
    }
    const cd = makeCivil(y, mo, d);
    hits.push({
      start: s,
      end: e,
      kind: 'date',
      value: cd ? known({ type: 'date', value: cd }, evidence) : { state: 'disputed' },
    });
  };

  for (const m of text.matchAll(DMY_NAMED_RE)) {
    const s = m.index ?? 0, mo = MONTHS[normSearch(m[2]!).toLowerCase()];
    if (mo) pushDate(s, s + m[0].length, Number(m[3]), mo, Number(m[1]));
  }
  for (const m of text.matchAll(MDY_NAMED_RE)) {
    const s = m.index ?? 0, mo = MONTHS[normSearch(m[1]!).toLowerCase()];
    if (mo) pushDate(s, s + m[0].length, Number(m[3]), mo, Number(m[2]));
  }
  for (const m of text.matchAll(ISO_DATE_RE)) {
    const s = m.index ?? 0;
    pushDate(s, s + m[0].length, Number(m[1]), Number(m[2]), Number(m[3]));
  }
  for (const m of text.matchAll(NUM_DATE_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (!isFree(s, e)) continue;
    claimSpan(s, e);
    const a = Number(m[1]), b = Number(m[3]), y = Number(m[4]);
    let cd: CivilDate | null = null;
    if (a === b) cd = makeCivil(y, b, a);
    else if (a > 12 && b <= 12) cd = makeCivil(y, b, a);
    else if (b > 12 && a <= 12) cd = makeCivil(y, a, b);
    else if (a <= 12 && b <= 12) {
      const dmy = makeCivil(y, b, a), mdy = makeCivil(y, a, b);
      const wdMatch = NEAR_WEEKDAY_RE.exec(text.slice(Math.max(0, s - 25), s));
      const wd = wdMatch && wdMatch[1] ? WEEKDAYS[normSearch(wdMatch[1]).toLowerCase()] : undefined;
      if (wd !== undefined && dmy && mdy) {
        const dOk = weekdayOf(dmy) === wd, mOk = weekdayOf(mdy) === wd;
        if (dOk && !mOk) cd = dmy;
        else if (mOk && !dOk) cd = mdy;
      } else if (docOrder === 'dmy') cd = dmy;
      else if (docOrder === 'mdy') cd = mdy;
    }
    hits.push({
      start: s,
      end: e,
      kind: 'date',
      value: cd ? known({ type: 'date', value: cd }, evidence) : { state: 'disputed' },
    });
  }
  for (const m of text.matchAll(DM_NO_YEAR_RE)) {
    const s = m.index ?? 0, mo = MONTHS[normSearch(m[2]!).toLowerCase()];
    if (mo) pushDate(s, s + m[0].length, null, mo, Number(m[1]));
  }
  for (const m of text.matchAll(MD_NO_YEAR_RE)) {
    const s = m.index ?? 0, mo = MONTHS[normSearch(m[1]!).toLowerCase()];
    if (mo) pushDate(s, s + m[0].length, null, mo, Number(m[2]));
  }
  // Never let parts of a malformed date string fall through to become counts.
  for (const m of text.matchAll(MALFORMED_DATE_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (isFree(s, e)) {
      claimSpan(s, e);
      hits.push({ start: s, end: e, kind: 'date', value: { state: 'disputed' } });
    }
  }

  // Ranges before single numbers. Every range is read from two quantities, each with its own sign, scale and unit.
  const readQty = (m: RegExpMatchArray, o: number): { value: Decimal; unit: string | null } | null => {
    const num = parseNum(m[o + 1]!);
    if (!num) return null;
    const unitRaw = m[o + 3];
    const unit = m[o] ? normCurrency(m[o]!) : unitRaw && CURW_RE.test(unitRaw) ? normCurrency(unitRaw) : normUnit(unitRaw);
    return { value: scale10(num, scalePow(m[o + 2])), unit };
  };
  const takeRange2 = (re: RegExp, inclusive: boolean | null) => {
    for (const m of text.matchAll(re)) {
      const s = m.index ?? 0, e = s + m[0].length;
      if (!isFree(s, e)) continue;
      const lo = readQty(m, 1), hi = readQty(m, 5);
      if (!lo || !hi) continue;
      const a = Number(lo.value), b = Number(hi.value);
      // "2025-26" is a year span and "10-5" is not a range: they are not values, and are not read as two numbers either.
      if (a >= 1900 && a <= 2100 && Number.isInteger(a) && Number.isInteger(b) && (b < 100 || b >= 1900)) { claimSpan(s, e); continue; }
      if (a > b || (lo.unit !== null && hi.unit !== null && lo.unit !== hi.unit)) { claimSpan(s, e); continue; }
      claimSpan(s, e);
      hits.push({
        start: s,
        end: e,
        kind: 'range',
        value: known({ type: 'range', lower: { value: lo.value, inclusive }, upper: { value: hi.value, inclusive }, unit: hi.unit ?? lo.unit }, evidence),
      });
    }
  };
  const takeBound = (re: RegExp, side: 'lower' | 'upper', inclusive: boolean) => {
    for (const m of text.matchAll(re)) {
      const s = m.index ?? 0, e = s + m[0].length;
      if (!isFree(s, e)) continue;
      const q = readQty(m, 1);
      if (!q) continue;
      claimSpan(s, e);
      const bound: Bound = { value: q.value, inclusive };
      hits.push({
        start: s,
        end: e,
        kind: 'range',
        value: known({ type: 'range', lower: side === 'lower' ? bound : null, upper: side === 'upper' ? bound : null, unit: q.unit }, evidence),
      });
    }
  };
  takeRange2(BETWEEN_RE, null);
  takeRange2(FROM_TO_RE, true);
  takeRange2(NUM_TO_RE, null);
  takeRange2(NUM_DASH_RE, null);
  takeBound(UPPER_INC_RE, 'upper', true);
  takeBound(UPPER_EXC_RE, 'upper', false);
  takeBound(LOWER_INC_RE, 'lower', true);
  takeBound(LOWER_EXC_RE, 'lower', false);

  // Money.
  for (const m of text.matchAll(MONEY_PRE_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (!isFree(s, e)) continue;
    const base = parseNum(m[2]!);
    if (!base) continue;
    claimSpan(s, e);
    hits.push({ start: s, end: e, kind: 'money', value: known({ type: 'number', value: scale10(base, scalePow(m[3])), unit: normCurrency(m[1]!) }, evidence) });
  }
  for (const m of text.matchAll(MONEY_POST_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (!isFree(s, e)) continue;
    const base = parseNum(m[1]!);
    if (!base) continue;
    claimSpan(s, e);
    hits.push({ start: s, end: e, kind: 'money', value: known({ type: 'number', value: scale10(base, scalePow(m[2])), unit: normCurrency(m[3]!) }, evidence) });
  }

  // Percent, duration and bare counts.
  for (const m of text.matchAll(PERCENT_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (!isFree(s, e)) continue;
    const val = parseNum(m[1]!);
    if (!val) continue;
    claimSpan(s, e);
    hits.push({ start: s, end: e, kind: 'percent', value: known({ type: 'number', value: val, unit: 'percent' }, evidence) });
  }
  for (const m of text.matchAll(DURATION_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (!isFree(s, e)) continue;
    const val = parseNum(m[1]!);
    if (!val) continue;
    claimSpan(s, e);
    hits.push({ start: s, end: e, kind: 'duration', value: known({ type: 'number', value: val, unit: normUnit(m[2]) }, evidence) });
  }
  for (const m of text.matchAll(COUNT_RE)) {
    const s = m.index ?? 0, e = s + m[0].length;
    if (!isFree(s, e)) continue;
    // "5th", "10am", "4A": letters stuck to a number make it something else. A year after "in", "for", "from" ... is a period, not a count.
    const yearLike = /^(?:19|20)\d{2}$/.test(m[1]!) && /\b(?:in|for|during|of|year|session|fy|ay|since|from|till|until|by|before|after|batch|academic)\s*$/i.test(text.slice(Math.max(0, s - 20), s));
    if (/^\p{L}/u.test(text.slice(e, e + 1)) || yearLike) { claimSpan(s, e); continue; }
    const val = parseNum(m[1]!);
    if (!val) continue;
    claimSpan(s, e);
    hits.push({ start: s, end: e, kind: 'count', value: known({ type: 'number', value: val, unit: null }, evidence) });
  }

  // A limit, hedge, negation or alternative next to a figure that no range absorbed ("about 10%", "not ₹500", "₹500 or ₹600",
  // "2% of the unpaid amount") means it is not a plain figure. A "per month" next to it is kept in its unit.
  for (const h of hits) {
    if (h.kind === 'range') { perUnit(h, text); continue; }
    if (h.kind === 'identifier' || h.value.state !== 'known') continue;
    const before = text.slice(Math.max(0, h.start - 40), h.start), after = text.slice(h.end, h.end + 40);
    const hedged = h.kind === 'date'
      ? APPROX_BEFORE_RE.test(before) || NEGATE_BEFORE_RE.test(before)
      : HEDGE_BEFORE_RE.test(before) || NEGATE_BEFORE_RE.test(before) || HEDGE_AFTER_RE.test(after) || (h.kind === 'percent' && BASE_AFTER_RE.test(after));
    if (hedged) h.value = { state: 'unavailable' };
    else perUnit(h, text);
  }
  hits.sort((a, b) => a.start - b.start);
  return { hits, taken };
}

/** Applies cut-off, uncertainty and neighbour-line rules uniformly across every claim. */
function applyDoubtRules(
  claim: ReadClaim,
  coveredLines: readonly ReadLine[],
  prevLine: ReadLine | undefined,
  nextLine: ReadLine | undefined,
): ReadClaim {
  const doubtKinds = new Set<Doubt>(claim.doubts);
  let cutOnLine = false, cutOnClaim = false, disputeOnClaim = false;

  for (const l of coveredLines) {
    if (l.state === 'unread') {
      if (l.doubts.some((d) => d.kind === 'cut-off')) { cutOnLine = true; cutOnClaim = true; doubtKinds.add('cut-off'); }
      else { disputeOnClaim = true; }
    }
    for (const d of l.doubts) {
      if (d.kind === 'cut-off') {
        cutOnLine = true;
        // A line-wide cut-off doubt on a readable line with word boxes means another part of the line was cut.
        const wholeLineBox = l.state !== 'unread' && l.words.length > 0 && sameBox(d.at, l.box);
        const covers = !wholeLineBox && (d.at === null || boxesOverlap(d.at, claim.box));
        if (covers) cutOnClaim = true;
        doubtKinds.add('cut-off');
      } else if (l.state === 'uncertain') {
        const covers = d.at === null || boxesOverlap(d.at, claim.box);
        doubtKinds.add(d.kind);
        if (covers) disputeOnClaim = true;
      }
    }
    if (l.state === 'uncertain' && l.doubts.length === 0) disputeOnClaim = true;
  }

  const badNeighbor = (l: ReadLine | undefined): boolean =>
    l !== undefined && (l.state !== 'read' || l.doubts.some((d) => d.kind === 'cut-off'));
  const neighborBad = badNeighbor(prevLine) || badNeighbor(nextLine);

  let value = claim.value;
  let label = claim.label;
  let group = claim.group;
  let period = claim.period;

  if (cutOnClaim) {
    value = { state: 'unread' };
    label = { state: 'unread' };
    group = { state: 'unread' };
    period = { state: 'unread' };
  } else {
    if (disputeOnClaim) value = { state: 'disputed' };
    if (cutOnLine) {
      label = { state: 'unread' };
      group = { state: 'unread' };
      period = { state: 'unread' };
    } else if (neighborBad) {
      label = { state: 'unread' };
      group = { state: 'unread' };
    }
  }

  return { ...claim, value, label, group, period, doubts: [...doubtKinds] };
}

export function readClaims(blocks: readonly Block[], pages: readonly ReadPage[]): ReadClaim[] {
  const lineById = new Map<LineRef, ReadLine>();
  for (const p of pages) {
    for (const l of p.lines) lineById.set(l.id, l);
  }
  const docOrder = inferDateOrder(pages);
  const claims: ReadClaim[] = [];

  for (const block of blocks) {
    if (block.kind === 'page-furniture') continue;
    const blockLines = block.lines.map((id) => lineById.get(id)).filter((l): l is ReadLine => l !== undefined);
    if (blockLines.length === 0) continue;

    // Emit unread claims for digit-bearing words cut off by an edge (their line text is null).
    const handledUnreadLines = new Set<LineRef>();
    for (const l of blockLines) {
      if (l.state === 'unread' && l.text === null) {
        const cutDigitWords = l.words.filter((w) => DIGIT_RE.test(toLatinDigits(w.text)) && l.doubts.some((d) => d.kind === 'cut-off' && (d.at === null || boxesOverlap(d.at, w.box))));
        if (cutDigitWords.length > 0) {
          handledUnreadLines.add(l.id);
          for (let wi = 0; wi < cutDigitWords.length; wi += 1) {
            const w = cutDigitWords[wi]!;
            const kind: ClaimKind = w.text.includes('%') ? 'percent' : /[₹£$€]/.test(w.text) ? 'money' : 'count';
            const id = `${l.id}/${wi}-${wi + 1}-${kind}`;
            claims.push({
              id,
              occurrence: id,
              kind,
              raw: w.text,
              value: { state: 'unread' },
              label: { state: 'unread' },
              group: { state: 'unread' },
              period: { state: 'unread' },
              doubts: ['cut-off'],
              source: 'page',
              lines: [l.id],
              block: block.id,
              box: w.box,
            });
          }
        }
      }
    }

    if (block.kind === 'table' && block.table) {
      if (block.table.state === 'misaligned') continue;
      const startRow = block.table.header ? 1 : 0;
      for (const cell of block.table.cells) {
        if (cell.row < startRow || !cell.text) continue;
        const cellLines = cell.lines.map((i) => blockLines[i]).filter((l): l is ReadLine => l !== undefined);
        if (cellLines.length === 0) continue;
        const cellLineIds = cellLines.map((l) => l.id);
        const rowNameCell = block.table.cells.find((c) => c.row === cell.row && c.column === 0 && c.column !== cell.column);
        // A table gives the label of a figure from its header and row name, and only where that is unambiguous:
        // without a header, a column beyond the second could be anything.
        const cleanName = (t: string | null | undefined): string | null => {
          const base = (t ?? '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
          return /^[\p{L}\p{M}][\p{L}\p{M} .&'’/-]*$/u.test(base) && plainName(base, 8) ? (t ?? '').trim() : null;
        };
        const colHeader = cell.column === 0 ? null : cleanName(block.table.header?.[cell.column]);
        const rowName = cell.column === 0 ? null : cleanName(rowNameCell?.text);
        const headerRef = block.table.cells.filter((c) => c.row === 0 && c.column === cell.column).flatMap((c) => c.lines.map((i) => blockLines[i]?.id).filter((id): id is LineRef => id !== undefined));
        const rowRef = rowNameCell ? rowNameCell.lines.map((i) => blockLines[i]?.id).filter((id): id is LineRef => id !== undefined) : [];
        const rowIsGroup = rowName !== null && isGroupPhrase(rowName);
        let tLabel: Field<string> = { state: 'absent' }, tGroup: Field<string> = { state: 'absent' };
        if (colHeader && rowName) {
          if (rowIsGroup) { tLabel = known(colHeader, headerRef); tGroup = known(rowName, rowRef); }
          else tLabel = known(`${rowName} – ${colHeader}`, [...rowRef, ...headerRef]);
        } else if (colHeader) tLabel = known(colHeader, headerRef);
        else if (rowName && block.table.columns === 2 && !block.table.header) tLabel = known(rowName, rowRef);

        if (cell.text.includes(GAP_MARK) && ((colHeader && AMOUNT_LABEL_RE.test(colHeader)) || (rowNameCell?.text && AMOUNT_LABEL_RE.test(rowNameCell.text)))) {
          const id = `${cellLineIds[0]!}/0-${cell.text.length}-money`;
          claims.push({
            id,
            occurrence: id,
            kind: 'money',
            raw: cell.text,
            value: { state: 'unread' },
            label: tLabel,
            group: { state: 'unread' },
            period: { state: 'absent' },
            doubts: [],
            source: 'page',
            lines: cellLineIds,
            block: block.id,
            box: mergeBoxes(cellLines.map((l) => l.box), cellLines[0]!.box)!,
          });
          continue;
        }

        const { hits } = extractFromText(cell.text, cellLineIds, docOrder);
        for (const h of hits) {
          const first = cellLines[0]!;
          const id = `${first.id}/${h.start}-${h.end}-${h.kind}`;
          const label = tLabel, group = tGroup;
          const rawClaim: ReadClaim = {
            id,
            occurrence: id,
            kind: h.kind,
            raw: cell.text.slice(h.start, h.end),
            value: h.value,
            label,
            group,
            period: { state: 'absent' },
            doubts: [],
            source: 'page',
            lines: cellLineIds,
            block: block.id,
            box: mergeBoxes(cellLines.map((l) => l.box), first.box)!,
          };
          claims.push(applyDoubtRules(rawClaim, cellLines, undefined, undefined));
        }
      }
      continue;
    }

    const { text, spans } = buildSpans(blockLines);
    const { hits, taken } = extractFromText(text, blockLines.map((l) => l.id), docOrder);
    const spanStarts = spans.map((x) => x.start);
    const takenSorted = [...taken].sort((a, b) => a[0] - b[0]);
    const claimSpansAll = hits.map((x) => [x.start, x.end] as const);
    const spansIn = (a: number, b: number): LineSpan[] => {
      const out: LineSpan[] = [];
      for (let i = Math.max(0, lowerBound(spans, a, (x) => x.end) ); i < spans.length && spans[i]!.start < b; i += 1) if (spans[i]!.end > a) out.push(spans[i]!);
      return out;
    };
    const linesFor = (a: number, b: number): LineRef[] => spansIn(a, b).map((x) => x.line.id);
    for (const h of hits) {
      const geo = spanGeometry(spans, h.start, h.end);
      const covered = spans.slice(geo.firstIdx, geo.lastIdx + 1).map((s) => s.line);
      if (covered.every((l) => handledUnreadLines.has(l.id))) continue;
      const first = covered[0]!;
      const win = (a: readonly (readonly [number, number])[], key: number) => a.slice(Math.max(0, lowerBound(a, key - 2 * MAX_SENTENCE, (x) => x[0])), lowerBound(a, key + 2 * MAX_SENTENCE, (x) => x[0]));
      const ctx = extractContext(text, h.start, h.end, linesFor, win(takenSorted, h.start), [spanStarts[Math.max(0, lowerBound(spanStarts, h.start + 1, (x) => x) - 1)] ?? 0], win(claimSpansAll, h.start));
      const id = `${first.id}/${geo.localStart}-${geo.localEnd}-${h.kind}`;
      // A name, group or period that comes from a line that is unread, uncertain or cut off is not known.
      const doubtful = (r: [number, number] | null): boolean =>
        r !== null && spansIn(r[0], r[1]).some((x) => x.line.state !== 'read' || x.line.doubts.some((d) => d.kind === 'cut-off'));
      const rawClaim: ReadClaim = {
        id,
        occurrence: id,
        kind: h.kind,
        raw: text.slice(h.start, h.end),
        value: h.value,
        label: doubtful(ctx.spans.label) ? { state: 'unread' } : ctx.label,
        group: doubtful(ctx.spans.group) ? { state: 'unread' } : ctx.group,
        period: doubtful(ctx.spans.period) ? { state: 'unread' } : ctx.period,
        doubts: [],
        source: 'page',
        lines: geo.lines,
        block: block.id,
        box: geo.box,
      };
      const prevLine = geo.firstIdx > 0 ? spans[geo.firstIdx - 1]?.line : undefined;
      const nextLine = geo.lastIdx + 1 < spans.length ? spans[geo.lastIdx + 1]?.line : undefined;
      claims.push(applyDoubtRules(rawClaim, covered, prevLine, nextLine));
    }

    // EU01: a line whose label names an amount with an unread/gap mark next to it emits an unread money claim.
    for (let si = 0; si < spans.length; si += 1) {
      const s = spans[si]!;
      const inlineGap = s.text.includes(GAP_MARK) && AMOUNT_LABEL_RE.test(s.text);
      const nextGap = !s.text.includes(GAP_MARK) && AMOUNT_LABEL_RE.test(s.text) && spans[si + 1]?.text === GAP_MARK;
      if (!inlineGap && !nextGap) continue;
      const alreadyMoney = claims.some((c) => c.kind === 'money' && c.lines.includes(s.line.id));
      if (alreadyMoney) continue;
      const labelText = s.text.replace(new RegExp(GAP_MARK, 'g'), '').replace(/[:\s-]+$/, '').trim();
      const id = `${s.line.id}/0-${s.text.length}-money`;
      const gapSpan = nextGap ? spans[si + 1]! : null;
      claims.push({
        id,
        occurrence: id,
        kind: 'money',
        raw: gapSpan ? `${s.text} ${GAP_MARK}` : s.text,
        value: { state: 'unread' },
        label: labelText ? known(labelText, [s.line.id]) : { state: 'absent' },
        group: { state: 'unread' },
        period: { state: 'absent' },
        doubts: [],
        source: 'page',
        lines: gapSpan ? [s.line.id, gapSpan.line.id] : [s.line.id],
        block: block.id,
        box: gapSpan ? (mergeBoxes([s.line.box, gapSpan.line.box], s.line.box) ?? s.line.box) : s.line.box,
      });
    }
  }

  return claims;
}

const valueKey = (c: ReadClaim): string => (c.value.state === 'known' ? JSON.stringify(c.value.value) : c.value.state);

/** Keeps occurrence IDs across readings by mapped line, kind, value and order inside the line. */
export function carryClaims(old: readonly ReadClaim[], now: readonly ReadClaim[], lines: Map<string, string>): ReadClaim[] {
  const buckets = new Map<string, ReadClaim[]>();
  for (const c of old) {
    const firstOld = c.lines[0];
    if (!firstOld) continue;
    const mapped = lines.get(firstOld);
    if (!mapped) continue;
    const key = `${mapped}|${c.kind}|${valueKey(c)}`;
    const list = buckets.get(key) ?? [];
    list.push(c);
    buckets.set(key, list);
  }
  const used = new Map<string, number>();
  return now.map((c) => {
    const firstNew = c.lines[0];
    if (!firstNew) return { ...c, occurrence: c.id };
    const key = `${firstNew}|${c.kind}|${valueKey(c)}`;
    const idx = used.get(key) ?? 0;
    used.set(key, idx + 1);
    const prev = buckets.get(key)?.[idx];
    return { ...c, occurrence: prev ? prev.occurrence : c.id };
  });
}

export function linkable(c: ReadClaim): boolean {
  if (c.source !== 'page' || c.doubts.length > 0) return false;
  if (c.value.state !== 'known' || c.label.state !== 'known' || c.group.state !== 'known' || c.period.state !== 'known') return false;
  if (c.kind === 'percent' || c.kind === 'money' || c.kind === 'duration' || c.kind === 'range') {
    if ((c.value.value.type === 'number' || c.value.value.type === 'range') && c.value.value.unit === null) return false;
  }
  return true;
}

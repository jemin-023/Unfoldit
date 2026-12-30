/** Exact value recognition shared by the existing reader and the model evidence checker. */
import type { Field } from '../model.ts';
import { dec, parseDate, type CivilDate, type Decimal } from '../values.ts';
import type { LineRef, ReadPage } from './page.ts';
import type { FieldKind } from '../agent/types.ts';

export type ClaimKind = 'percent' | 'money' | 'date' | 'duration' | 'count' | 'range' | 'identifier';
export type ClaimValue =
  | { type: 'number'; value: Decimal; unit: string | null }
  | { type: 'date'; value: CivilDate }
  | { type: 'range'; lower: Bound | null; upper: Bound | null; unit: string | null }
  | { type: 'text'; value: string };
export interface Bound { value: Decimal; inclusive: boolean | null }

const DASH_RE = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;

/** Hindi and Gujarati digits. Both blocks are laid out alike, so the last four bits less six are the value. */
export const toLatinDigits = (s: string): string => s.replace(/[\u0966-\u096F\u0AE6-\u0AEF]/g, (c) => String((c.charCodeAt(0) & 15) - 6));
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

export const MONTH_SRC = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');
export const WEEKDAY_SRC = Object.keys(WEEKDAYS).sort((a, b) => b.length - a.length).join('|');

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

export const known = <T>(value: T, evidence: LineRef[]): Field<T> => ({ state: 'known', value, evidence });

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
export function inferDateOrder(pages: readonly ReadPage[]): 'dmy' | 'mdy' | null {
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

export function extractFromText(rawText: string, evidence: LineRef[], docOrder: 'dmy' | 'mdy' | null): { hits: Hit[]; taken: [number, number][] } {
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

type DateOrder = 'dmy' | 'mdy' | null;
interface ValueContext { order: DateOrder; before: string; after: string; today: CivilDate }
export type ParsedValue =
  | { state: 'known'; value: ClaimValue; doubts: string[] }
  | { state: 'two-readings'; values: [CivilDate, CivilDate] }
  | { state: 'text' };

const SHORT_DATE = new RegExp(`^\\d{1,2}[./-](?:\\d{1,2}|(?:${MONTH_SRC}))[./-](\\d{2})$`, 'iu');

function expandYear(raw: string, today: CivilDate): string | null {
  const match = SHORT_DATE.exec(sameLenNorm(raw));
  if (!match) return raw;
  const current = Number(today.slice(0, 4));
  const century = Math.floor(current / 100) * 100;
  const shortYear = Number(match[1]);
  const fullYear = [century - 100, century, century + 100]
    .map((start) => start + shortYear).find((year) => Math.abs(year - current) <= 5);
  return fullYear === undefined ? null : raw.slice(0, -2) + String(fullYear);
}

function possibleDates(raw: string): [CivilDate, CivilDate] | null {
  const match = /^(\d{1,2})([./-])(\d{1,2})\2(\d{4})$/.exec(sameLenNorm(raw));
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[3]), Number(match[4])];
  const dayFirst = makeCivil(year, month, day), monthFirst = makeCivil(year, day, month);
  return dayFirst && monthFirst && dayFirst !== monthFirst ? [dayFirst, monthFirst] : null;
}

function matchesKind(kind: FieldKind, hit: Hit): boolean {
  if (kind === 'number' && hit.kind === 'count') return true;
  if (kind === hit.kind) return true;
  if (hit.kind !== 'range' || hit.value.state !== 'known' || hit.value.value.type !== 'range') return false;
  const unit = hit.value.value.unit?.split(' per ')[0] ?? null;
  if (kind === 'money') return unit !== null && ['rupees', 'pounds', 'dollars', 'euros'].includes(unit);
  if (kind === 'duration') return unit !== null && ['days', 'weeks', 'months', 'years', 'hours', 'minutes'].includes(unit);
  return kind === 'percent' ? unit === 'percent' : kind === 'number' && unit === null;
}

/** Parses a model's exact quote in its source context using the on-device value reader. */
export function parseValue(kind: FieldKind, raw: string, context: ValueContext): ParsedValue {
  if (kind === 'text' || kind === 'name' || kind === 'identifier') {
    return { state: 'known', value: { type: 'text', value: raw }, doubts: [] };
  }
  const before = context.before.slice(-80);
  const after = context.after.slice(0, 80);
  if (kind !== 'date' && /-\s*$/.test(sameLenNorm(before)) && /^[\d₹£$€]/.test(sameLenNorm(raw))) return { state: 'text' };
  const quoted = kind === 'date' ? expandYear(raw, context.today) : raw;
  if (quoted === null || quoted === '') return { state: 'text' };
  const assumed = quoted !== raw;
  const order = context.order ?? (assumed ? 'dmy' : null);
  let hits: Hit[];
  try {
    hits = extractFromText(before + quoted + after, [], order).hits;
  } catch (error) {
    if (error instanceof RangeError) return { state: 'text' };
    throw error;
  }
  const hit = hits.find((item) => matchesKind(kind, item) && item.start <= before.length
    && item.end >= before.length + quoted.length);
  if (hit?.value.state === 'known') {
    return { state: 'known', value: hit.value.value, doubts: assumed ? ['assumed-year'] : [] };
  }
  if (kind === 'date' && hit?.value.state === 'disputed'
      && !NEGATE_BEFORE_RE.test(before) && !APPROX_BEFORE_RE.test(before)) {
    const values = possibleDates(quoted);
    if (values) return { state: 'two-readings', values };
  }
  return { state: 'text' };
}

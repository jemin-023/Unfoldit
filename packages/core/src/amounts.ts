/** Amounts, dates and lengths of time in ordinary papers, for comparing two of them. Exact decimals only. */
import { plain } from './draft.ts';
import { cmp, dec, parseDate, type CivilDate, type Decimal } from './values.ts';

export type Per = 'hour' | 'day' | 'week' | 'month' | 'year';
/** `currency` is null for a number with no sign of money, and "%" for a share. */
export interface Amount { start: number; end: number; value: Decimal; currency: string | null; per: Per | null }
export interface Span { start: number; end: number; days: number | null; months: number | null; words: string }
export interface Day { start: number; end: number; date: CivilDate | null; month: string }

const SIGNS: Record<string, string> = { '₹': 'INR', 'rs': 'INR', 'inr': 'INR', 'rupee': 'INR', 'रुपये': 'INR', '£': 'GBP', 'gbp': 'GBP', 'pound': 'GBP', '€': 'EUR', 'eur': 'EUR', 'euro': 'EUR', '$': 'USD', 'usd': 'USD', 'us$': 'USD', 'dollar': 'USD', '¥': 'JPY', 'jpy': 'JPY', 'yen': 'JPY', 'aud': 'AUD', 'a$': 'AUD', 'cad': 'CAD', 'c$': 'CAD', '%': '%', 'percent': '%', 'per cent': '%', 'प्रतिशत': '%' };
const NUMBER = '\\d{1,3}(?:,\\d{2,3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?';
const MONEY = new RegExp(`(?<![\\p{L}\\d.,])([-(])?(?:(₹|£|€|¥|us\\$|a\\$|c\\$|\\$|rs\\.?|inr|gbp|eur|usd|jpy|aud|cad)\\s?)?(-)?(${NUMBER})(?!\\d|[.,]\\d)(?:\\s?(%|per ?cent\\b|percent\\b|प्रतिशत|₹|£|€|\\$|inr\\b|gbp\\b|eur\\b|usd\\b|jpy\\b|aud\\b|cad\\b|rupees?\\b|pounds?\\b|euros?\\b|dollars?\\b|yen\\b|रुपये))?`, 'gu');
const PER: [RegExp, Per][] = [[/^(?:hour|hr|hourly)$/, 'hour'], [/^(?:day|daily)$/, 'day'], [/^(?:week|weekly)$/, 'week'], [/^(?:month|monthly|mth)$/, 'month'], [/^(?:year|yearly|annual|annually|annum)$/, 'year']];
const perOf = (w: string | undefined): Per | null => PER.find(([re]) => re.test(w ?? ''))?.[1] ?? null;

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], MONTH = '(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\\.?';
const monthOf = (m: string) => String(MONTHS.findIndex((x) => x.startsWith(m.slice(0, 3))) + 1).padStart(2, '0');
export function daysIn(text: string): Day[] {
  const p = plain(text), out: Day[] = [], put = (start: number, length: number, y: string, m: string, d: string | null) => { if (!out.some((x) => x.start < start + length && x.end > start)) out.push({ start, end: start + length, date: d === null ? null : parseDate(`${y}-${m}-${d.padStart(2, '0')}`), month: `${y}-${m}` }); };
  for (const m of p.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${MONTH},? (\\d{4})\\b`, 'g'))) put(m.index, m[0].length, m[3]!, monthOf(m[2]!), m[1]!);
  for (const m of p.matchAll(new RegExp(`\\b${MONTH} (\\d{1,2})(?:st|nd|rd|th)?,? (\\d{4})\\b`, 'g'))) put(m.index, m[0].length, m[3]!, monthOf(m[1]!), m[2]!);
  for (const m of p.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) put(m.index, m[0].length, m[1]!, m[2]!, m[3]!);
  // 03/04/2026 can be March or April. It is read only when one of the two is impossible.
  for (const m of p.matchAll(/\b(\d{1,2})[/.](\d{1,2})[/.](\d{4})\b/g)) { const [a, b] = [Number(m[1]), Number(m[2])]; if (a > 12 && b <= 12) put(m.index, m[0].length, m[3]!, String(b).padStart(2, '0'), m[1]!); else if (b > 12 && a <= 12) put(m.index, m[0].length, m[3]!, String(a).padStart(2, '0'), m[2]!); else if (a === b) put(m.index, m[0].length, m[3]!, String(a).padStart(2, '0'), m[1]!); else out.push({ start: m.index, end: m.index + m[0].length, date: null, month: '?' }); }
  for (const m of p.matchAll(new RegExp(`\\b${MONTH} (\\d{4})\\b`, 'g'))) put(m.index, m[0].length, m[2]!, monthOf(m[1]!), null);
  return out.sort((a, b) => a.start - b.start);
}
const WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fourteen: 14, fifteen: 15, twenty: 20, thirty: 30, sixty: 60, ninety: 90 };
/** "within 14 days", "the first three months". "A month" in "₹500 a month" is how often, not how long. */
export function lengthsIn(text: string): Span[] {
  const p = plain(text), out: Span[] = [];
  for (const m of p.matchAll(new RegExp(`\\b(\\d{1,4}|${Object.keys(WORDS).join('|')})(?: \\(\\d{1,4}\\))?[ -](?:(?:working|business|calendar|full|consecutive) )?(day|week|month|year)s?\\b`, 'g'))) {
    if (/^an?$/.test(m[1]!) && /[\d₹£€$%](?:\s?\w+)?\s$/.test(p.slice(0, m.index))) continue;
    const n = WORDS[m[1]!] ?? Number(m[1]), working = /working|business/.test(m[0]);
    out.push({ start: m.index, end: m.index + m[0].length, words: text.slice(m.index, m.index + m[0].length), days: m[2] === 'day' ? n + (working ? 0.5 : 0) : m[2] === 'week' ? n * 7 : null, months: m[2] === 'month' ? n : m[2] === 'year' ? n * 12 : null });
  }
  return out;
}
export function amountsIn(text: string): Amount[] {
  const p = plain(text), busy = [...daysIn(text), ...lengthsIn(text)], out: Amount[] = [];
  for (const m of p.matchAll(MONEY)) {
    const [whole, open, sign, minus, digits, tail] = m, start = m.index, end = start + whole.length, before = p.slice(Math.max(0, start - 14), start), after = p.slice(end, end + 24);
    if (busy.some((b) => b.start < end && b.end > start)) continue;
    const mark = (sign ?? tail)?.replace(/\.$/, '').replace(/^per ?cent$/, 'per cent').replace(/s$/, (x) => (sign?.startsWith('rs') ? x : '')), currency = mark ? SIGNS[mark] ?? null : null;
    // Without a sign of money: no years, no list numbers, no codes.
    if (!currency && (/^(?:19|20)\d\d$/.test(digits!) || /(?:^|\n)\s*$/.test(before) && /^[.)]\s/.test(after) || /^[-/:.]\d|^(?:st|nd|rd|th)\b|^\p{L}/u.test(after) || /[/:]$/.test(before) || /\b(?:no|number|clause|section|page|article|item|figure|table|invoice)\.? ?#?$/.test(before))) continue;
    const every = /^\s*(?:\/|per|an?|each|every|p\.?)\s*(hour|hr|day|week|month|mth|year|annum)\b/.exec(after)?.[1] ?? /^\s*(hourly|daily|weekly|monthly|yearly|annually)\b/.exec(after)?.[1] ?? /\b(hourly|daily|weekly|monthly|yearly|annual)\b/.exec(p.slice(p.lastIndexOf('.', start - 1) + 1, start))?.[1];
    const negative = !!minus || open === '-' || (open === '(' && after.startsWith(')'));
    out.push({ start: open === '(' && !negative ? start + 1 : start, end, value: dec(`${negative ? '-' : ''}${digits!.replaceAll(',', '')}`), currency, per: perOf(every) });
  }
  return out;
}
export const sameAmount = (a: Amount, b: Amount): boolean => cmp(a.value, b.value) === 0;

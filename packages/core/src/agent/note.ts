import { addDays, parseDate, type CivilDate } from '../values.ts';
import { weekday } from '../dates.ts';
import { parseValue, toLatinDigits } from '../reading/parse-value.ts';
import type { Fact, FactId, FieldKind } from './types.ts';

const squeeze = (text: string) => toLatinDigits(text.normalize('NFC')).split(/\s+/).filter(Boolean).join(' ').toLowerCase();
/** The words as they were said, and not a part of them: "500 rupees" was not said by somebody who said "1500 rupees". */
function wasSaid(words: string, text: string): boolean {
  const all = squeeze(text), wanted = squeeze(words), letter = /[\p{L}\p{M}\p{N}]/u;
  for (let at = all.indexOf(wanted); at !== -1; at = all.indexOf(wanted, at + 1)) {
    const left = all.slice(Math.max(0, at - 2), at), right = all.slice(at + wanted.length, at + wanted.length + 2);
    if (!(letter.test(left.at(-1) ?? '') && letter.test(wanted[0]!)) && !(letter.test(right[0] ?? '') && letter.test(wanted.at(-1)!))
      && !(/\d[.,]$/.test(left) && /^\d/.test(wanted)) && !(/^[.,]\d/.test(right) && /\d$/.test(wanted))) return true;
  }
  return false;
}
const DAYS: readonly RegExp[] = ['sun(?:day)?|रविवार|इतवार', 'mon(?:day)?|सोमवार', 'tue(?:s|sday)?|मंगलवार|मंगल', 'wed(?:nesday)?|बुधवार|बुध', 'thu(?:rs|rsday)?|गुरुवार|गुरूवार|बृहस्पतिवार', 'fri(?:day)?|शुक्रवार', 'sat(?:urday)?|शनिवार'].map(named);
const MONTHS: readonly RegExp[] = ['jan(?:uary)?|जनवरी', 'feb(?:ruary)?|फ़रवरी|फरवरी', 'mar(?:ch)?|मार्च', 'apr(?:il)?|अप्रैल', 'may|मई', 'june?|जून', 'july?|जुलाई', 'aug(?:ust)?|अगस्त', 'sep(?:t|tember)?|सितंबर|सितम्बर', 'oct(?:ober)?|अक्टूबर|अक्तूबर', 'nov(?:ember)?|नवंबर|नवम्बर', 'dec(?:ember)?|दिसंबर|दिसम्बर'].map(named);
function named(inside: string) { return new RegExp(`(?<![\\p{L}\\p{M}])(?:${inside})(?![\\p{L}\\p{M}])`, 'iu'); }
const COUNTS = new Map([['a', 1], ['an', 1], ['one', 1], ['two', 2], ['three', 3], ['four', 4], ['five', 5], ['six', 6], ['seven', 7], ['eight', 8], ['nine', 9], ['ten', 10],
  ['next', 1], ['एक', 1], ['दो', 2], ['तीन', 3], ['चार', 4], ['पाँच', 5], ['पांच', 5], ['छह', 6], ['सात', 7], ['आठ', 8], ['नौ', 9], ['दस', 10], ['अगले', 1]].map(([word, n]) => [(word as string).normalize('NFC'), n as number]));
/** How many days from today the words mean. Null if they name none, and then the model may not name one either. */
function daysSaid(words: string): number | null {
  const text = squeeze(words);
  if (named('day after tomorrow|परसों').test(text)) return 2;
  if (named('tomorrow|कल').test(text)) return 1;
  if (named('today|tonight|आज').test(text)) return 0;
  const found = /(?<![\p{L}\p{M}\p{N}.,])([\p{L}\p{M}]+|\d{1,4}) (days?|weeks?|दिन|दिनों|सप्ताह|हफ़्ते|हफ्ते|हफ़्तों|हफ्तों)(?![\p{L}\p{M}])/u.exec(text);
  if (!found) return null;
  const count = /^\d/.test(found[1]!) ? Number(found[1]) : COUNTS.get(found[1]!);
  return count === undefined ? null : count * (/^(?:day|दिन)/.test(found[2]!) ? 1 : 7);
}
const KINDS: readonly FieldKind[] = ['money', 'number', 'percent', 'date', 'time', 'duration', 'identifier', 'name', 'text'];

/**
 * Something the user said becomes a fact. The model only points at the words and says what they mean, and code works out the value.
 * A date is shown to the user before anything is saved with it, because only the user knows whether it was meant so.
 */
export function noteFromUser(input: unknown, said: readonly string[], today: CivilDate, id: FactId): { ok: true; fact: Fact } | { ok: false; why: string } {
  const { words, means } = (input ?? {}) as { words?: unknown; means?: Record<string, unknown> };
  if (typeof words !== 'string' || !words.trim() || words.length > 120 || !means || typeof means !== 'object') return { ok: false, why: 'shape' };
  if (!said.some((text) => wasSaid(words, text))) return { ok: false, why: 'not-said' };
  const fact = (kind: FieldKind, value: Fact['value'], doubts: string[] = []): { ok: true; fact: Fact } => ({
    ok: true, fact: { id, label: 'said by the person', kind, value, raw: words.trim(), at: [], standing: 'checked', doubts, from: 'user' },
  });
  const on = (date: CivilDate | null) => date ? fact('date', { type: 'date', value: date }, ['as-understood']) : { ok: false as const, why: 'shape' };
  const { weekday: day, inDays, date, value } = means;
  // The next such day. "Friday" on a Friday is a week from now, since today has its own word.
  if (typeof day === 'number' && Number.isInteger(day) && day >= 0 && day <= 6) return !DAYS[day]!.test(words) ? { ok: false, why: 'other-date' } : on(addDays(today, (day - weekday(today) + 6) % 7 + 1));
  if (typeof inDays === 'number' && Number.isInteger(inDays) && inDays >= 0 && inDays <= 3_650) return daysSaid(words) !== inDays ? { ok: false, why: 'other-date' } : on(addDays(today, inDays));
  const read = (kind: FieldKind) => parseValue(kind, words.trim(), { order: null, before: '', after: '', today });
  if (typeof date === 'string') {
    const meant = parseDate(date), own = read('date');
    if (meant === null) return { ok: false, why: 'shape' };
    // "5 March" names no year. Then the day and the month have to be the ones that were said.
    const [, month, dayOfMonth] = meant.split('-').map(Number) as [number, number, number];
    const same = own.state === 'known' ? own.value.type === 'date' && own.value.value === meant : own.state === 'two-readings' ? own.values.includes(meant)
      : MONTHS[month - 1]!.test(words) && new RegExp(`(?<!\\d)0?${dayOfMonth}(?!\\d)`).test(toLatinDigits(words));
    return same ? on(meant) : { ok: false, why: 'other-date' };
  }
  if (typeof value === 'string' && KINDS.includes(value as FieldKind)) {
    const parsed = read(value as FieldKind);
    return parsed.state === 'known' ? fact(value as FieldKind, parsed.value, parsed.doubts) : { ok: false, why: 'number-without-source' };
  }
  return { ok: false, why: 'shape' };
}

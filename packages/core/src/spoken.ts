/**
 * Writes a sentence the way it is said: numbers, percents, dates and money as words. A part that cannot be said safely gives null
 * for the whole sentence. It is then shown and not spoken, because a wrong figure in the ear is worse than silence.
 */
import { parseDate } from './values.ts';

export type SpeechLanguage = 'en' | 'hi';
const list = (s: string) => s.trim().split(/\s+/);

const EN_SMALL = list('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen');
const EN_TENS = list('_ _ twenty thirty forty fifty sixty seventy eighty ninety');
const EN_DAY = list('_ first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth twenty-first twenty-second twenty-third twenty-fourth twenty-fifth twenty-sixth twenty-seventh twenty-eighth twenty-ninth thirtieth thirty-first');
/** Every number up to 99 has its own word in Hindi. */
export const HI_SMALL = list(`
शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस
बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस
चालीस इकतालीस बयालीस तैंतालीस चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ
साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी
अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे`);
const EN_MONTHS = list('January February March April May June July August September October November December');
const HI_MONTHS = list('जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर');

/** Whole numbers up to 99 crore. `lakh`: rupees in English are counted in lakh and crore, everything else in thousands and millions. */
function whole(language: SpeechLanguage, n: number, lakh = language === 'hi'): string | null {
  if (!Number.isSafeInteger(n) || n < 0 || n > 999_999_999) return null;
  const hi = language === 'hi', say = (x: number): string => {
    if (x < 100) return hi ? HI_SMALL[x]! : x < 20 ? EN_SMALL[x]! : EN_TENS[Math.floor(x / 10)]! + (x % 10 ? `-${EN_SMALL[x % 10]}` : '');
    const steps: [number, string][] = [...(lakh ? [[10_000_000, hi ? 'करोड़' : 'crore'], [100_000, hi ? 'लाख' : 'lakh']] as [number, string][] : [[1_000_000, 'million']] as [number, string][]), [1000, hi ? 'हज़ार' : 'thousand'], [100, hi ? 'सौ' : 'hundred']];
    const [size, name] = steps.find(([s]) => x >= s)!, rest = x % size;
    return `${say(Math.floor(x / size))} ${name}${rest ? ` ${say(rest)}` : ''}`;
  };
  return say(n);
}
/** A year in a date. Only there is "nineteen ninety-five" certain to be a year. */
function year(language: SpeechLanguage, y: number): string {
  const high = Math.floor(y / 100), low = y % 100;
  if ((y >= 2000 && (language === 'hi' || y < 2010)) || low === 0) return whole(language, y)!;
  return language === 'hi' ? (high >= 11 && high < 20 ? `${whole('hi', high)} सौ ${whole('hi', low)}` : whole('hi', y)!) : `${whole('en', high)} ${low < 10 ? 'oh ' : ''}${whole('en', low)}`;
}
const day = (language: SpeechLanguage, d: number) => (language === 'en' ? EN_DAY[d]! : HI_SMALL[d]!);

/** "tenth December twenty twenty-six". Null for anything that is not a real date. */
export function spokenDate(language: SpeechLanguage, iso: string): string | null {
  const d = parseDate(iso);
  if (!d) return null;
  const [y, m, n] = d.split('-').map(Number) as [number, number, number];
  return `${day(language, n)} ${(language === 'en' ? EN_MONTHS : HI_MONTHS)[m - 1]} ${year(language, y)}`;
}

const GROUPED = /^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})$/;
function amount(language: SpeechLanguage, text: string, lakh?: boolean): string | null {
  const [w = '', part] = text.split('.');
  if (!GROUPED.test(w) || /^0\d/.test(w) || (part !== undefined && !/^\d{1,4}$/.test(part))) return null;
  const n = whole(language, Number(w.replaceAll(',', '')), lakh);
  if (n === null || part === undefined) return n;
  return `${n} ${language === 'en' ? 'point' : 'दशमलव'} ${[...part].map((x) => whole(language, Number(x))).join(' ')}`;
}

const MONTH = `(${[...EN_MONTHS, ...HI_MONTHS].join('|')})`, N = String.raw`\d[\d,]*(?:\.\d+)?(?![\d])`;
const monthOf = (m: string) => { const i = EN_MONTHS.indexOf(m); return i >= 0 ? i + 1 : HI_MONTHS.indexOf(m) + 1; };
const pad = (x: string | number) => String(x).padStart(2, '0');
const DONE = /^[\p{Script=Latin}\p{Script=Devanagari}\p{M}\s.,;:?!()'’"“”‘’\-–—…·।]*$/u;
/** What stands directly beside a number and makes it something else: a sign, a code, a range, a fraction. */
const LOOSE = /[\d+\-–—/\\#@_=<>~^*.,:]/;

export function spoken(language: SpeechLanguage, text: string): string | null {
  let failed = false;
  // Each finished part is set aside, so that a later step never reads a word it wrote itself.
  const kept: string[] = [], keep = (w: string | null, before = ''): string => { if (w === null) { failed = true; return ''; } kept.push(w); return `${before}\uE000${String.fromCharCode(0xE100 + kept.length - 1)}\uE001`; };
  const tidyMonth = (m: string) => (language === 'en' ? EN_MONTHS : HI_MONTHS)[monthOf(m) - 1]!;
  if (/[\uE000-\uF8FF]/.test(text) || (text.match(/\d+/g)?.length ?? 0) > 500) return null;
  let t = text;
  t = t.replace(/(?<![\d\-/.])(\d{4})-(\d{2})-(\d{2})(?![\d\-/]|\.\d)/g, (_, y: string, m: string, d: string) => keep(spokenDate(language, `${y}-${m}-${d}`)));
  t = t.replace(new RegExp(String.raw`(?<![\d\-/.,])(\d{1,2}) ${MONTH} (\d{4})(?![\d\-/%]|[.,]\d)`, 'gu'), (_, d: string, m: string, y: string) => keep(spokenDate(language, `${y}-${pad(monthOf(m))}-${pad(d)}`)));
  t = t.replace(new RegExp(String.raw`${MONTH} (\d{1,2}), (\d{4})(?![\d\-/%]|[.,]\d)`, 'gu'), (_, m: string, d: string, y: string) => keep(spokenDate(language, `${y}-${pad(monthOf(m))}-${pad(d)}`)));
  // A day whose month follows: "20 to 21 December".
  t = t.replace(new RegExp(String.raw`(?<![\d\-/.,₹£])(\d{1,2}) (to|or|and|से|या|और) (?=(?:\uE000.\uE001)|\d{1,2} ${MONTH})`, 'gu'), (all, d: string, w: string, _m: unknown, at: number, full: string) => {
    const next = full.slice(at + all.length), made = /^\uE000(.)\uE001/u.exec(next), said = made ? kept[made[1]!.charCodeAt(0) - 0xE100]! : '';
    const isDate = !made || [...EN_MONTHS, ...HI_MONTHS].some((m) => said.includes(m));
    return isDate && Number(d) >= 1 && Number(d) <= 31 ? `${keep(day(language, Number(d)))} ${w} ` : all;
  });
  t = t.replace(new RegExp(String.raw`(?<![\d\-/.,₹£])(\d{1,2}) ${MONTH}(?!\p{L}|\p{M}|\s*\d)`, 'gu'), (_, d: string, m: string) => keep(parseDate(`2024-${pad(monthOf(m))}-${pad(d)}`) ? `${day(language, Number(d))} ${tidyMonth(m)}` : null));
  t = t.replace(/(?<![\d\-/.,₹£])((?:19|20)\d{2})[-–](\d{2})(?![\d\-/%]|[.,]\d)/g, (all, a: string, b: string) => (Number(b) === (Number(a) + 1) % 100 ? keep(language === 'en' ? `${year('en', Number(a))} to ${whole('en', Number(b))}` : `${year('hi', Number(a))} ${whole('hi', Number(b))}`) : all));

  const free = (full: string, at: number, end: number) => { const b = full[at - 1] ?? ' ', a = full.slice(end); return !LOOSE.test(b) && !/[\p{L}\p{M}₹£$€%]/u.test(b) && !/^(?:[+\-–—/\\#@_=<>~^*]|[.,:]\d|\d)/.test(a); };
  t = t.replace(new RegExp(String.raw`([₹£]|Rs\.? ?)(${N})( ?(?:lakh|crore|million|billion|thousand|लाख|करोड़|हज़ार)(?!\p{L}|\p{M}))?`, 'gu'), (all, sign: string, n: string, big: string | undefined, at: number, full: string) => {
    if (/[₹£%\w]$/.test(full.slice(0, at)) || /^(?:%|\d|[-–/]|[.,]\d)/.test(full.slice(at + all.length))) return keep(null);
    const pounds = sign === '£', word = language === 'en' ? (pounds ? 'pounds' : 'rupees') : pounds ? 'पाउंड' : 'रुपये';
    if (big) { const x = amount(language, n); return keep(x && `${x} ${big.trim()} ${word}`); }
    const [w = '', small] = n.split('.');
    if (small !== undefined && small.length !== 2) return keep(null);
    const main = amount(language, w, !pounds), rest = small && Number(small) ? whole(language, Number(small)) : null, unit = language === 'en' ? (pounds ? 'pence' : 'paise') : pounds ? 'पेंस' : 'पैसे';
    const one = Number(w.replaceAll(',', '')) === 1 ? (language === 'en' ? (pounds ? 'pound' : 'rupee') : pounds ? 'पाउंड' : 'रुपया') : word;
    return keep(main && `${main} ${one}${rest ? ` ${rest} ${unit}` : ''}`);
  });
  t = t.replace(new RegExp(String.raw`(${N}) ?%`, 'gu'), (all, n: string, at: number, full: string) => { const x = free(full, at, at + all.length) ? amount(language, n) : null; return keep(x && `${x} ${language === 'en' ? 'percent' : 'प्रतिशत'}`); });
  t = t.replace(/(?<![\w.,])(\d{1,2})(st|nd|rd|th)\b/g, (_, d: string, end: string) => keep(language === 'en' && EN_DAY[Number(d)] && Number(d) > 0 && (({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[Number(d) > 10 && Number(d) < 14 ? 0 : Number(d) % 10] ?? 'th') === end ? EN_DAY[Number(d)]! : null));
  t = t.replace(new RegExp(N, 'gu'), (raw: string, at: number, full: string) => {
    const n = raw.replace(/,$/, ''), tail = raw.slice(n.length), after = full.slice(at + raw.length);
    return free(full, at, at + n.length) && !/^\p{L}|^\p{M}/u.test(after) ? keep(amount(language, n)) + tail : keep(null);
  });
  // Letters that are said one by one, and the only Roman number the notices use.
  t = t.replace(/\bPh\.D\.?(?=\s|$|[,;:])/g, 'P H D').replace(/पीएच\.डी\.?/g, 'पी एच डी').replace(/\bPhase I\b/g, 'Phase one').replace(/\b(ONS|DU|UGC)\b/g, (w) => [...w].join(' '));
  t = t.replace(/[“”"]/g, '').replace(/\uE000(.)\uE001/gu, (_, c: string) => kept[c.charCodeAt(0) - 0xE100]!).replace(/\s+/g, ' ').trim();
  return failed || !t || /\p{N}/u.test(t) || !DONE.test(t) || !/\p{L}/u.test(t) ? null : t;
}

/** The language a person wrote in. Null when there are no letters of either script. */
export function writtenIn(text: string): SpeechLanguage | null {
  const hi = text.match(/\p{Script=Devanagari}/gu)?.length ?? 0, en = text.match(/\p{Script=Latin}/gu)?.length ?? 0;
  return hi + en === 0 ? null : hi > en ? 'hi' : 'en';
}

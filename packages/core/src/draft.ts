/** Reads a plain draft: its sentences, its references, and every place that relies on a figure. Nothing here knows any source. */
import type { Operation, Statement, Unit, Use } from './model.ts';
import { dec, isDecimalText, type Decimal } from './values.ts';

export const MAX_DRAFT = 20_000;
export interface Reference { marker: string; text: string; start: number; end: number }
export interface Draft { kind: 'read'; revision: string; text: string; statements: Statement[]; uses: Use[]; references: Reference[]; notes: UseNote[] }
/** Why a figure must not be taken at face value: "nearly 62%", "62 points", "not 62%". One entry per use. */
export interface UseNote { useId: string; doubts: string[]; quoted: boolean }
export type DraftResult = Draft | { kind: 'refused'; reason: 'too-long' | 'unsupported-input' };

/** Same length as the input, so every position stays true. */
export function plain(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const d = c.charCodeAt(0) - 0x966;
    if (d >= 0 && d <= 9) { out += String(d); continue; }
    // A long dash, or a dash with spaces around it, is a break in the sentence. Between digits it is a range.
    if (c === '\u2014' || c === '\u2015' || (c === '\u2013' && /\s/.test(text[i - 1] ?? '') && /\s/.test(text[i + 1] ?? ''))) { out += ';'; continue; }
    if (/[\u2010-\u2013\u2212]/.test(c)) { out += '-'; continue; }
    if (c === '\u2018' || c === '\u2019') { out += "'"; continue; }
    if (c === '\u201C' || c === '\u201D') { out += '"'; continue; }
    if (/\s/.test(c)) { out += c === '\n' ? '\n' : ' '; continue; }
    const low = c.toLowerCase();
    out += low.length === 1 ? low : c;
  }
  return out;
}

const SMALL: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const ONES = Object.keys(SMALL).join('|'), TEN = Object.keys(TENS).join('|');
const WORD_NUMBER = `(?:(?:${TEN})(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|(?:one|a) hundred|${ONES})`;
const DIGITS = '\\d{1,3}(?:,\\d{2,3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?';

function wordValue(w: string): Decimal {
  if (/hundred$/.test(w)) return dec('100');
  return dec(String(w.split(/[- ]/).reduce((t, p) => t + (SMALL[p] ?? TENS[p] ?? 0), 0)));
}
const PERCENT = '(?:%|per ?cent\\b|percent\\b|pct\\b|pc\\b|प्रतिशत|फीसदी|फ़ीसदी)';
const NUMBER = new RegExp(`(?<![\\w.,/-])(?:(₹|£|rs\\.? ?|inr ?|gbp ?)\\s?)?(${DIGITS}|${WORD_NUMBER}\\b)(?:[ -]?(percentage points?\\b|points?\\b|${PERCENT}|minutes?\\b|mins?\\b|rupees?\\b|pounds?\\b))?`, 'g');

interface Found { start: number; end: number; at: number; value: Decimal | null; unit: Unit | null; points: boolean }

function numbersIn(p: string): Found[] {
  const out: Found[] = [];
  for (const m of p.matchAll(NUMBER)) {
    const [whole, money, digits = '', tail = ''] = m, start = m.index, end = start + whole.length;
    const isDigit = /^\d/.test(digits);
    const points = /point/.test(tail);
    const unit: Unit | null = money ? (/£|gbp/.test(money) ? 'pounds' : 'rupees') : new RegExp(`^${PERCENT}$`).test(tail) ? 'percent' : /^min/.test(tail) ? 'minutes' : /^rupee/.test(tail) ? 'rupees' : /^pound/.test(tail) ? 'pounds' : null;
    if (!isDigit && !unit && !points) continue; // "two surveys", "one of them"
    if (!unit && !points && !bare(p, start, end, digits)) continue;
    const text = isDigit ? digits.replaceAll(',', '') : '';
    // "£97m" is not 97 pounds.
    const large = !!money && /^ ?(?:m|mn|bn|k|million|billion|thousand|lakh|lakhs|crore|crores)\b/.test(p.slice(end, end + 12));
    out.push({ start, end, at: start + whole.indexOf(digits), value: large ? null : isDigit ? (isDecimalText(text) ? dec(text) : null) : wordValue(digits), unit, points });
  }
  // "one in five", "3 out of 10"
  for (const m of p.matchAll(/\b(\d+|one|two|three|four|five|six|seven|eight|nine) (?:in|out of)(?: every)? (\d+|two|three|four|five|six|seven|eight|nine|ten|twenty|a hundred)\b(?! ?(?:%|per ?cent|percent))/g)) {
    const n = (t: string) => (/^\d/.test(t) ? Number(t) : t === 'a hundred' ? 100 : (SMALL[t] ?? TENS[t] ?? 0));
    const a = n(m[1]!), b = n(m[2]!);
    if (!b || a > b || b > 1000) continue;
    const start = m.index, end = start + m[0].length;
    for (let i = out.length - 1; i >= 0; i--) if (out[i]!.start < end && out[i]!.end > start) out.splice(i, 1);
    const share = (a * 100) / b;
    out.push({ start, end, at: start, value: Number.isInteger(share) ? dec(String(share)) : null, unit: 'percent', points: false });
  }
  out.sort((x, y) => x.start - y.start);
  return out;
}

const MONTHS = 'january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec';
/** A number with no unit counts only when it is not a year, date, label, age, list number or time. */
function bare(p: string, start: number, end: number, digits: string): boolean {
  const before = p.slice(Math.max(0, start - 24), start), after = p.slice(end, end + 24);
  if (/^(19|20)\d\d$/.test(digits)) return false;
  if (/^(st|nd|rd|th)\b/.test(after) || /^[a-z]/.test(after)) return false;
  if (/^ ?[-/:.]\d/.test(after) || /\d ?[-/:.] ?$/.test(before)) return false;
  if (new RegExp(`^ (?:${MONTHS})\\b`).test(after) || new RegExp(`\\b(?:${MONTHS}) $`).test(before)) return false;
  if (/\b(?:figure|fig\.?|table|chart|section|sections|question|part|chapter|page|pages|pp?\.|phase|step|item|note|appendix|annex|no\.|number|version|wave|round|volume|vol\.|issue|day|week|room|gate|clause|q|age|ages|aged|over|under|year|years|grade|class|stage|key stage|#) ?$/.test(before)) return false;
  // "aged 18 to 64", "(aged 10-11 years)": both ends are ages. "2 million" and "25kg" are counts and weights, not shares.
  if (/\b(?:age|ages|aged|years?) \d{1,3}(?: years?)? (?:to|and|or) $/.test(before) || /\(\d{1,3} to $/.test(before) && /^\)/.test(after) || /^ to \d{1,3}\)/.test(after) && /\($/.test(before)) return false;
  if (/^ ?(?:million|billion|thousand|hundred|kg|kilograms?|grams?|km|miles|metres|cm|mm|litres?|people|children|adults|pupils)\b/.test(after)) return false;
  if (/^ (?:and over|and above|or over|or older|and older|or more years|years? old|to \d+ year|years?\b|months?\b|weeks?\b|days?\b|hours?\b|am\b|pm\b)/.test(after)) return false;
  if (/(?:^|\n) *\(?$/.test(before) && /^[.)] /.test(after)) return false; // a list number
  if (/[[(]$/.test(before) && /^[\])]/.test(after)) return false; // a citation mark
  if (/^,? ?\d/.test(after)) return false;
  return true;
}

const ABBREVIATION = /(?:\b(?:dr|mr|mrs|ms|prof|st|no|fig|figs|vs|etc|approx|dept|govt|ph|d|e\.g|i\.e|cf|al|sr|jr|vol|pp?|rs|inc|ltd|u\.k|u\.s)|(?<!')\b[a-z])\.$/;

/** Splits into sentences. "3.5" and "Dr." do not end one. A citation mark after the stop still belongs to it. */
function sentences(p: string, from: number, to: number): Statement[] {
  const out: Statement[] = [];
  let start = from;
  const push = (end: number) => {
    let a = start, b = end;
    while (a < b && /\s/.test(p[a]!)) a++;
    while (b > a && /\s/.test(p[b - 1]!)) b--;
    if (b > a) out.push({ id: `s${out.length + 1}`, start: a, end: b });
    start = end;
  };
  for (let i = from; i < to; i++) {
    const c = p[i]!;
    if (c === '\n' && (/^\n\s*\n/.test(p.slice(i, i + 40)) || /^\n\s*(?:[-*•]|\d+[.)])\s/.test(p.slice(i, i + 12)) || lineEnds(p, i, start))) { push(i); continue; }
    if (!'.!?।'.includes(c)) continue;
    if (c === '.' && /\d/.test(p[i + 1] ?? '') ) continue;
    if (c === '.' && ABBREVIATION.test(p.slice(Math.max(start, i - 8), i + 1)) && !/^\.\s*(?:\n|$)/.test(p.slice(i, to))) continue;
    let j = i + 1;
    while (j < to && /[.!?।"')\]]/.test(p[j]!)) j++;
    const mark = /^(?: ?(?:\[\d+(?:\s*[,-]\s*\d+)*\]|[¹²³⁴⁵⁶⁷⁸⁹]+))+/.exec(p.slice(j, Math.min(to, j + 40)));
    // "[1] The survey" at the start of a sentence would be unusual; a mark right after a stop closes the sentence before it.
    if (mark) j += mark[0].length;
    if (j < to && !/\s/.test(p[j]!)) continue;
    push(j); i = j - 1;
  }
  push(to);
  return out;
}
/** A short line with no full stop, such as a heading or a chart label, stands on its own. */
function lineEnds(p: string, i: number, start: number): boolean {
  const line = p.slice(Math.max(start, p.lastIndexOf('\n', i - 1) + 1), i).trim();
  const next = p.slice(i + 1, i + 200).trimStart();
  return line.length < 60 && !/[,;:-]$/.test(line) && (next === '' || !/^[a-z(]/.test(next) || /^\d/.test(next)) && !/\b(?:and|or|the|of|to|a|in|for|by|with)$/.test(line);
}

const REFERENCE_LINE = /^[ \t]*(?:\[(\d{1,3})\]|\((\d{1,3})\)|(\d{1,3})[.)]|([¹²³⁴⁵⁶⁷⁸⁹]))[ \t]+(\S.*)$/;
const HEADING = /^[ \t]*(?:references?|sources?|notes?|bibliography|works cited|endnotes|footnotes)[ \t]*:?[ \t]*$/;
const SUPER = '¹²³⁴⁵⁶⁷⁸⁹';

function referencesIn(text: string, p: string): { list: Reference[]; cut: { start: number; end: number }[] } {
  const list: Reference[] = [], cut: { start: number; end: number }[] = [];
  let at = 0, headed = false;
  for (const line of p.split('\n')) {
    const start = at, end = at + line.length;
    at = end + 1;
    if (HEADING.test(line)) { headed = true; cut.push({ start, end }); continue; }
    const m = REFERENCE_LINE.exec(line);
    const square = m?.[1] !== undefined || m?.[4] !== undefined;
    if (m && (headed || square)) {
      const marker = m[4] ? String(SUPER.indexOf(m[4]) + 1) : (m[1] ?? m[2] ?? m[3])!;
      const body = end - m[5]!.length;
      list.push({ marker, text: text.slice(body, end).trim(), start, end });
      cut.push({ start, end });
    } else if (line.trim()) headed = false; // ordinary writing again: it must be read, not skipped
  }
  return { list, cut };
}

const LIMIT = /\b(?:cut-?offs?|cut off|thresholds?|targets?|goals?|benchmarks?|limits?|minimum|maximum|floor|ceiling|pass marks?|bars?|triggers?)\b/;
const BELOW = /\b(?:within|below|under|beneath|short of|shy of|less than|lower than|fewer than|misses|missed|fails to reach|failed to reach|fell short of|falls short of)\b/g;
const ABOVE = /\b(?:above|over|beyond|more than|higher than|greater than|exceeds|exceeded|exceeding|exceed|clears|cleared|clear of|ahead of|past|beats|beat|tops|topped|passes|passed|surpasses|surpassed)\b/g;
const CURRENT = /\b(?:currently|at present|right now|as of today|today|now|these days|at the moment|presently|the latest|this year)\b/;

const TREND = /\b(?:gains?|losses|rises?|falls?|reductions?|increases?|decreases?) in\b|\b(?:faster|slower) than\b|\b(?:shifts?|shifted|shifting) (?:towards?|away from)\b|\b(?:went|goes|gone|going|moved|edged|crept|ticked|shifted|headed) (?:steadily |sharply |slightly )?(?:up|down)\b|\b(?:decreased|slipped|jumped|surged|dipped|plunged|soared|slumped|rebounded|shrank|doubled|halved)\b|\b(?:has|have|had) (?:also |slowly |steadily |sharply )?(?:grown|risen|fallen|increased|dropped|declined|spread|climbed)\b|\b(?:also )?(?:rose|fell|grew|increased|dropped|declined|climbed)\b|\b(?:trail(?:s|ed)?|lag(?:s|ged)?|outpaced?|outnumber(?:s|ed)?) (?:behind )?[a-z]|\b(?:is|are|was|were|getting|shows?|looks?|sits?) (?:\w+ ){0,3}(?:lower|higher|longer|shorter|sharper|nearer|wider|narrower|low|high|in between|heaviest|keenest|most likely|least likely)\b|\b(?:more|less|fewer) than any other\b|\b(?:falls?|fell) (?:well |far |just )?short of\b|\bnot far (?:from|off|behind)\b|\bshort of (?:that|this|it)\b|\bwithin reach\b/g;

/** The nearest phrase before the limit that says which side of it the figure is on. */
function sideBefore(p: string, from: number, to: number): Use['comparator'] {
  let best: Use['comparator'] = null;
  for (const [side, re] of [['below', BELOW], ['above', ABOVE]] as const) for (const m of p.slice(from, to).matchAll(re)) {
    const start = from + m.index, end = start + m[0].length;
    if (!best || start > best.start) best = { side, start, end };
  }
  return best && to - best.end < 40 ? best : null;
}

function doubtsAbout(p: string, s: Statement, n: Found): string[] {
  const before = p.slice(Math.max(s.start, n.start - 40), n.start), after = p.slice(n.end, Math.min(s.end, n.end + 40));
  const out: string[] = [];
  const clause = p.slice(Math.max(s.start, n.start - 140), n.start).replace(/^[^]*[;:]/, '');
  // "The gap between ... was 13%", "confidence intervals from 22.1%": such a number is no level.
  if (n.points || /\b(?:gap|difference|disparity|margin of error|odds(?: ratio)?|confidence intervals?)\b[^,]*$/.test(clause)) out.push('a difference, not a share');
  if (n.value === null) out.push('the number could not be read exactly');
  if (/\b(?:nearly|almost|just under|just over|over|under|more than|less than|at least|at most|up to|above|below|fewer than|close to|no more than|no less than|well over|well under|approaching) ?$/.test(before.replace(/\b\w+(?:ed|t|e|s) up to $/, ''))) out.push('it says more or less than this number');
  if (/^ (?:or (?:more|less|so|fewer|higher|lower)|more|less|higher|lower|fewer)\b/.test(after)) out.push('it says more or less than this number');
  if (/\b(?:rose|risen|rise|fell|fallen|fall|grew|grown|growth|increased?|decreased?|dropped?|drop|jumped|climbed|declined?|up|down|gained?|lost|improved|slipped|cut|reduced|gap|difference)(?: of| by)? ?(?:of |by )$/.test(before) || /\b(?:up|down) $/.test(before)) out.push('a change, not a level');
  if (/\bbetween $/.test(before) || /^ ?(?:-|to) ?\d/.test(after) && !/\bfrom $/.test(before) || (/\d ?%? ?(?:-|to) ?$/.test(before) && !/\bfrom (?:[^.;]|\.(?=\d)){1,32} to $/.test(before))) out.push('part of a range');
  return out;
}

export function readDraft(text: unknown, revision: string): DraftResult {
  if (typeof text !== 'string') return { kind: 'refused', reason: 'unsupported-input' };
  if (text.length > MAX_DRAFT) return { kind: 'refused', reason: 'too-long' };
  // Control characters mean a binary file was pasted, not writing.
  if (/[\u0000-\u0008\u000E-\u001F\uFFFD]/.test(text)) return { kind: 'refused', reason: 'unsupported-input' };

  const p = plain(text), { list: references, cut } = referencesIn(text, p);
  const statements: Statement[] = [];
  let from = 0;
  for (const c of [...cut, { start: p.length, end: p.length }]) {
    if (c.start > from) statements.push(...sentences(p, from, c.start));
    from = Math.max(from, c.end);
  }
  statements.forEach((s, i) => { s.id = `s${i + 1}`; });

  const numbers = numbersIn(p), uses: Use[] = [], notes: UseNote[] = [];
  let previous: Use[] = [];
  statements.forEach((s, index) => {
    const quotes = [...p.slice(s.start, s.end).matchAll(/"[^"]*"/g)].map((m) => ({ start: s.start + m.index, end: s.start + m.index + m[0].length }));
    const inside = numbers.filter((n) => n.start >= s.start && n.end <= s.end);
    // A figure can only rest on an earlier one in the same paragraph.
    const before = statements[index - 1];
    if (!before || /\n\s*\n/.test(p.slice(before.end, s.start))) previous = [];
    const here: Use[] = [], base: Use[] = [];
    const make = (start: number, end: number, operation: Operation, more: Partial<Use>, note: Omit<UseNote, 'useId'>): Use => {
      const use: Use = { id: '', statementId: s.id, draftRevision: revision, start, end, expectedText: text.slice(start, end), operation, threshold: null, upstream: [], value: null, unit: null, numberAt: null, comparator: null, ...more };
      here.push(use); notes.push({ useId: '', ...note });
      return use;
    };

    inside.forEach((n, k) => {
      const last = inside[k - 1], next = inside[k + 1];
      const left = p.slice(last ? last.end : s.start, n.start), right = p.slice(n.end, next ? next.start : s.end);
      const quoted = quotes.some((q) => q.start < n.start && n.end < q.end);
      const near = `${left.slice(-28)}\u0000${right.slice(0, 32)}`;
      // "below our ₹500 cap", "above our 15% warning line": "our" right before the number makes it the author's limit, whatever it is called.
      const ours = !quoted && /\b(?:above|below|over|under|beyond|within|against|past|exceeds?|exceeded|beats?|misses|missed|clears?|of) (?:our|my) (?:own )?$/.test(left) && /^ (?!of )[a-z]/.test(right);
      const limit = ours || !quoted && LIMIT.test(near.replace('\u0000', ' ')) && (LIMIT.test(right.slice(0, 32).split(/[,;]| and /)[0]!) || /(?:cut-?off|cut off|threshold|target|goal|benchmark|limit|minimum|maximum|floor|ceiling|pass mark|bar|trigger)s? (?:of|at|is|was|to|set at|sits at|stands at)(?: just)? ?$/.test(left));
      if (limit) {
        const side = sideBefore(p, last ? last.end : s.start, n.start);
        const start = side ? side.start : n.start;
        const tail = (ours ? /^(?: (?!and |but |or |for |in |on |to |as |at |a |the |by |with )[a-z-]+){1,2}/ : /^(?: [a-z-]+)? (?:cut-?off|cut off|threshold|target|goal|benchmark|limit|minimum|maximum|floor|ceiling|pass mark|bar|trigger)s?\b/).exec(right);
        make(start, n.end + (tail?.[0].length ?? 0), 'compares', { threshold: n.value, unit: n.unit, numberAt: n.at, comparator: side }, { doubts: [], quoted });
        return;
      }
      const words = p.slice(s.start, s.end).replace(/\[\d+\]/g, ' ').match(/[a-z\u0900-\u097f][a-z\u0900-\u097f'-]*/g) ?? [];
      const alone = words.filter((w) => !/^(?:per|cent|percent|pct|figure|fig|chart|label|value|total|share|the|a|an|is|was|of|at|note|caption|minutes?|mins?|rupees?|pounds?)$/.test(w)).length === 0;
      // "Fewer than 60% of women" gives a bound, not the figure. It is checked against the source like "a majority".
      const bound = n.points || quoted || n.value === null ? null : /\b(?:(more|greater|higher|over|above|at least)(?: than)?|(less|fewer|lower|under|below)(?: than)?) $/.exec(left);
      if (bound && !alone) {
        const start = n.start - bound[0].length;
        make(start, n.end, 'majority', { threshold: n.value, unit: n.unit, numberAt: n.at, comparator: { side: bound[1] ? 'above' : 'below', start, end: n.start } }, { doubts: bound[1] === 'at least' ? ['a lower limit'] : [], quoted });
        return;
      }
      const operation: Operation = alone ? 'fragment' : quoted ? 'quotes-edition' : CURRENT.test(p.slice(s.start, s.end)) ? 'says-current' : 'states';
      base.push(make(n.start, n.end, operation, { value: n.value, unit: n.unit, numberAt: n.at }, { doubts: doubtsAbout(p, s, n), quoted }));
    });

    for (const m of p.slice(s.start, s.end).matchAll(/\b(?:(not (?:quite |yet |even )?|no longer )?(?:a|the|an) (?:clear |small |slim |narrow |bare |large |overwhelming |simple |comfortable )?(majority|minority)|(not )?((?:well |just )?(?:more|over|greater|less|fewer|under)(?: than)? half)|(most)(?= (?:of|(?:[a-z-]+ )?(?:people|workers|staff|residents|households|homes|women|men|students|renters|owners|homeowners|tenants|supervisors|non-supervisors|adults|respondents))\b))/g)) {
      const start = s.start + m.index, end = start + m[0].length;
      if (quotes.some((q) => q.start < start && end < q.end)) continue;
      const negated = !!(m[1] ?? m[3]), below = (m[2] === 'minority' || /^(?:well |just )?(?:less|fewer|under)/.test(m[4] ?? '')) !== negated;
      make(start, end, 'majority', { threshold: dec('50'), unit: 'percent', comparator: { side: below ? 'below' : 'above', start, end } }, { doubts: m[5] ? ['"most" can be loose wording'] : [], quoted: false });
    }

    const free = (start: number, end: number) => !here.some((u) => u.start < end && u.end > start) && !quotes.some((q) => q.start < start && end < q.end);
    const text1 = p.slice(s.start, s.end);
    // "Fewer than a third of residents", "a quarter of tenants"
    for (const m of text1.matchAll(/\b(?:(more than|over|above)|(less than|fewer than|under|below))?( ?)((?:nearly|almost|about|around|roughly|some|just over|just under) )?(?:(?:a|one) (third|quarter|fifth|tenth)|(two thirds|two-thirds|three quarters|three-quarters))\b/g)) {
      const lead = m[3] === ' ' && !m[1] && !m[2] ? 1 : 0, start = s.start + m.index + lead, end = s.start + m.index + m[0].length, value = dec(({ third: '33.3333333333', quarter: '25', fifth: '20', tenth: '10', 'two thirds': '66.6666666666', 'two-thirds': '66.6666666666', 'three quarters': '75', 'three-quarters': '75' } as Record<string, string>)[m[5] ?? m[6]!]!);
      if (!free(start, end)) continue;
      if (m[1] || m[2]) make(start, end, 'majority', { threshold: value, unit: 'percent', comparator: { side: m[1] ? 'above' : 'below', start, end } }, { doubts: m[4] ? ['a rough share'] : [], quoted: false });
      else make(start, end, 'states', {}, { doubts: ['a rough share'], quoted: false });
    }
    // A limit without its number: "remains within the target", "comfortably below that line".
    for (const m of text1.matchAll(/\b(?:remains? |stays? |is |are |was |were |sits? |falls? |fell )?(?:comfortably |just |well |still |far )?(?:within|inside|below|under|above|over|beyond|past|short of|on) (?:the|that|this|our|its|their) (?:[a-z-]+ )?(?:target|limit|line|threshold|cut-?off|goal|ceiling|bar|benchmark)\b/g)) {
      const start = s.start + m.index, end = start + m[0].length;
      if (free(start, end)) make(start, end, 'compares', {}, { doubts: ['a comparison with a limit that is not repeated here'], quoted: false });
    }
    // Figures compared in words only. They rest on more than one figure, so they are shown and never linked by themselves.
    for (const m of text1.matchAll(TREND)) {
      let start = s.start + m.index, end = start + m[0].length;
      // With a figure in the same part, the figure already says it.
      const from = Math.max(s.start, ...[...p.slice(s.start, start).matchAll(/[,;:()"]/g)].map((c) => s.start + c.index + 1)), stop = /[,;:()"]/.exec(p.slice(end, s.end)), to = stop ? end + stop.index : s.end;
      if (!/short of|not far|within reach/.test(m[0]) && here.some((u) => u.numberAt !== null && u.start >= from && u.end <= to)) continue;
      while (start > s.start && !/[,;:.()"]/.test(p[start - 1]!) && !here.some((u) => u.end === start)) start--;
      while (end < s.end && !/[,;:.()"]/.test(p[end]!) && !here.some((u) => u.start === end)) end++;
      while (start < end && /\s/.test(p[start]!)) start++;
      while (end > start && /\s/.test(p[end - 1]!)) end--;
      if (free(start, end)) make(start, end, 'compares', {}, { doubts: ['a comparison in words, without a figure'], quoted: false });
    }

    // What a comparison or a majority rests on: figures before it in this sentence, or else those of the sentence before.
    for (const u of here) {
      if (u.operation !== 'compares' && u.operation !== 'majority') continue;
      const earlier = base.filter((b) => b.end <= u.start), later = base.filter((b) => b.start >= u.end);
      // "54%, still a majority" speaks of the figure right before it.
      const last = earlier.at(-1), direct = last && /^,? ?(?:(?:still|just|only|remaining|representing|making|which is|well|comfortably|far|that is|or) ?){0,3}$/.test(p.slice(last.end, u.start));
      const nearest = last && u.operation === 'compares' && !/\b(?:both|all|each|either|neither)\b/.test(p.slice(last.end, u.end));
      // An appositive spells out the majority before the sentence continues.
      const detail = u.operation === 'majority' && later[0] && /^\s*(?:\(|[,;] *(?:specifically|namely|that is) )\s*$/.test(p.slice(u.end, later[0].start));
      const list = detail ? [later[0]!] : direct || nearest ? [last] : earlier.length ? earlier : later.length ? later : previous;
      u.upstream = list.map((x) => `@${x.start}`);
    }
    uses.push(...here);
    if (base.length) previous = base; else if (!here.length) previous = [];
  });

  // Reading order, with stable names.
  const order = uses.map((u, i) => ({ u, note: notes[i]! })).sort((a, b) => a.u.start - b.u.start || a.u.end - b.u.end);
  order.forEach((o, i) => { o.u.id = `u${i + 1}`; o.note.useId = o.u.id; });
  const at = new Map(order.filter((o) => o.u.value !== null).map((o) => [`@${o.u.start}`, o.u.id]));
  for (const { u } of order) u.upstream = u.upstream.flatMap((x) => at.get(x) ?? []);
  return { kind: 'read', revision, text, statements, uses: order.map((o) => o.u), references, notes: order.map((o) => o.note) };
}

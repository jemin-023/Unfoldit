import type { ReadLine } from '../reading/page.ts';
import type { AgentPaper } from './paper.ts';
import type { Alias } from './types.ts';

type Kind = 'PHONE' | 'EMAIL' | 'UPI' | 'ID' | 'TEXT';
interface Span { kind: Kind; start: number; end: number }

const ASCII_DIGITS = /[\u0966-\u096f\u0ae6-\u0aef\u0660-\u0669\u06f0-\u06f9]/g;
const asciiDigits = (text: string) => text.replace(ASCII_DIGITS, (digit) => {
  const code = digit.charCodeAt(0);
  return String(code < 0x0966 ? code & 15 : (code & 15) - 6);
});
const TOKEN = /\[(?:PHONE|EMAIL|UPI|ID|TEXT)_\d+\]/g;
const ADDRESS = /[\p{L}\p{M}\p{N}._%+-]+[ \t]*@[ \t]*[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}.-]*[\p{L}\p{M}\p{N}])?/gu;
const PAN = /(?<![\p{L}\p{N}])[a-z]{5}[ \t-]*\d{4}[ \t-]*[a-z](?![\p{L}\p{N}])/giu;
const VEHICLE = /(?<![\p{L}\p{N}])(?:[a-z]{2}[ \t-]*\d{1,2}[ \t-]*[a-z]{1,3}[ \t-]*\d{4}|\d{2}[ \t-]*bh[ \t-]*\d{4}[ \t-]*[a-z]{1,2})(?![\p{L}\p{N}])/giu;
const MOBILE = /(?<!\d)(?:(?:\+91|0091|91)[ \t.-]*)?[6-9](?:[ \t.-]*\d){9}(?!\d|\.\d)/g;
const NUMBER_LABEL = /(?<![\p{L}\p{N}])(?:a\/?c|account|acct|card|aadhaar|aadhar|आधार|खाता|कार्ड|phone|mobile|tel(?:ephone)?|फ़ोन|फोन|मोबाइल)(?:[ \t]+(?:number|no\.?|नंबर|संख्या))?[ \t:.-]*((?:\+?\d|\(\d)(?:[\d \t()\u00a0\u202f.-]*\d)?)(?!\d)/giu;
const LONG_NUMBER = /(?<!\d)\d{8,}(?!\d)/g;
const GROUPED_NUMBER = /(?<!\d)\d{2,}(?:[ \t\u00a0\u202f-]+\d{2,}){1,5}(?!\d)/g;
const CASH = /(?:₹|\$|€|£|(?:rs\.?|inr|usd|eur|gbp|रु\.?)(?!\p{L}))[ \t]*[+-]?\d[\d,]*(?:\.\d+)?|[+-]?\d[\d,]*(?:\.\d+)?[ \t]*(?:rupees?|inr|usd|eur|gbp|रुपये|रुपए|रुपया)(?!\p{L})/giu;
const DATE = /(?<!\d)(?:\d{4}([-/.])\d{1,2}\1\d{1,2}|\d{1,2}([-/.])\d{1,2}\2(?:\d{4}|\d{2}))(?!\d)/g;
const DECIMAL = /(?<![\d.])[+-]?(?:\d{1,3}(?:,\d{2,3})+|\d+)\.\d+(?!\d)/g;

const rangeOf = (match: RegExpMatchArray, kind: Kind): Span => ({
  kind, start: match.index!, end: match.index! + match[0].length,
});
function masks(text: string): Span[] {
  const normalized = asciiDigits(text);
  const found: Span[] = [];
  const push = (span: Span) => { found.push(span); };
  for (const token of normalized.matchAll(TOKEN)) push(rangeOf(token, 'TEXT'));
  for (const address of normalized.matchAll(ADDRESS)) {
    push(rangeOf(address, address[0].split('@')[1]!.includes('.') ? 'EMAIL' : 'UPI'));
  }
  for (const id of normalized.matchAll(PAN)) push(rangeOf(id, 'ID'));
  for (const id of normalized.matchAll(VEHICLE)) push(rangeOf(id, 'ID'));
  for (const number of normalized.matchAll(NUMBER_LABEL)) {
    const value = number[1]!;
    if (value.replace(/\D/g, '').length < 8) continue;
    const label = number[0].slice(0, -value.length);
    const kind = /phone|mobile|tel|फ़ोन|फोन|मोबाइल/i.test(label) ? 'PHONE' : 'ID';
    const start = number.index! + label.length;
    push({ kind, start, end: start + value.length });
  }

  // Remove recognised monetary and date spans from the fallback scan without moving offsets.
  const fallback = normalized.replace(CASH, (match) => '~'.repeat(match.length)).replace(DATE, (match) => '~'.repeat(match.length));
  for (const phone of fallback.matchAll(MOBILE)) push(rangeOf(phone, 'PHONE'));
  const withoutDecimals = fallback.replace(DECIMAL, (match) => '~'.repeat(match.length));
  for (const number of withoutDecimals.matchAll(GROUPED_NUMBER)) {
    if (number[0].replace(/\D/g, '').length >= 8) push(rangeOf(number, 'ID'));
  }
  for (const number of withoutDecimals.matchAll(LONG_NUMBER)) push(rangeOf(number, 'ID'));
  const merged: Span[] = [];
  for (const span of found.sort((a, b) => a.start - b.start)) {
    const previous = merged.at(-1);
    if (previous && span.start < previous.end) previous.end = Math.max(previous.end, span.end);
    else merged.push(span);
  }
  return merged;
}

/** An instance belongs to one paper and its conversation. Its substitutions stay on device. */
export class Hider {
  readonly #tokens = new Map<string, string>();
  readonly #originals = new Map<string, string>();

  /** What was hidden once stays hidden, also where the word that gave it away is missing, as in an answer that is only tapped. */
  #known(text: string): string {
    let result = text;
    for (const [original, token] of this.#tokens) if (/\d{4}/.test(original.replace(/\D/g, ''))) result = result.split(original).join(token);
    return result;
  }

  hideText(text: string): string {
    let result = '';
    let position = 0;
    for (const { kind, start, end } of masks(text)) {
      const original = text.slice(start, end);
      let token = this.#tokens.get(original);
      if (token === undefined) {
        token = `[${kind}_${this.#tokens.size + 1}]`;
        this.#tokens.set(original, token);
        this.#originals.set(token, original);
      }
      result += this.#known(text.slice(position, start)) + token;
      position = end;
    }
    return result + this.#known(text.slice(position));
  }

  hidePaper(paper: AgentPaper, also: readonly Alias[]): AgentPaper {
    const hidden = new Set(also);
    const refs = new Map(paper.refs);
    const words = new Map<Alias, ReadLine>();
    let unread = paper.unread;
    const rows = paper.rows.flatMap((row) => {
      const cells = row.cells.flatMap((cell) => {
        if (hidden.has(cell.alias)) {
          refs.delete(cell.alias);
          if (cell.mark !== '▨') unread += 1;
          return [];
        }
        const text = this.hideText(cell.text);
        const line = paper.words.get(cell.alias);
        if (line) words.set(cell.alias, {
          ...line, text: line.text === null ? null : text, words: text === cell.text ? line.words : [], readings: [],
        });
        return [{ ...cell, text }];
      });
      return cells.length ? [{ ...row, cells }] : [];
    });
    return { ...paper, rows, refs, words, unread };
  }

  back(text: string): string {
    return text.replace(TOKEN, (token) => this.#originals.get(token) ?? token);
  }
}

import type { Fact } from './types.ts';
import { toLatinDigits } from '../reading/parse-value.ts';

const DIGIT_WORDS = 'zero|one|two|three|four|five|six|seven|eight|nine|शून्य|एक|दो|तीन|चार|पाँच|पांच|छह|सात|आठ|नौ';
const SPELLED = new RegExp(`(?:^|[^\\p{L}\\p{M}])(?:(?:${DIGIT_WORDS})[\\s,.-]+){3,}(?:${DIGIT_WORDS})(?![\\p{L}\\p{M}])`, 'iu');
const plain = (text: string) => toLatinDigits(text).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

/**
 * The only thing that can leave a run for the open web is one short question. It is refused if it holds a hidden value, an address,
 * a long number, digits as words, or anything that the Reader marked in this paper as a name, a number or an amount.
 * `issuerAllowed`: the user has read the exact words and said yes, so who issued the paper may be named.
 */
export function safeQuery(query: string, facts: readonly Fact[], issuer: string | null, issuerAllowed: boolean): string | null {
  const words = query.split(/\s+/).filter(Boolean).join(' ');
  if (!words || words.length > 300) return 'shape';
  const digits = toLatinDigits(words);
  if (/[@{}[\]<>]|https?:|www\./i.test(words) || /(?:\d[\s.,()+/-]*){5,}/.test(digits) || SPELLED.test(words)) return 'private-words';
  const asked = ` ${plain(words)} `;
  const own = issuer === null ? '' : plain(issuer);
  if (own && !issuerAllowed && asked.includes(` ${own} `)) return 'private-words';
  for (const fact of facts) {
    if (fact.from !== 'paper' && fact.from !== 'user') continue;
    const raw = plain(fact.raw);
    if (!raw || (own && raw === own)) continue;
    const parts = raw.split(' ');
    const long = /\d.*\d.*\d/.test(raw);
    if (fact.kind === 'name') {
      const known = own.split(' ');
      const found = parts.filter((part) => part.length > 2 && !known.includes(part) && asked.includes(` ${part} `));
      if (asked.includes(` ${raw} `) || found.length > 1) return 'private-words';
    } else if ((fact.kind === 'text' ? long || parts.length > 3 : fact.kind === 'identifier' ? raw.length > 2 : long) && asked.includes(` ${raw} `)) return 'private-words';
  }
  return null;
}

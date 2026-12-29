/** Search over whole words. Every sign of a Hindi word counts, so "वापस" does not find "वापसी". */

/** Letters, digits and combining marks belong to a word. The default setting would cut Hindi words at their vowel signs. */
export const TOKENIZER = "unicode61 remove_diacritics 0 categories 'L* N* Co Mn Mc'";

/** The same spelling may be stored in more than one way. Joiners change only how letters are drawn. */
export const spelled = (text: string): string => text.normalize('NFC').replace(/[\u200c\u200d\u0000]/g, '');

/** What was typed, as plain words. Nothing in it can act as a search command. Null when there is nothing to look for. */
export function literalQuery(text: string): string | null {
  const words = spelled(text).match(/[\p{L}\p{N}\p{Mn}\p{Mc}\p{Co}]+/gu);
  return words ? words.map((w) => `"${w}"`).join(' ') : null;
}

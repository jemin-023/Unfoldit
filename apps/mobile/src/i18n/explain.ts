/**
 * Turns a checked Level 2 explanation into sentences in English or Hindi.
 * Every limit stays right beside the rule it belongs to, and the paper's own words are always quoted unchanged.
 */
import type { Explained, Limit, LineRef, Move, Part } from '@unfoldit/core';
import { translate, type Key, type Language } from './index.ts';

const MOVE_KEYS: Record<Move, Key> = {
  must: 'ex.move.must',
  'must-not': 'ex.move.must-not',
  may: 'ex.move.may',
  deadline: 'ex.move.deadline',
  amount: 'ex.move.amount',
  definition: 'ex.move.definition',
  consequence: 'ex.move.consequence',
};

/** "Not allowed: the deposit is not refundable" would read as its opposite, so words that already say no are only called a rule. */
const SAYS_NOT = /\b(?:not|no|never|cannot|non-\w+)\b|नहीं|मना|वर्जित/iu;

const uniqueLines = (groups: readonly (readonly LineRef[])[]): LineRef[] => {
  const seen = new Set<LineRef>();
  const out: LineRef[] = [];
  for (const g of groups) {
    for (const id of g) {
      if (!seen.has(id)) { seen.add(id); out.push(id); }
    }
  }
  return out;
};

const partWords = (p: Part): string => (p.who && p.who.trim() ? `${p.who.trim()}: ${p.what.trim()}` : p.what.trim());
const sayLimit = (language: Language, l: Limit): string =>
  translate(language, l.kind === 'exception' ? 'ex.limit.exception' : 'ex.limit.condition', { words: l.words.trim() });

export function sayExplanation(language: Language, e: Explained): { text: string; lines: LineRef[] }[] {
  const used = new Set<number>();
  const out: { text: string; lines: LineRef[] }[] = [];

  for (let i = 0; i < e.parts.length; i += 1) {
    const part = e.parts[i]!;
    const attached = e.limits.filter((l, li) => {
      if (!l.of.includes(i)) return false;
      used.add(li);
      return true;
    });
    const sentences = [translate(language, part.move === 'must-not' && SAYS_NOT.test(part.what) ? 'ex.move.ruleNot' : MOVE_KEYS[part.move], { words: partWords(part) })];
    for (const l of attached) sentences.push(sayLimit(language, l));
    if (e.missing.includes('who') && (part.move === 'must' || part.move === 'must-not' || part.move === 'may') && !part.who && !SAYS_NOT.test(part.what)) {
      sentences.push(translate(language, 'ex.missingWho'));
    }
    out.push({
      text: sentences.join(' '),
      lines: uniqueLines([part.lines, ...attached.map((l) => l.lines)]),
    });
  }

  // Never drop a limit whose target index does not match a part.
  for (let li = 0; li < e.limits.length; li += 1) {
    if (used.has(li)) continue;
    const l = e.limits[li]!;
    out.push({ text: sayLimit(language, l), lines: uniqueLines([l.lines]) });
  }

  return out;
}

import { addDays, parseDate, type CivilDate } from '../values.ts';
import { weekday } from '../dates.ts';
import { parseValue } from '../reading/parse-value.ts';
import type { Fact, FactId, FieldKind } from './types.ts';

const squeeze = (text: string) => text.split(/\s+/).filter(Boolean).join(' ').toLowerCase();
const KINDS: readonly FieldKind[] = ['money', 'number', 'percent', 'date', 'time', 'duration', 'identifier', 'name', 'text'];

/**
 * Something the user said becomes a fact. The model only points at the words and says what they mean, and code works out the value.
 * A date is shown to the user before anything is saved with it, because only the user knows whether it was meant so.
 */
export function noteFromUser(input: unknown, said: readonly string[], today: CivilDate, id: FactId): { ok: true; fact: Fact } | { ok: false; why: string } {
  const { words, means } = (input ?? {}) as { words?: unknown; means?: Record<string, unknown> };
  if (typeof words !== 'string' || !words.trim() || words.length > 120 || !means || typeof means !== 'object') return { ok: false, why: 'shape' };
  if (!said.some((text) => squeeze(text).includes(squeeze(words)))) return { ok: false, why: 'not-said' };
  const fact = (kind: FieldKind, value: Fact['value'], doubts: string[] = []): { ok: true; fact: Fact } => ({
    ok: true, fact: { id, label: 'said by the person', kind, value, raw: words.trim(), at: [], standing: 'checked', doubts, from: 'user' },
  });
  const on = (date: CivilDate | null) => date ? fact('date', { type: 'date', value: date }, ['as-understood']) : { ok: false as const, why: 'shape' };
  const { weekday: day, inDays, date, value } = means;
  // The next such day. "Friday" on a Friday is a week from now, since today has its own word.
  if (typeof day === 'number' && Number.isInteger(day) && day >= 0 && day <= 6) return on(addDays(today, (day - weekday(today) + 6) % 7 + 1));
  if (typeof inDays === 'number' && Number.isInteger(inDays) && inDays >= 0 && inDays <= 3_650) return on(addDays(today, inDays));
  const read = (kind: FieldKind) => parseValue(kind, words.trim(), { order: null, before: '', after: '', today });
  if (typeof date === 'string') {
    const meant = parseDate(date), own = read('date');
    if (own.state === 'known' && own.value.type === 'date' && own.value.value !== meant) return { ok: false, why: 'other-date' };
    return on(meant);
  }
  if (typeof value === 'string' && KINDS.includes(value as FieldKind)) {
    const parsed = read(value as FieldKind);
    return parsed.state === 'known' ? fact(value as FieldKind, parsed.value, parsed.doubts) : { ok: false, why: 'number-without-source' };
  }
  return { ok: false, why: 'shape' };
}

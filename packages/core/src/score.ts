/** Compares what the linker said with what a person marked. It sees the marks; the linker never does. */
import { plain, type DraftResult } from './draft.ts';
import type { Link, Use } from './model.ts';
import { cmp, dec, type Decimal } from './values.ts';

export type Label = 'clear' | 'no-link' | 'group-missing' | 'unclear';
export interface Mark {
  start: number; end: number; text: string; label: Label;
  /** Each inner list is one acceptable set of claims. Usually one set with one claim. Empty unless clear. */
  supportSets: string[][];
}
export type Verdict = 'correct' | 'wrong' | 'not-sure' | 'no-link' | 'missing';
export interface Marked { mark: Mark; useId: string | null; verdict: Verdict; said: string[][] }
export interface DraftScore {
  marked: Marked[];
  /** Automatic links on text nobody marked, and second links on one mark. Each counts as a wrong link. */
  extra: { useId: string; text: string; start: number; reason: 'unmarked' | 'duplicate' }[];
  refused: string | null;
}

const WORD = /\b(?:(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|(?:a|one) hundred)(?= ?(?:per ?cent|percent|in |out of |%|points|minutes|pounds|rupees))/g;
/** Every number inside a mark, with its place. "One in five" is one number. */
export function numbersInMark(text: string): { at: number; value: Decimal | null }[] {
  const p = plain(text);
  const ratio = /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine) (?:in|out of)(?: every)? (?:\d+|two|three|four|five|six|seven|eight|nine|ten|twenty|a hundred)\b/.exec(p);
  if (ratio) return [{ at: ratio.index, value: null }];
  const digits = [...p.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => ({ at: m.index, value: dec(m[0].replaceAll(',', '')) }));
  return [...digits, ...[...p.matchAll(WORD)].map((m) => ({ at: m.index, value: null }))].sort((a, b) => a.at - b.at);
}

const claimsOf = (l: Link) => l.supportSets.map((s) => s.map((x) => x.claimId).sort());
const isAutomatic = (l: Link) => l.status === 'automatic';

export function scoreDraft(draft: DraftResult, links: readonly Link[], marks: readonly Mark[]): DraftScore {
  for (const m of marks) if (numbersInMark(m.text).length > 1) throw new RangeError(`split this mark, it holds two numbers: "${m.text}"`);
  if (draft.kind === 'refused') return { marked: marks.map((mark) => ({ mark, useId: null, verdict: 'missing', said: [] })), extra: [], refused: draft.reason };
  const uses = draft.uses, linkOf = new Map(links.map((l) => [l.useId, l]));
  const sentence = (at: number) => draft.statements.findIndex((s) => at >= s.start && at < s.end);

  const pairs: { m: number; u: number; strength: number }[] = [];
  marks.forEach((mark, m) => {
    const n = numbersInMark(mark.text)[0];
    uses.forEach((use: Use, u) => {
      if (n) {
        const value = use.value ?? use.threshold;
        if (use.numberAt === mark.start + n.at && (n.value === null || (value !== null && cmp(n.value, value) === 0))) pairs.push({ m, u, strength: Infinity });
      } else if (use.numberAt === null && sentence(mark.start) === sentence(use.start)) {
        const shared = Math.min(mark.end, use.end) - Math.max(mark.start, use.start), shorter = Math.min(mark.end - mark.start, use.end - use.start);
        if (shared * 2 >= shorter && shared > 0) pairs.push({ m, u, strength: shared / shorter });
      }
    });
  });
  const used = new Set<number>(), taken = new Map<number, number>(), close = new Set(pairs.map((x) => x.u));
  for (const { m, u } of pairs.sort((a, b) => b.strength - a.strength || a.m - b.m || a.u - b.u)) if (!taken.has(m) && !used.has(u)) { taken.set(m, u); used.add(u); }

  const marked = marks.map((mark, m): Marked => {
    const use = taken.has(m) ? uses[taken.get(m)!]! : undefined, link = use && linkOf.get(use.id);
    if (!use || !link) return { mark, useId: null, verdict: 'missing', said: [] };
    const said = claimsOf(link), row = (verdict: Verdict): Marked => ({ mark, useId: use.id, verdict, said });
    if (link.status === 'no-link') return row('no-link');
    if (!isAutomatic(link)) return row('not-sure');
    const allowed = mark.supportSets.map((s) => [...s].sort().join('|'));
    return row(mark.label === 'clear' && said.length > 0 && said.every((s) => allowed.includes(s.join('|'))) ? 'correct' : 'wrong');
  });
  const extra = uses.flatMap((use, u) => {
    const link = linkOf.get(use.id);
    return !used.has(u) && link && isAutomatic(link) ? [{ useId: use.id, text: use.expectedText, start: use.start, reason: close.has(u) ? ('duplicate' as const) : ('unmarked' as const) }] : [];
  });
  // Two links for one use can only come from a broken linker, and must not pass quietly.
  const seen = new Set<string>();
  for (const l of links) { if (seen.has(l.useId) && isAutomatic(l)) { const use = uses.find((x) => x.id === l.useId); extra.push({ useId: l.useId, text: use?.expectedText ?? '', start: use?.start ?? 0, reason: 'duplicate' }); } seen.add(l.useId); }
  return { marked, extra, refused: null };
}

export interface Check { name: string; value: string; bar: string; ok: boolean }
export interface Report { table: Record<Label, Record<Verdict, number>>; extra: number; refused: number; checks: Check[]; enough: boolean; passed: boolean }

/** The bar was fixed before any unseen draft existed. Percentages use the real count and are never rounded up. */
export function report(scores: readonly DraftScore[]): Report {
  const row = (): Record<Verdict, number> => ({ correct: 0, wrong: 0, 'not-sure': 0, 'no-link': 0, missing: 0 });
  const table: Report['table'] = { clear: row(), 'no-link': row(), 'group-missing': row(), unclear: row() };
  for (const s of scores) for (const m of s.marked) table[m.mark.label][m.verdict] += 1;
  const total = (l: Label) => Object.values(table[l]).reduce((a, b) => a + b, 0);
  const extra = scores.reduce((t, s) => t + s.extra.length, 0), clear = total('clear'), missingGroup = total('group-missing'), unclear = missingGroup + total('unclear');
  const wrong = extra + Object.values(table).reduce((t, r) => t + r.wrong, 0);
  const dismissed = (l: Label) => table[l]['no-link'] + table[l].missing;
  const share = (n: number) => (clear ? `${n} of ${clear} (${Math.floor((n * 1000) / clear) / 10}%)` : 'no clear uses');
  const size: Check[] = [
    { name: 'Drafts', value: String(scores.length), bar: 'at least 8', ok: scores.length >= 8 },
    { name: 'Clear uses', value: String(clear), bar: 'at least 20', ok: clear >= 20 },
    { name: '"No link" uses', value: String(total('no-link')), bar: 'at least 12', ok: total('no-link') >= 12 },
    { name: 'Unclear uses', value: String(unclear), bar: 'at least 8', ok: unclear >= 8 },
    { name: 'Unclear, group missing', value: String(missingGroup), bar: 'at least 4', ok: missingGroup >= 4 },
  ];
  const quality: Check[] = [
    { name: 'Wrong automatic links', value: String(wrong), bar: '0', ok: wrong === 0 },
    { name: 'Clear uses linked to the exact claim', value: share(table.clear.correct), bar: 'at least 70%', ok: clear > 0 && table.clear.correct * 100 >= clear * 70 },
    { name: 'Clear uses called "no link"', value: share(table.clear['no-link']), bar: 'at most 10%', ok: table.clear['no-link'] * 100 <= clear * 10 },
    { name: 'Group missing, but dismissed', value: String(dismissed('group-missing')), bar: '0', ok: dismissed('group-missing') === 0 },
    { name: 'Other unclear uses dismissed', value: String(dismissed('unclear')), bar: 'at most 1', ok: dismissed('unclear') <= 1 },
  ];
  const enough = size.every((c) => c.ok);
  return { table, extra, refused: scores.filter((s) => s.refused).length, checks: [...size, ...quality], enough, passed: enough && quality.every((c) => c.ok) };
}

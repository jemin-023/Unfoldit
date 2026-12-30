/** The dates of a paper and of its plan in one order. It only sorts and counts: every date comes from a line of the paper, a step of the plan or the calendar. */
import { WEEKENDS } from './dates.ts';
import { timeline, type PlanStep } from './plan.ts';
import type { ReadClaim } from './reading/claims.ts';
import type { Finding } from './reading/checks.ts';
import type { LineRef } from './reading/page.ts';
import type { CivilDate } from './values.ts';

export interface DateRow {
  date: CivilDate;
  kind: 'paper' | 'official' | 'start' | 'own' | 'today';
  /** The name the paper gives this date, if it gives one. */
  words: string | null;
  step: Pick<PlanStep, 'key' | 'params'> | null;
  line: LineRef | null;
  /** From today. Below zero is over. */
  days: number;
  /** How far the row stands from the one above: 0 the same day, 1 up to a month, 2 up to half a year, 3 more. */
  space: 0 | 1 | 2 | 3;
  /** The weekday written beside it belongs to another date. */
  doubt: boolean;
}
export const daysBetween = (a: CivilDate, b: CivilDate): number => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
const ORDER = { today: 0, paper: 1, own: 2, start: 3, official: 4 } as const;

export function dateLine(i: { claims: readonly ReadClaim[]; findings: readonly Finding[]; steps: readonly PlanStep[]; facts: Readonly<Record<string, CivilDate>>; today: CivilDate }): { rows: DateRow[]; unread: LineRef[] } {
  const rows: Omit<DateRow, 'days' | 'space'>[] = [{ date: i.today, kind: 'today', words: null, step: null, line: null, doubt: false }], unread: LineRef[] = [], seen = new Set<string>();
  const wrong = i.findings.flatMap((f) => (f.kind === 'weekday-mismatch' ? f.lines.map((l) => `${l} ${f.date}`) : []));
  for (const c of i.claims) {
    if (c.kind !== 'date') continue;
    const line = c.lines[0] ?? null;
    if (c.value.state !== 'known' || c.value.value.type !== 'date') { if (line && !unread.includes(line)) unread.push(line); continue; }
    const date = c.value.value.value, key = `${line} ${date}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({ date, kind: 'paper', words: c.label.state === 'known' ? c.label.value : null, step: null, line, doubt: c.lines.some((l) => wrong.includes(`${l} ${date}`)) });
  }
  const times = timeline(i.steps, i.facts, i.today, WEEKENDS);
  for (const s of i.steps) {
    if (s.state !== 'open') continue;
    const t = times.get(s.id)!, step = { key: s.key, params: s.params };
    for (const [kind, date] of [['official', t.official], ['start', t.startBy === t.official ? null : t.startBy], ['own', s.target]] as const) if (date) rows.push({ date, kind, words: null, step, line: null, doubt: false });
  }
  rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : ORDER[a.kind] - ORDER[b.kind]));
  return { unread, rows: rows.map((r, n) => { const gap = n ? daysBetween(rows[n - 1]!.date, r.date) : 0; return { ...r, days: daysBetween(i.today, r.date), space: gap === 0 ? 0 : gap <= 31 ? 1 : gap <= 183 ? 2 : 3 }; }) };
}

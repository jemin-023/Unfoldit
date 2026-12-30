/**
 * Steps of a plan and their three dates, kept apart: the official last day, the latest safe day to start, and the user's own day.
 * A date moves only when a checked source moves it. The user's own day never moves by itself.
 */
import type { Turn } from './case-view.ts';
import { addWorkingDays, INDIA, type WorkCalendar, type Zone } from './dates.ts';
import { addDays, type CivilDate } from './values.ts';

export type Owner = 'you' | 'office';
/** What it takes to call a step done. */
export type Proof = 'own-mark' | 'proof-of-sending' | 'answer';
export interface SourceRef { id: string; line: number | null; version: string; madeUp: boolean }
export type Due =
  /** `source: null`: typed by the user. */
  | { kind: 'fixed'; date: CivilDate; zone: Zone; source: SourceRef | null }
  /** Counted from a day the user has to give, such as the day a decision reached them. */
  | { kind: 'after'; fact: string; days: number; working: boolean; zone: Zone; source: SourceRef | null }
  | { kind: 'none' };
export interface StepSpec {
  id: string; key: string; params: Record<string, string>; owner: Owner; proof: Proof; due: Due;
  /** Working days needed. Null: nobody knows how long it takes. */
  lead: number | null;
  /** Steps that have to be finished first. */
  after: string[];
}
export type StepState = 'open' | 'done' | 'stopped' | 'wrong-date' | 'source-gone';
export interface PlanStep extends StepSpec { state: StepState; target: CivilDate | null; movedFrom: CivilDate | null }
export interface Timing {
  official: CivilDate | null; startBy: CivilDate | null; unknownWait: boolean;
  status: 'open' | 'today' | 'late-start' | 'passed' | 'no-date' | 'needs-receipt-date';
  targetTooLate: boolean;
}

const officialOf = (s: StepSpec, facts: Readonly<Record<string, CivilDate>>, cal: WorkCalendar): CivilDate | null => {
  if (s.due.kind === 'fixed') return s.due.date;
  if (s.due.kind !== 'after' || !facts[s.due.fact]) return null;
  return s.due.working ? addWorkingDays(facts[s.due.fact]!, s.due.days, cal) : addDays(facts[s.due.fact]!, s.due.days);
};
const earliest = (dates: (CivilDate | null)[]): CivilDate | null => dates.reduce<CivilDate | null>((a, b) => (b && (!a || b < a) ? b : a), null);

export function timeline(steps: readonly PlanStep[], facts: Readonly<Record<string, CivilDate>>, today: CivilDate, cal: WorkCalendar): Map<string, Timing> {
  const byId = new Map(steps.map((s) => [s.id, s]));
  const next = new Map(steps.map((s) => [s.id, steps.filter((x) => x.after.includes(s.id))]));
  const official = new Map(steps.map((s) => [s.id, officialOf(s, facts, cal)]));
  /** A step that is over holds nothing back any more. */
  const live = (s: PlanStep) => s.state === 'open' && !((official.get(s.id) ?? today) < today);
  const reaches = (from: string, to: string, seen: Set<string>): boolean => next.get(from)!.some((x) => x.id === to || (!seen.has(x.id) && (seen.add(x.id), reaches(x.id, to, seen))));
  const loops = new Set(steps.filter((s) => reaches(s.id, s.id, new Set())).map((s) => s.id));
  const starts = new Map<string, CivilDate | null>();
  const startBy = (s: PlanStep): CivilDate | null => {
    if (starts.has(s.id)) return starts.get(s.id)!;
    const bound = earliest([official.get(s.id)!, ...next.get(s.id)!.filter((x) => live(x) && !loops.has(x.id)).map(startBy)]);
    const at = loops.has(s.id) || !bound ? null : s.lead ? addWorkingDays(bound, -s.lead, cal) : bound;
    starts.set(s.id, at);
    return at;
  };
  /** Unknown along the whole chain: before it, and after it. */
  const unknown = (s: PlanStep, way: (x: PlanStep) => PlanStep[], seen: Set<string>): boolean => s.lead === null || way(s).some((x) => !seen.has(x.id) && (seen.add(x.id), unknown(x, way, seen)));
  // A step that is done was waited for already.
  const before = (s: PlanStep) => s.after.flatMap((id) => byId.get(id) ?? []).filter((x) => x.state !== 'done');
  return new Map(steps.map((s) => {
    const day = loops.has(s.id) ? null : official.get(s.id)!, start = startBy(s), last = day ?? start;
    const status: Timing['status'] = day && day < today ? 'passed' : day === today ? 'today' : start && start < today ? 'late-start'
      : !last ? (s.due.kind === 'after' && !loops.has(s.id) ? 'needs-receipt-date' : 'no-date') : 'open';
    return [s.id, { official: day, startBy: start, unknownWait: s.state !== 'done' && (unknown(s, before, new Set()) || unknown(s, (x) => next.get(x.id)!.filter(live), new Set())), status, targetTooLate: !!(s.target && (start ?? day) && s.target > (start ?? day)!) }];
  }));
}

const fixed = (d: Due): CivilDate | null => (d.kind === 'fixed' ? d.date : null);
/** Takes what the sources say now into a saved plan. A new step is offered to the user, never added by itself. */
export function mergePlan(saved: readonly PlanStep[], proposed: readonly StepSpec[]): { steps: PlanStep[]; offered: StepSpec[]; moved: string[] } {
  const now = new Map(proposed.map((s) => [s.id, s])), moved: string[] = [];
  const steps = saved.map((old): PlanStep => {
    // What no rule proposes is not the sources' to take away.
    if (old.key === 'own' || (old.key === 'practice' && !now.has(old.id))) return old;
    const spec = now.get(old.id);
    if (!spec) return { ...old, due: { kind: 'none' }, state: 'source-gone' };
    const was = fixed(old.due), is = fixed(spec.due), changed = !!was && !!is && was !== is;
    if (changed) moved.push(old.id);
    const state = old.state === 'source-gone' || (old.state === 'wrong-date' && changed) ? 'open' : old.state;
    return { ...spec, state, target: old.target, movedFrom: changed ? was : old.movedFrom };
  });
  const known = new Set(saved.map((s) => s.id));
  return { steps, offered: proposed.filter((s) => !known.has(s.id)), moved };
}

export interface Deadline { last: CivilDate; percents: string[]; conditional: boolean }
/** The last day for each share of the refund, from the days on which the answer changes. */
export function duDeadlines(turns: readonly Turn[]): Deadline[] {
  return turns.slice(0, -1).flatMap((turn, i) => {
    const best = [...turn.percents].sort((a, b) => Number(b) - Number(a))[0], last = addDays(turns[i + 1]!.date as CivilDate, -1);
    return best && Number(best) > 0 && last ? [{ last, percents: [best], conditional: turn.percents.length > 1 }] : [];
  });
}
/** The DU example: get the list where it matters, and withdraw in time. One working day to hand it in is an estimate. */
export function duPlan(turns: readonly Turn[], asksCoverage: boolean, source: (last: CivilDate) => SourceRef): StepSpec[] {
  const withdraw = duDeadlines(turns).map((x): StepSpec => ({
    id: `withdraw-${x.percents[0]}${x.conditional ? '-covered' : ''}`, key: x.conditional ? 'withdraw-covered' : 'withdraw', params: { percent: x.percents[0]! }, owner: 'you', proof: 'own-mark',
    due: { kind: 'fixed', date: x.last, zone: INDIA, source: source(x.last) }, lead: 1, after: x.conditional && asksCoverage ? ['ask-coverage'] : [],
  }));
  return asksCoverage ? [
    { id: 'send-question', key: 'send-question', params: {}, owner: 'you', proof: 'proof-of-sending', due: { kind: 'none' }, lead: 1, after: [] },
    { id: 'ask-coverage', key: 'ask-coverage', params: {}, owner: 'office', proof: 'answer', due: { kind: 'none' }, lead: null, after: ['send-question'] },
    ...withdraw,
  ] : withdraw;
}

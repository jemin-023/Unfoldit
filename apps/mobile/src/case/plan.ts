/** The plan of a case: what the rules propose, what the user keeps, and what an answer or a rejection changes. */
import {
  addDays, duCase, duPlan, INDIA, isStale, mergePlan, timeline, WEEKENDS, whenAnswerChanges, type CivilDate, type DuView, type Handoff, type PlanStep, type ReadClaim, type Reply, type StepSpec, type Timing,
} from '@unfoldit/core';
import type { OpenCase, Vault } from '@unfoldit/store';
import { askedNow, duInput, factsOf } from './build.ts';
import { noticesFor, page } from './example.ts';

/** The days the DU answer changes on. Far enough either way to hold every notice and every update of one admission. */
const FROM = '2026-11-25', TO = '2027-03-31';

export function proposePlan(c: OpenCase): StepSpec[] {
  if (c.kind !== 'du' || c.form === 'document') return [];
  const f = factsOf(c), view = c.evaluation.result as DuView;
  const { withdrawalDate: _, ...input } = duInput({ ...f, date: view.withdrawalDate, coverage: 'not-answered' }, askedNow(c));
  const turns = whenAnswerChanges({ ...input, checkedOn: view.asOf }, FROM, TO);
  const notices = [...noticesFor(f.covered), ...f.moved];
  /** The newest notice whose last date of admission gives this day, directly or fifteen days on. */
  const source = (last: CivilDate) => {
    const notice = notices.filter((n) => { const v = n.fields['lastAdmissionDate']?.value.value; return typeof v === 'string' && (v === last || addDays(v as CivilDate, 15) === last); }).sort((a, b) => (a.issued < b.issued ? 1 : -1))[0];
    const id = notice?.id ?? '', moved = f.moved.find((n) => n.id === id);
    const line = moved ? 2 : id ? (page(id, f.covered).fields['lastAdmissionDate']?.[0] ?? null) : null;
    return { id, line, version: c.evaluation.sourceVersions[id] ?? '', madeUp: !!moved?.madeUp };
  };
  return duPlan(turns, turns.some((x) => x.question), source);
}
/** Kept here so that a check of the whole case is not needed to know whether a plan can be made. */
export const canPlan = (c: OpenCase): boolean => proposePlan(c).length > 0 && duCase(duInput(factsOf(c), askedNow(c))).status !== 'refused';

const fresh = (s: StepSpec): PlanStep => ({ ...s, state: 'open', target: null, movedFrom: null });
/** "Make a plan": what the rules propose becomes the user's plan. */
export async function savePlanOf(vault: Vault, c: OpenCase): Promise<void> { await vault.savePlan(c.id, proposePlan(c).map(fresh)); }
export async function addStep(vault: Vault, caseId: string, step: StepSpec): Promise<void> { await vault.savePlan(caseId, [...(await vault.plan(caseId)).steps, fresh(step)]); }

/** Takes what the sources say now into a saved DU plan. New steps are only offered. */
export async function syncPlan(vault: Vault, c: OpenCase): Promise<{ moved: string[]; offered: StepSpec[] }> {
  const { steps } = await vault.plan(c.id);
  if (c.kind !== 'du' || !steps.length) return { moved: [], offered: [] };
  const r = mergePlan(steps, proposePlan(c));
  if (JSON.stringify(r.steps) !== JSON.stringify(steps)) await vault.savePlan(c.id, r.steps);
  return { moved: r.moved, offered: r.offered };
}
/** After updates were taken in: every saved plan is brought up to date. */
export async function refreshPlans(vault: Vault): Promise<void> {
  for (const plan of await vault.allPlans()) { const c = await vault.openCase(plan.caseId); if (c) await syncPlan(vault, c); }
}

/** A step of the user's own. Its words and date are theirs, so no update ever changes it. */
export function ownStep(id: string, words: string, when: { date: CivilDate } | { days: number; fact: string }, lead: number, source: { id: string; line: number | null } | null = null): StepSpec {
  const from = source && { ...source, version: '', madeUp: false };
  return {
    id, key: 'own', params: { words }, owner: 'you', proof: 'own-mark', lead, after: [],
    due: 'date' in when ? { kind: 'fixed', date: when.date, zone: '', source: from } : { kind: 'after', fact: when.fact, days: when.days, working: false, zone: '', source: from },
  };
}

/** A date that was read from a paper, as a step. A date that is not certain makes none. */
export function claimStep(id: string, claim: Pick<ReadClaim, 'kind' | 'value'>, words: string, source: { id: string; line: number | null } | null): StepSpec | null {
  const v = claim.value;
  return v.state === 'known' && v.value.type === 'date' ? ownStep(id, words, { date: v.value.value }, 0, source) : null;
}

/** A made-up deadline counted from today, so that the plan can be tried when the real dates are over. */
export function practiceSteps(today: CivilDate): StepSpec[] {
  return [{ id: 'practice', key: 'practice', params: {}, owner: 'you', proof: 'own-mark', lead: 2, after: [], due: { kind: 'fixed', date: addDays(today, 10)!, zone: INDIA, source: { id: 'practice', line: null, version: '1', madeUp: true } } }];
}
export function moveStep(steps: readonly PlanStep[], id: string, days: number): PlanStep[] {
  const proposed = steps.map((s): StepSpec => {
    const { state: _, target: __, movedFrom: ___, ...spec } = s;
    return s.id === id && spec.due.kind === 'fixed' ? { ...spec, due: { ...spec.due, date: addDays(spec.due.date, days)! } } : spec;
  });
  return mergePlan(steps, proposed).steps;
}

/** The user says it went. That proves sending and nothing more. */
export async function onSent(vault: Vault, caseId: string, handoffId: string): Promise<void> {
  for (const s of (await vault.plan(caseId)).steps) if (s.proof === 'proof-of-sending' && s.state === 'open') await vault.setStep(caseId, s.id, { state: 'done', doneBy: handoffId });
}
/** Only a full answer finishes a step that waits for one. A rejection or a return opens what was done again. */
export async function onReply(vault: Vault, reply: Reply): Promise<void> {
  const again = reply.label === 'rejected' || reply.label === 'returned';
  for (const s of (await vault.plan(reply.caseId)).steps) {
    if (again && s.proof !== 'own-mark' && s.state === 'done') await vault.setStep(reply.caseId, s.id, { state: 'open' });
    else if (reply.label === 'answered' && s.proof === 'answer' && s.state === 'open') await vault.setStep(reply.caseId, s.id, { state: 'done', doneBy: reply.about });
  }
  if (again) await vault.achieveGoal(reply.caseId, false);
}

export interface NextStep { caseId: string; step: PlanStep; timing: Timing }
/** The nearest open step of all plans, by the user's day, else the latest start, else the official one. */
export async function nextStep(vault: Vault, today: CivilDate): Promise<NextStep | null> {
  let best: (NextStep & { at: string }) | null = null;
  for (const plan of await vault.allPlans()) {
    if (plan.achievedAt) continue;
    const times = timeline(plan.steps, plan.facts, today, WEEKENDS);
    for (const step of plan.steps) {
      const timing = times.get(step.id)!, at = step.target ?? timing.startBy ?? timing.official;
      if (step.state === 'open' && timing.status !== 'passed' && at && (!best || at < best.at)) best = { caseId: plan.caseId, step, timing, at };
    }
  }
  return best && { caseId: best.caseId, step: best.step, timing: best.timing };
}

/** Drafts that were given to another app: those the user has said nothing about, and the cases whose papers changed since. */
export async function handoffNews(vault: Vault): Promise<{ waiting: Handoff[]; stale: string[] }> {
  const stale: string[] = [];
  for (const { id } of await vault.listCases()) {
    const handoffs = await vault.handoffs(id);
    if (!handoffs.length) continue;
    const c = await vault.openCase(id);
    if (c && handoffs.some((h) => isStale(h, c.evaluation.sourceVersions))) stale.push(id);
  }
  return { waiting: await vault.waitingHandoffs(), stale };
}

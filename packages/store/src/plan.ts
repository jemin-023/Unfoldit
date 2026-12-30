/** The user's plan for a case: steps with their own day, the facts some dates count from, and whether the goal is reached. Changing it makes no new version of the case. */
import type { CivilDate, PlanStep, StepSpec } from '@unfoldit/core';
import type { Db } from './db.ts';

export interface SavedPlan { steps: PlanStep[]; facts: Record<string, CivilDate>; achievedAt: string | null }
export type StepPatch = Partial<Pick<PlanStep, 'state' | 'target'>> & { doneBy?: string | null };
interface RawStep { spec: string; state: PlanStep['state']; target: CivilDate | null; movedFrom: CivilDate | null }

export async function readPlan(db: Db, caseId: string): Promise<SavedPlan> {
  const steps = await db.all<RawStep & Record<string, never>>('SELECT spec, state, target, moved_from AS movedFrom FROM plan_step WHERE case_id = ? ORDER BY position', caseId);
  const facts = await db.all<{ name: string; date: CivilDate }>('SELECT name, date FROM plan_fact WHERE case_id = ? ORDER BY name', caseId);
  const goal = await db.all<{ at: string }>('SELECT achieved_at AS at FROM plan_goal WHERE case_id = ?', caseId);
  return { steps: steps.map((r) => ({ ...(JSON.parse(r.spec) as StepSpec), state: r.state, target: r.target, movedFrom: r.movedFrom })), facts: Object.fromEntries(facts.map((f) => [f.name, f.date])), achievedAt: goal[0]?.at ?? null };
}
export async function writePlan(tx: Db, caseId: string, steps: readonly PlanStep[], at: string): Promise<void> {
  const by = new Map((await tx.all<{ id: string; by_: string | null }>('SELECT id, done_by AS by_ FROM plan_step WHERE case_id = ?', caseId)).map((r) => [r.id, r.by_]));
  await tx.run('DELETE FROM plan_step WHERE case_id = ?', caseId);
  for (const [position, { state, target, movedFrom, ...spec }] of steps.entries()) {
    await tx.run('INSERT INTO plan_step (case_id, id, position, spec, state, target, moved_from, done_by, updated_at) VALUES (?,?,?,?,?,?,?,?,?)', caseId, spec.id, position, JSON.stringify(spec), state, target, movedFrom, state === 'done' ? (by.get(spec.id) ?? null) : null, at);
  }
}
export async function patchStep(tx: Db, caseId: string, stepId: string, patch: StepPatch, at: string): Promise<boolean> {
  const old = (await tx.all<{ state: string; target: string | null; by_: string | null }>('SELECT state, target, done_by AS by_ FROM plan_step WHERE case_id = ? AND id = ?', caseId, stepId))[0];
  if (!old) return false;
  const state = patch.state ?? old.state, by = state !== 'done' ? null : patch.doneBy !== undefined ? patch.doneBy : old.by_;
  await tx.run('UPDATE plan_step SET state = ?, target = ?, done_by = ?, updated_at = ? WHERE case_id = ? AND id = ?', state, patch.target !== undefined ? patch.target : old.target, by, at, caseId, stepId);
  return true;
}

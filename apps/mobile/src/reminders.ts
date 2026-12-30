/** Gives the phone the times to remind at. Only a number and a time leave the vault, and one sentence that names nothing. */
import { remindersFor, timeline, WEEKENDS, type CivilDate } from '@unfoldit/core';
import type { Vault } from '@unfoldit/store';

export interface Alarms { setReminders: (list: { id: string; at: string; notAfter: number | null }[], words: string) => void }
const two = (n: number) => String(n).padStart(2, '0');
/** The day and time on this phone's own clock. */
export const clockNow = (now: Date): { date: CivilDate; time: string } => ({ date: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}` as CivilDate, time: `${two(now.getHours())}:${two(now.getMinutes())}` });

export async function syncReminders(vault: Vault, alarms: Alarms, words: string, now: Date): Promise<void> {
  const at = new Map<string, number | null>(), today = clockNow(now);
  for (const plan of await vault.allPlans()) {
    if (plan.achievedAt) continue;
    for (const r of remindersFor(plan.steps, timeline(plan.steps, plan.facts, today.date, WEEKENDS), today)) {
      const by = at.get(r.local) ?? null;
      at.set(r.local, by === null ? r.notAfter : r.notAfter === null ? by : Math.min(by, r.notAfter));
    }
  }
  const list = [...at.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([local, notAfter], i) => ({ id: String(i + 1), at: local, notAfter }));
  alarms.setReminders(list, words);
}

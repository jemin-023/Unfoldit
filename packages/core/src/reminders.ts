/** Which reminders a plan needs, and when the one follow-up is due. Nothing here knows about a phone. */
import { addWorkingDays, endOfDay, INDIA, type WorkCalendar } from './dates.ts';
import type { PlanStep, Timing } from './plan.ts';
import { addDays, daysBetween, type CivilDate } from './values.ts';

export type ReminderKind = 'planned' | 'latest-start' | 'day-before' | 'check-after';
export interface Reminder {
  /** The day and time on the phone's own clock. */
  local: string;
  /** Milliseconds. It must have come by then, wherever the phone is. */
  notAfter: number | null;
  steps: { id: string; kind: ReminderKind }[];
}
const AT = '09:00', MARGIN = 6 * 3_600_000;

export function remindersFor(steps: readonly PlanStep[], timings: ReadonlyMap<string, Timing>, now: { date: CivilDate; time: string }): Reminder[] {
  const days = new Map<string, Reminder>();
  const put = (date: CivilDate | null, id: string, kind: ReminderKind, notAfter: number | null) => {
    if (!date || date < now.date || (date === now.date && now.time >= AT)) return;
    const r = days.get(date) ?? { local: `${date}T${AT}`, notAfter: null, steps: [] };
    if (notAfter !== null) r.notAfter = r.notAfter === null ? notAfter : Math.min(r.notAfter, notAfter);
    r.steps.push({ id, kind });
    days.set(date, r);
  };
  for (const s of steps) {
    const t = timings.get(s.id);
    if (!t || s.state !== 'open' || t.status === 'passed' || t.status === 'needs-receipt-date') continue;
    // A step without a date of its own takes its latest start from the steps after it, and those count in India.
    const last = t.official ?? t.startBy, end = last ? endOfDay(last, s.due.kind === 'none' ? INDIA : s.due.zone) : null, by = end === null ? null : end - MARGIN;
    put(s.target, s.id, 'planned', s.target && last && s.target <= last ? by : null);
    put(t.startBy, s.id, 'latest-start', by);
    if (t.official) { put(addDays(t.official, -1), s.id, 'day-before', by); put(addDays(t.official, 1), s.id, 'check-after', null); }
  }
  return [...days.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, r]) => r);
}

/** Five working days after sending, or half the time that was left, whichever comes first. */
export function followUpOn(sent: CivilDate, deadline: CivilDate | null, cal: WorkCalendar): CivilDate {
  const working = addWorkingDays(sent, 5, cal) ?? sent, half = deadline ? addDays(sent, Math.max(0, Math.floor(daysBetween(sent, deadline) / 2))) : null;
  return half && half < working ? half : working;
}
export function followUpDue(x: { sent: CivilDate; deadline: CivilDate | null; today: CivilDate; resolved: boolean; cancelled: boolean; made: number }, cal: WorkCalendar): CivilDate | null {
  return x.resolved || x.cancelled || x.made >= 1 || (x.deadline && x.deadline < x.today) ? null : followUpOn(x.sent, x.deadline, cal);
}

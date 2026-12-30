/** Working days and the end of a day in the place where a deadline counts. Dates are civil dates; instants are only made here. */
import { addDays, type CivilDate } from './values.ts';

export interface WorkCalendar { id: string; /** 0 is Sunday. */ weekend: readonly number[]; holidays: readonly CivilDate[] }
/** Monday to Friday. No list of official holidays has been checked, so none is assumed. */
export const WEEKENDS: WorkCalendar = { id: 'weekends-1', weekend: [0, 6], holidays: [] };
export const weekday = (d: CivilDate): number => new Date(`${d}T00:00:00Z`).getUTCDay();
export const isWorkingDay = (d: CivilDate, cal: WorkCalendar): boolean => !cal.weekend.includes(weekday(d)) && !cal.holidays.includes(d);

/** `n` working days after the date, or before it when `n` is negative. Null when the calendar has no working day to give. */
export function addWorkingDays(d: CivilDate, n: number, cal: WorkCalendar): CivilDate | null {
  const step = n < 0 ? -1 : 1;
  let day: CivilDate | null = d, left = Math.abs(n);
  for (let tries = 0; left > 0; tries++) {
    if (tries > 3660 || !(day = addDays(day, step))) return null;
    if (isWorkingDay(day, cal)) left--;
  }
  return day;
}

export type Zone = string;
export const INDIA: Zone = 'Asia/Kolkata';
/** Minutes ahead of world time. Only zones without summer time belong here. */
const OFFSETS: Readonly<Record<string, number>> = { [INDIA]: 330 };
/** The last moment of the day in that zone, in milliseconds. Null for a zone that is not known. */
export function endOfDay(d: CivilDate, zone: Zone): number | null {
  const offset = Object.hasOwn(OFFSETS, zone) ? OFFSETS[zone]! : null;
  return offset === null ? null : Date.parse(`${d}T23:59:59.999Z`) - offset * 60_000;
}

/** The phone's side of checking while the app is closed. The worker itself is Kotlin. It fetches and never decides what an update means. */
import type { CheckResult } from './updates-core.ts';

export interface Box { read: (bundle: string) => Promise<Record<string, string> | null>; clear: (bundle: string) => Promise<void> }
interface Source { takeInbox: (bundle: string, read: () => Promise<Record<string, string> | null>) => Promise<CheckResult | null>; receive: (bundle: string) => Promise<CheckResult> }

/** Takes in what the worker left. Whatever is wrong with it, it is cleared and the normal check is made instead. Null when there was nothing. */
export async function takeWaiting(source: Source, box: Box, bundle: string): Promise<CheckResult | null> {
  let r: CheckResult | null;
  try { r = await source.takeInbox(bundle, () => box.read(bundle)); } finally { await box.clear(bundle).catch(() => undefined); }
  return !r || r.ok ? r : source.receive(bundle);
}
/** A look when the app is opened, if background checks are on. The pause only keeps quick switching between apps from asking again and again. */
export const PAUSE_MINUTES = 1;
export const isDue = (checkedAt: string | null, now: Date) => !checkedAt || now.getTime() - Date.parse(checkedAt) >= PAUSE_MINUTES * 60_000;
/** Background checks have not run for a day although they are on. Some phones stop them. */
export const isAsleep = (lastLook: string | null, now: Date) => !lastLook || now.getTime() - Date.parse(lastLook) >= 24 * 3_600_000;

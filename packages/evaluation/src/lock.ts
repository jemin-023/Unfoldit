/** Shows that the rules are the ones from before the data. A changed letter breaks the lock, unless an amendment names the reason. */
import { createHash } from 'node:crypto';
import type { StudyId } from './protocol.ts';

export interface Amendment { on: string; why: string; studies: StudyId[]; /** The lock that it replaced. */ before: string }
export interface Lock { schema: 1; lockedOn: string; files: Record<string, string>; amendments: Amendment[] }
export interface Kept { study: StudyId; on: string; lock: string }

/** Line endings do not count, so the same file has the same digest on Windows. */
export const digestOf = (text: string): string => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
/** One number for the whole set of rules. */
export const lockId = (files: Readonly<Record<string, string>>): string => digestOf(Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1)).map(([p, d]) => `${p} ${d}`).join('\n'));

/** `read` gives null for a file that is not there. `now` are the files that must be locked today. */
export function lockProblems(lock: Lock, now: readonly string[], read: (path: string) => string | null): string[] {
  const out: string[] = [];
  for (const p of now) if (!(p in lock.files)) out.push(`${p}: not in the lock`);
  for (const [p, digest] of Object.entries(lock.files)) {
    const text = read(p);
    if (text === null) out.push(`${p}: gone`); else if (digestOf(text) !== digest) out.push(`${p}: changed after the lock`);
  }
  return out;
}
/** A new lock with the reason beside the old one. Refused when a named study already has a result. */
export function amend(lock: Lock, files: Record<string, string>, a: { on: string; why: string; studies: StudyId[] }, kept: readonly Kept[]): Lock {
  if (a.why.trim().length < 20) throw new Error('an amendment needs its reason in a full sentence');
  if (!a.studies.length) throw new Error('an amendment names the studies it touches');
  const done = kept.filter((k) => a.studies.includes(k.study)).map((k) => k.study);
  if (done.length) throw new Error(`already has a result: ${done.join(', ')}. A changed rule needs a new study with new data`);
  const before = lockId(lock.files);
  if (before === lockId(files)) throw new Error('nothing has changed');
  return { ...lock, files, amendments: [...lock.amendments, { ...a, before }] };
}
/** A result counts only under rules that held for its study when it was made. */
export function resultProblems(lock: Lock, kept: readonly Kept[]): string[] {
  return kept.flatMap((k) => {
    const chain = [...lock.amendments.map((a) => a.before), lockId(lock.files)], at = chain.indexOf(k.lock);
    if (at < 0) return [`${k.study}: its result was made under rules that are not in the lock`];
    return lock.amendments.slice(at).some((a) => a.studies.includes(k.study)) ? [`${k.study}: its rules changed after its result`] : [];
  });
}

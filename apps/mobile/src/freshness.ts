/** Four times that must never be mistaken for one another: when the source was looked at, when this phone got the list, when the papers were compared with it, and when all of it was last backed up. */
import type { Directory } from '@unfoldit/core';
import type { Cursor } from '@unfoldit/store';

export interface Row { at: string | null; failed: string | null }
export interface Freshness { sourceChecked: Row; downloaded: Row; evaluated: Row & { waits: 'unlock' | 'paused' | null }; backup: Row | null }
const newest = (times: readonly (string | null)[]): string | null => times.reduce<string | null>((a, b) => (b && (!a || Date.parse(b) > Date.parse(a)) ? b : a), null);
/** A failure is told only as long as nothing worked after it. */
const row = (at: string | null, failed: string | null): Row => ({ at, failed: failed && (!at || Date.parse(failed) > Date.parse(at)) ? failed : null });

export function freshness(i: { directory: Directory | null; cursor: Cursor; evaluated: { seq: number; at: string } | null; pausedWaiting: number; backup?: Row | null }): Freshness {
  const sources = i.directory?.sources ?? [];
  return {
    sourceChecked: row(newest(sources.map((s) => s.lastSuccess)), newest(sources.map((s) => s.lastFailure))),
    downloaded: row(i.cursor.checkedAt, i.cursor.failedAt),
    evaluated: { ...row(i.evaluated?.at ?? null, null), waits: (i.evaluated?.seq ?? 0) < i.cursor.seq ? 'unlock' : i.pausedWaiting ? 'paused' : null },
    backup: i.backup ? row(i.backup.at, i.backup.failed) : null,
  };
}

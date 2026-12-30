/** What the user has not seen yet, and how far all cases were looked at. An alert is written in the transaction of the update it is about, or not at all. */
import type { FeedRelease } from '@unfoldit/core';
import type { Db } from './db.ts';
import type { CaseKind } from './vault.ts';

export interface AlertGroup { caseId: string; title: string; kind: CaseKind; form: 'text' | 'document'; events: { key: string; note: { en: string; hi: string }; at: string }[] }

export async function addAlert(tx: Db, caseId: string, key: string, revision: number, at: string): Promise<void> {
  await tx.run('INSERT INTO alert (case_id, event_id, revision, made_at) VALUES (?,?,?,?)', caseId, key, revision, at);
}
/** One group for each case, the case with the newest one first. */
export async function openAlerts(db: Db): Promise<AlertGroup[]> {
  const rows = await db.all<{ caseId: string; title: string; kind: CaseKind; form: 'text' | 'document'; key: string; release: string; at: string }>(
    'SELECT a.case_id AS caseId, c.title, c.kind, c.form, a.event_id AS key, e.release, a.made_at AS at FROM alert a JOIN case_ c ON c.id = a.case_id JOIN applied_event e ON e.case_id = a.case_id AND e.event_id = a.event_id WHERE a.seen_at IS NULL ORDER BY a.made_at DESC, e.seq DESC');
  const groups = new Map<string, AlertGroup>();
  for (const { caseId, title, kind, form, key, release, at } of rows) {
    const g = groups.get(caseId) ?? { caseId, title, kind, form, events: [] };
    g.events.push({ key, note: (JSON.parse(release) as FeedRelease).note, at }); groups.set(caseId, g);
  }
  return [...groups.values()];
}

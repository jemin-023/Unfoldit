/** Public sources, the same for every user. This is all that may be touched while the app is locked. */
import type { Db } from './db.ts';

export interface Release { sourceId: string; version: string; title: string; issuer: string; issued: string; observed: string; digest: string; status: 'current' | 'replaced' | 'withdrawn' | 'synthetic'; body: string }

export async function putReleases(db: Db, releases: readonly Release[]): Promise<void> {
  await db.transaction(async (tx) => {
    // A version never changes once it is saved. Only its status may.
    for (const r of releases) await tx.run('INSERT INTO release (source_id, version, title, issuer, issued, observed, digest, status, body) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET status = excluded.status WHERE digest = excluded.digest',
      r.sourceId, r.version, r.title, r.issuer, r.issued, r.observed, r.digest, r.status, r.body);
  });
}
export const releases = (db: Db): Promise<Release[]> =>
  db.all<Release>('SELECT source_id AS sourceId, version, title, issuer, issued, observed, digest, status, body FROM release ORDER BY source_id, version');

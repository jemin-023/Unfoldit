/** Public sources and updates, the same for every user. This is all that may be touched while the app is locked. */
import type { CheckedPage, FeedEvent, FeedRelease, Manifest } from '@unfoldit/core';
import type { Db } from './db.ts';

export interface Release { sourceId: string; version: string; title: string; issuer: string; issued: string; observed: string; digest: string; status: 'current' | 'replaced' | 'withdrawn' | 'synthetic'; body: string }
const PUT = 'INSERT INTO release (source_id, version, title, issuer, issued, observed, digest, status, body) VALUES (?,?,?,?,?,?,?,?,?)';
const row = (r: Release) => [r.sourceId, r.version, r.title, r.issuer, r.issued, r.observed, r.digest, r.status, r.body];

/** Adds what is missing. What is there already stays exactly as it is, so a start of the app never makes a replaced release current again. */
export async function putReleases(db: Db, releases: readonly Release[]): Promise<void> {
  await db.transaction(async (tx) => { for (const r of releases) await tx.run(`${PUT} ON CONFLICT DO NOTHING`, ...row(r)); });
}
export const releases = (db: Db): Promise<Release[]> =>
  db.all<Release>('SELECT source_id AS sourceId, version, title, issuer, issued, observed, digest, status, body FROM release ORDER BY source_id, version');

export interface Received { bundle: string; seq: number; key: string; digest: string; event: FeedEvent; release: FeedRelease; releaseText: string; receivedAt: string }
export interface Cursor { seq: number; checkedAt: string | null; failedAt: string | null; problem: string | null }
export type Kept = { ok: true; added: number } | { ok: false; problem: 'gap' | 'changed-content' };

export async function cursor(db: Db, bundle: string): Promise<Cursor> {
  return (await db.all<Cursor & Record<string, never>>('SELECT seq, checked_at AS checkedAt, failed_at AS failedAt, problem FROM feed_cursor WHERE bundle = ?', bundle))[0] ?? { seq: 0, checkedAt: null, failedAt: null, problem: null };
}
export async function received(db: Db, bundle: string): Promise<Received[]> {
  const rows = await db.all<{ seq: number; eventId: string; digest: string; event: string; release: string; receivedAt: string }>('SELECT seq, event_id AS eventId, digest, event, release, received_at AS receivedAt FROM feed_event WHERE bundle = ? ORDER BY seq', bundle);
  return rows.map((r) => ({ bundle, seq: r.seq, key: `${bundle}#${r.eventId}`, digest: r.digest, event: JSON.parse(r.event) as FeedEvent, release: JSON.parse(r.release) as FeedRelease, releaseText: r.release, receivedAt: r.receivedAt }));
}
class Refused extends Error { readonly problem: 'gap' | 'changed-content'; constructor(problem: Refused['problem']) { super(problem); this.problem = problem; } }
/** Updates this phone never got, because they were no longer offered. What was in them is not known. */
export interface Gap { from: number; to: number; chain: string; notedAt: string }
export const gapsOf = (db: Db, bundle: string): Promise<Gap[]> => db.all<Gap & Record<string, never>>('SELECT from_seq AS "from", to_seq AS "to", chain, noted_at AS notedAt FROM feed_gap WHERE bundle = ? ORDER BY from_seq', bundle);
/** One checked page: its releases, its events and the new number together, or nothing. */
export async function keepPage(db: Db, page: Extract<CheckedPage, { ok: true }>, at: string, gap: Omit<Gap, 'notedAt'> | null = null): Promise<Kept> {
  try {
    const added = await db.transaction(async (tx) => {
      const now = (await cursor(tx, page.bundle)).seq;
      let last = now, count = 0;
      if (gap) {
        if (gap.from !== now + 1 || gap.to !== page.after) throw new Refused('gap');
        await tx.run('INSERT INTO feed_gap (bundle, from_seq, to_seq, chain, noted_at) VALUES (?,?,?,?,?)', page.bundle, gap.from, gap.to, gap.chain, at);
        last = gap.to;
      } else if (page.after > now) throw new Refused('gap');
      for (const { event, release, text } of page.events) {
        const same = (await tx.all<{ digest: string; event: string }>('SELECT digest, event FROM feed_event WHERE bundle = ? AND (seq = ? OR event_id = ?)', page.bundle, event.seq, event.id));
        if (same.length) { if (same.length > 1 || same[0]!.event !== JSON.stringify(event)) throw new Refused('changed-content'); continue; }
        if (event.seq !== last + 1) throw new Refused('gap');
        // A made-up release may bear the name and day of a real one. It is kept beside it, never in its place.
        const sourceId = release.simulated ? `${event.bundle}/${release.source}` : release.source;
        const old = (await tx.all<{ digest: string }>('SELECT digest FROM release WHERE source_id = ? AND version = ?', sourceId, release.version))[0];
        if (old && old.digest !== event.digest) throw new Refused('changed-content');
        if (!old) {
          // Made-up releases never touch the standing of a real one.
          if (!release.simulated) await tx.run("UPDATE release SET status = 'replaced' WHERE source_id = ? AND status = 'current'", release.source);
          await tx.run(PUT, ...row({ sourceId, version: release.version, title: release.title, issuer: release.issuer, issued: release.published, observed: release.retrieved, digest: event.digest, status: release.simulated ? 'synthetic' : release.type === 'withdrawal' ? 'withdrawn' : 'current', body: text }));
        }
        await tx.run('INSERT INTO feed_event (bundle, seq, event_id, digest, event, release, received_at) VALUES (?,?,?,?,?,?,?)', page.bundle, event.seq, event.id, event.digest, JSON.stringify(event), text, at);
        last = event.seq; count++;
      }
      await tx.run('INSERT INTO feed_cursor (bundle, seq, checked_at) VALUES (?,?,?) ON CONFLICT (bundle) DO UPDATE SET seq = excluded.seq, checked_at = excluded.checked_at, failed_at = NULL, problem = NULL', page.bundle, last, at);
      return count;
    });
    return { ok: true, added };
  } catch (e) { if (e instanceof Refused) return { ok: false, problem: e.problem }; throw e; }
}
/** A check that did not work. The number and the last good check stay. */
export async function noteFailure(db: Db, bundle: string, problem: string, at: string): Promise<void> {
  await db.run('INSERT INTO feed_cursor (bundle, seq, failed_at, problem) VALUES (?,0,?,?) ON CONFLICT (bundle) DO UPDATE SET failed_at = excluded.failed_at, problem = excluded.problem', bundle, at, problem);
}

export interface KeptManifest { seq: number; made: string; expires: string; directoryDigest: string; directory: string }
export async function manifestOf(db: Db, bundle: string): Promise<KeptManifest | null> {
  return (await db.all<KeptManifest & Record<string, never>>('SELECT seq, made, expires, directory_digest AS directoryDigest, directory FROM feed_manifest WHERE bundle = ?', bundle))[0] ?? null;
}
export async function withdrawnKeys(db: Db): Promise<string[]> { return (await db.all<{ key: string }>('SELECT key FROM withdrawn_key ORDER BY key')).map((r) => r.key); }
/** Takes one test list away. The caller makes sure that it is one. */
export async function forgetBundle(db: Db, bundle: string): Promise<void> {
  await db.transaction(async (tx) => {
    for (const t of ['feed_event', 'feed_cursor', 'feed_manifest', 'feed_gap']) await tx.run(`DELETE FROM ${t} WHERE bundle = ?`, bundle);
    await tx.run('DELETE FROM release WHERE substr(source_id, 1, ?) = ?', bundle.length + 1, `${bundle}/`);
  });
}
/** Only after everything the list promises was kept. */
export async function keepManifest(db: Db, m: Manifest, directory: string, at: string): Promise<void> {
  await db.transaction(async (tx) => {
    for (const key of m.revokedKeys) await tx.run('INSERT INTO withdrawn_key (key, since) VALUES (?,?) ON CONFLICT DO NOTHING', key, at);
    await tx.run('INSERT INTO feed_manifest (bundle, seq, made, expires, directory_digest, directory, kept_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT (bundle) DO UPDATE SET seq = excluded.seq, made = excluded.made, expires = excluded.expires, directory_digest = excluded.directory_digest, directory = excluded.directory, kept_at = excluded.kept_at', m.bundle, m.seq, m.made, m.expires, m.directory, directory, at);
  });
}

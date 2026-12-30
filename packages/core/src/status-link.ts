/**
 * What anybody may know about one version of a public source, and the address of its public record.
 * The number of the record comes from the source and its version alone, so the phone makes it without asking anybody, and it is the same on every phone.
 * The server works out the same status in services/api/app/status.py. Both are held to packages/fixtures/records/status-cases.json.
 */
import { watchState, type DirectorySource, type WatchState } from './directory.ts';
import type { FeedType } from './feed.ts';
import type { Hash } from './manifest.ts';

export interface StatusEvent { type: FeedType; revision: string; published: string; scope: string }
export interface PublicStatus {
  /** Never "current": all that can be said is that no later change is known. */
  standing: 'no-change-known' | 'changed' | 'newer-edition' | 'withdrawn' | 'unknown-version';
  check: WatchState;
  /** The version of the label. Empty: the source as UnfoldIt first saw it. */
  version: string;
  affected: string[]; changedOn: string | null;
  lastSuccess: string | null; validUntil: string;
  /** False when older updates are missing here. */
  complete: boolean;
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz234567', ID = /^[a-z2-7]{20}$/;
/** The first 100 bits, five to a sign. */
export async function recordId(source: string, version: string, hash: Hash): Promise<string> {
  const n = BigInt(`0x${(await hash(`unfoldit-status|1|${source}|${version}`)).slice(0, 25)}`);
  return Array.from({ length: 20 }, (_, i) => LETTERS[Number((n >> BigInt(5 * (19 - i))) & 31n)]!).join('');
}
/** Null for anything but https and a name with a dot that ends in letters. A label is printed, so a wrong address would stay. */
export const statusUrl = (host: string, id: string): string | null => (/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(host) && ID.test(id) ? `${host}/s/${id}` : null);

/** `events`: every update of this source that is out, oldest first. */
export function publicStatus(i: { source: Pick<DirectorySource, 'state' | 'lastSuccess' | 'lastFailure'>; version: string; events: readonly StatusEvent[]; expires: string; now: string; complete: boolean }): PublicStatus {
  const at = i.events.findLastIndex((e) => e.revision === i.version), own = i.events[at], later = i.events.slice(at + 1);
  const of = (...types: FeedType[]) => later.filter((e) => types.includes(e.type));
  const gone = [...(own?.type === 'withdrawal' ? [own] : []), ...of('withdrawal')], changed = of('correction', 'date-change'), newer = of('new-edition');
  const [standing, why]: [PublicStatus['standing'], readonly StatusEvent[]] = i.version && at < 0 ? ['unknown-version', []] : gone.length ? ['withdrawn', gone] : changed.length ? ['changed', changed] : newer.length ? ['newer-edition', newer] : ['no-change-known', []];
  return { standing, check: watchState(i.source as DirectorySource, i.expires, i.now), version: i.version, affected: [...new Set(why.map((e) => e.scope))], changedOn: why.at(-1)?.published ?? null, lastSuccess: i.source.lastSuccess, validUntil: i.expires, complete: i.complete };
}

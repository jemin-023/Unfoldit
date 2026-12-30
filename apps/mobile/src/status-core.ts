/** The public label of a source: what is known about its latest version, and the address where anybody can look it up later. Nothing of a case goes in here. */
import { publicStatus, qrCode, recordId, statusUrl, type FeedEvent, type Hash, type PublicStatus } from '@unfoldit/core';
import type { Listing } from './watch.ts';

/** Every public update that reached this phone, with its day. `complete` is false when the publisher no longer offered something in between. */
export interface Told { events: (FeedEvent & { published: string })[]; complete: boolean }
export interface PublicLabel { url: string; code: boolean[][]; status: PublicStatus }

/** The address is built into the app. Empty: there is no public server yet, so there are no labels. */
export const statusHost = (value: string | undefined): string => (value && statusUrl(value, 'a'.repeat(20)) ? value : '');

export async function publicLabel(i: { host: string; now: string; listing: Listing | null; told: Told; source: string; hash: Hash }): Promise<PublicLabel | null> {
  const source = i.listing?.directory.sources.find((s) => s.id === i.source);
  if (!i.listing || !source) return null;
  const events = i.told.events.filter((e) => e.source === i.source && !e.simulated), version = events.at(-1)?.revision ?? '', url = statusUrl(i.host, await recordId(i.source, version, i.hash));
  return url === null ? null : { url, code: qrCode(url), status: publicStatus({ source, version, events, expires: i.listing.expires, now: i.now, complete: i.told.complete }) };
}

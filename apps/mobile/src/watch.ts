/** What a saved paper is watched against, and what can honestly be said about it. Worked out on the phone from the public directory. */
import { readLong, resolveSources, watchState, type Directory, type PaperLine, type WatchState } from '@unfoldit/core';
import type { NewCase, OpenCase, WatchKinds, WatchRow } from '@unfoldit/store';

export interface Listing { directory: Directory; expires: string }
export type WatchItem =
  | { kind: 'watching'; corrections: boolean; releases: boolean; paused: boolean; source: string; title: string; coverage: WatchRow['coverage']; state: WatchState; lastGood: string | null; failed: string | null; next: string | null }
  | { kind: 'offer'; source: string; title: string; coverage: WatchRow['coverage'] }
  | { kind: 'choose'; options: { source: string; title: string }[] }
  | { kind: 'unavailable' }
  | { kind: 'no-list' };

type Papers = Pick<OpenCase, 'links' | 'documents'>;
const sourcesWith = (c: Papers, wanted: readonly string[]) => new Set(c.links.filter((l) => wanted.includes(l.status)).flatMap((l) => l.supportSets.flat().map((s) => s.claimId.split('/')[0]!)));
/** A claim is named source/metric/group. Only links that stand count. */
export const linkedSources = (c: Papers): string[] => [...sourcesWith(c, ['automatic', 'confirmed'])];

/** What a new watch starts with. A text that says "currently" is about today, so a newer edition matters to it. */
export function firstKinds(c: Pick<NewCase, 'documents' | 'form'>): WatchKinds {
  if (c.form === 'document') return { corrections: true, releases: false };
  const d = readLong(c.documents.flatMap((x) => x.lines.map((l) => l.text ?? '')).join('\n'), 'look');
  return { corrections: true, releases: d.kind === 'read' && d.uses.some((u) => u.operation === 'says-current') };
}
export function watchView(c: Papers, watches: readonly WatchRow[], listing: Listing | null, now: string): WatchItem[] {
  if (!listing) return [{ kind: 'no-list' }];
  const { directory, expires } = listing, source = (id: string) => directory.sources.find((s) => s.id === id) ?? null, title = (id: string) => source(id)?.title ?? id;
  const active = watches.filter((w) => !w.stoppedAt), stopped = new Set(watches.filter((w) => w.stoppedAt).map((w) => w.source)), on = new Set(active.map((w) => w.source));
  const items: WatchItem[] = active.map((w) => { const s = source(w.source); return { kind: 'watching', corrections: w.corrections, releases: w.releases, paused: !!w.pausedAt, source: w.source, title: title(w.source), coverage: w.coverage, state: watchState(s, expires, now), lastGood: s?.lastSuccess ?? null, failed: s?.lastFailure ?? null, next: s?.nextTry ?? null }; });
  const linked = linkedSources(c), no = [...sourcesWith(c, ['rejected'])].filter((id) => !linked.includes(id));
  const lines: PaperLine[] = c.documents.flatMap((d, page) => d.lines.flatMap((l) => (l.text ? l.text.split('\n').map((text) => ({ text, page: page + 1, line: l.line })) : [])));
  for (const r of resolveSources(linked, lines, directory)) {
    if (r.kind === 'exact') { if (!on.has(r.source) && !no.includes(r.source)) items.push({ kind: 'offer', source: r.source, title: title(r.source), coverage: 'exact' }); }
    // "Not this one" is remembered for a guess. It is not asked again.
    else if (r.kind === 'approximate') { if (!on.has(r.source) && !stopped.has(r.source) && !no.includes(r.source)) items.push({ kind: 'offer', source: r.source, title: title(r.source), coverage: 'approximate' }); }
    else if (r.kind === 'choose') { const left = r.sources.filter((id) => !stopped.has(id) && !no.includes(id)); if (left.length && !left.some((id) => on.has(id))) items.push({ kind: 'choose', options: left.map((id) => ({ source: id, title: title(id) })) }); }
  }
  return items.length ? items : [{ kind: 'unavailable' }];
}

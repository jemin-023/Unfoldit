/** The same rules the phone uses, for the review page: node scripts/check-release.ts < {"event":{...},"release":"..."}. Prints "ok" or what is wrong. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { checkPage, readSources, type FeedEvent, type SourceEntry } from '../packages/core/src/index.ts';

const { event, release } = JSON.parse(readFileSync(0, 'utf8')) as { event: FeedEvent; release: string };
const page = JSON.stringify({ bundle: event.bundle, after: event.seq - 1, events: [event], next: event.seq, more: false });
const digest = async (t: string) => ({ sha256: createHash('sha256').update(t).digest('hex'), bytes: Buffer.byteLength(t) });
const r = await checkPage({ bundle: event.bundle, after: event.seq - 1, page, releases: new Map([[event.release, release]]), digest, madeUp: 'test-1' });
const file = (name: string) => JSON.parse(readFileSync(new URL(`../packages/fixtures/records/${name}`, import.meta.url), 'utf8')) as { sources: SourceEntry[] };
let answer = r.ok ? 'ok' : r.problem;
if (r.ok) {
  const { change } = r.events[0]!.release, ids = change.kind === 'correction' || change.kind === 'new-edition' ? [change.claimId] : change.kind === 'withdrawal' ? change.claimIds : [];
  const known = new Set(readSources([...file('ons-claims.json').sources, ...file('demo-sources.json').sources, ...file('source-pool.json').sources]).claims.map((c) => c.id));
  if (ids.some((id) => !known.has(id))) answer = 'unknown-claim';
}
console.log(answer);

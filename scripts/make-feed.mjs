// Puts the update files into one file, which the test publisher serves and the app carries. node scripts/make-feed.mjs [--check]
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = join(import.meta.dirname, '../packages/fixtures/feed'), read = (p) => JSON.parse(readFileSync(join(folder, p), 'utf8'));
const { note: _, ...bundles } = read('bundles.json'), releases = {}, out = {};
for (const [bundle, list] of Object.entries(bundles)) out[bundle] = list.map((e, i) => {
  const r = read(`releases/${e.release}.json`), text = (releases[e.release] = JSON.stringify(r));
  return { id: e.id, seq: i + 1, bundle, type: r.type, source: r.source, release: r.id, revision: r.version, scope: e.scope, retrieved: r.retrieved, simulated: r.simulated, bytes: Buffer.byteLength(text), digest: createHash('sha256').update(text).digest('hex') };
});
const made = `${JSON.stringify({ note: 'Made by scripts/make-feed.mjs. Each release is kept as the exact text its digest was taken from.', bundles: out, releases }, null, 1)}\n`, path = join(folder, 'feed.json');
if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== made) { console.error('feed.json is out of date'); process.exit(1); } } else writeFileSync(path, made);

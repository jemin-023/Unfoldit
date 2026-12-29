import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { currentEvidence, parseDate, readSources, type SourceEntry } from '../../core/src/index.ts';
import { readJson } from '../src/index.ts';

interface File { sources: SourceEntry[] }
const ons = (readJson('records/ons-claims.json') as File).sources;
const pool = (readJson('records/source-pool.json') as File & { pairs: string[][] });
const page = readFileSync(new URL('../raw/ons/furtheranalysisfebruary2024.html', import.meta.url), 'utf8').replace(/<[^>]*>/g, ' ').replace(/[“”]|&quot;/g, '"').replace(/’/g, "'").replace(/\s+/g, ' ');

test('every ONS figure is on the saved page', () => {
  for (const words of [
    'supervisors stated that 65% of time spent on staff management was "very important", while non-supervisors reported 51%',
    'Frontline workers reported that 71% of this time was "very important" (58% for non-frontline workers)',
    'supervisors reporting 55%, non-supervisors 45%, frontline workers 58% and non-frontline workers 49%',
    'Communication activities were considered "very important" 30% of the time for supervisors, 42% for non-supervisors, 47% for frontline workers and 32% for non-frontline workers',
    'similar proportions of supervisors (25%) and non-supervisors (27%)',
    'staff management had the highest proportion of time rated as being "very important", at 62%',
    'overall, 16% of public service workforce working time involved some form of multi-tasking',
    'Frontline supervisors spent the highest proportion (20%)',
  ]) assert.ok(page.includes(words), words);
});
test('the former supervisor figure is labelled as known only from the correction', () => {
  const { evidence } = readSources(ons);
  const list = evidence.filter((e) => e.claimId === 'ons-tus-2024/staff-management/supervisors');
  assert.deepEqual(list.map((e) => [e.value, e.origin]), [['62', 'documented-by-correction'], ['65', 'archived']]);
  assert.equal(currentEvidence(evidence, list[0]!.claimId)?.value, '65');
  assert.equal(currentEvidence(evidence, list[0]!.claimId, parseDate('2024-11-01')!)?.value, '62');
  assert.equal(currentEvidence(evidence, list[0]!.claimId, parseDate('2024-01-01')!), null);
});
test('the pool is synthetic, complete, and each excerpt shows its figures', () => {
  assert.ok(pool.sources.every((s) => s.synthetic));
  assert.ok(ons.every((s) => !s.synthetic));
  const all = [...ons, ...pool.sources];
  assert.deepEqual(pool.pairs.flat().sort(), all.map((s) => s.id).sort());
  const { claims, evidence } = readSources(all);
  assert.equal(claims.length, all.flatMap((s) => s.claims).length);
  assert.ok(evidence.filter((e) => !e.claimId.startsWith('ons-')).every((e) => e.origin === 'synthetic'));
  for (const s of all) for (const c of s.claims) assert.match(s.excerpt.join(' '), new RegExp(`(?<!\\d)${c.value}(?!\\d)`), `${s.id} ${c.metric} ${c.group}`);
});

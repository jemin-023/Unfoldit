import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { checkNationalComparison, checkSource, readJson, type SourceRecord } from '../src/index.ts';

const sources = readJson('records/sources.json') as SourceRecord[];

test('every source has provenance and unchanged contents', () => {
  assert.equal(sources.length, 7);
  assert.deepEqual(sources.flatMap(checkSource), []);
});
test('a changed file is noticed', () => {
  assert.deepEqual(checkSource({ ...sources[0]!, sha256: '0' }), ['du-2026-11-27: contents changed']);
});
test('the national comparison stays unresolved and keeps its alternatives', () => {
  const n = readJson('records/national-comparison.json') as { conditionalAlternatives: { percent: number }[] };
  assert.deepEqual(checkNationalComparison(n), []);
  assert.deepEqual(n.conditionalAlternatives.map((a) => a.percent), [80, 90]);
});
test('a claimed entitlement is rejected', () => {
  const n = readJson('records/national-comparison.json') as Record<string, unknown>;
  assert.notDeepEqual(checkNationalComparison({ ...n, selectedAmount: 80 }), []);
  assert.notDeepEqual(checkNationalComparison({ ...n, applicability: 'applies' }), []);
  assert.notDeepEqual(checkNationalComparison({ ...n, entitlement: 90 }), []);
  assert.notDeepEqual(checkNationalComparison({ ...n, conditionalAlternatives: [{ percent: 90, status: 'confirmed' }] }), []);
});
test('the saved ONS page really states the correction and the unchanged overall figure', () => {
  const ons = readJson('records/ons-correction.json') as { supervisors: { before: number; after: number }; overall: { after: number } };
  const text = readFileSync(new URL('../raw/ons/furtheranalysisfebruary2024.html', import.meta.url), 'utf8').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  assert.match(text, new RegExp(`supervisors stated that ${ons.supervisors.after}% of time spent on staff management`));
  assert.match(text, new RegExp(`incorrect text previously said it was ${ons.supervisors.before}%`));
  assert.match(text, new RegExp(`staff management had the highest proportion[^.]*at ${ons.overall.after}%`));
});
test('DU boundaries cover every day once', () => {
  const du = readJson('records/du-withdrawal.json') as { boundaries: { from: string | null; to: string | null; general: number; extended: number; askCoverage: boolean }[] };
  const next = (d: string) => new Date(Date.parse(d) + 86_400_000).toISOString().slice(0, 10);
  du.boundaries.forEach((b, i) => {
    assert.equal(b.askCoverage, b.general !== b.extended);
    const following = du.boundaries[i + 1];
    if (following) assert.equal(following.from, next(b.to!));
  });
});

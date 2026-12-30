import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readDirectory, resolveSources, watchState, type Directory, type DirectorySource } from '../src/index.ts';

const registry = JSON.parse(readFileSync(new URL('../../../services/api/registry.json', import.meta.url), 'utf8')) as { id: string; url: string; about: object }[];
const at = { state: 'ok', lastSuccess: '2026-12-30T10:00:00Z', lastFailure: null, nextTry: '2026-12-30T16:00:00Z' };
const real = readDirectory(JSON.stringify({ schema: 1, made: '2026-12-30T10:00:00Z', sources: registry.map((s) => ({ id: s.id, url: s.url, ...s.about, ...at })) }))!;
const survey = (year: number): DirectorySource => ({ ...real.sources[0]!, id: `harbour-${year}`, title: `Harbour Reading Survey ${year}`, publisher: 'Harbour Institute', url: `https://harbour.example/${year}`, names: ['Harbour Reading Survey', 'Harbour Institute'], identifiers: [`HRS-${year}`], formerUrls: [`https://old.example/survey-${year}`], period: String(year), cites: [] });
const two: Directory = { ...real, sources: [survey(2023), survey(2025)] };
const find = (text: string, d = real, linked: string[] = []) => resolveSources(linked, text ? [{ text, page: null, line: 1 }] : [], d);
const ONS = 'www.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024';

test('the registry gives a directory the phone can read', () => { assert.equal(real.sources.length, 3); });
test('an address is exact in all its usual forms, and a private part of it is dropped', () => {
  for (const a of [`https://${ONS}`, `http://${ONS}/`, `see ${ONS}.`, `(https://${ONS}/pdf)`, `https://${ONS.replace('www', 'cy')}`, `https://${ONS}/previous/v1`, `https://${ONS}?key=SECRET#me`]) assert.deepEqual(find(a), [{ kind: 'exact', source: 'ons-tus-2024', by: 'address' }], a);
  assert.doesNotMatch(JSON.stringify(find(`https://${ONS}?key=SECRET`)), /SECRET/);
  assert.deepEqual(find('https://old.example/survey-2023/', two), [{ kind: 'exact', source: 'harbour-2023', by: 'former-address' }]);
  for (const a of ['https://www.ons.gov.uk/', `https://evil.example/${ONS}`, `https://${ONS}extra`]) assert.deepEqual(find(a), [{ kind: 'unavailable', why: 'not-in-directory' }], a);
});
test('a link that was already found, and an identifier', () => {
  assert.deepEqual(find('', real, ['ons-tus-2024']), [{ kind: 'exact', source: 'ons-tus-2024', by: 'link' }]);
  assert.deepEqual(find('[1] HRS-2025', two), [{ kind: 'exact', source: 'harbour-2025', by: 'identifier' }]);
  assert.deepEqual(find('[1] HRS-20255', two), [{ kind: 'unavailable', why: 'no-reference' }]);
});
test('two that fit are a question, and a name alone is never exact', () => {
  assert.deepEqual(find('From the Harbour Reading Survey', two), [{ kind: 'choose', sources: ['harbour-2023', 'harbour-2025'] }]);
  assert.deepEqual(find('Harbour Reading Survey, 2025', two), [{ kind: 'approximate', source: 'harbour-2025', why: 'name-only' }]);
  assert.deepEqual(find('Harbour Reading Survey (HRS-2025)', two), [{ kind: 'exact', source: 'harbour-2025', by: 'identifier' }]);
});
test('the publisher alone does not say which work, and an unknown paper is not watched', () => {
  for (const t of ['Source: ONS', 'Office for National Statistics, 2024', 'University of Delhi. Hostel fees are due on 5 January.', 'Rent agreement', '']) assert.deepEqual(find(t), [{ kind: 'unavailable', why: 'no-reference' }], t);
});
test('a directory with anything odd in it is not read', () => {
  const s = real.sources[0]!, make = (x: object) => readDirectory(JSON.stringify({ schema: 1, made: '2026-12-30T10:00:00Z', sources: [x] }));
  assert.ok(make(s));
  for (const bad of [{ ...s, extra: 1 }, { ...s, id: '../x' }, { ...s, state: 'fine' }, { ...s, names: [1] }, { ...s, lastSuccess: 'today' }, null, []]) assert.equal(make(bad as object), null);
  assert.equal(readDirectory(JSON.stringify({ schema: 1, made: '2026-12-30T10:00:00Z', sources: [s, s] })), null);
});
test('checked, unable, overdue, stale, paused and unavailable are six different things', () => {
  const s = real.sources[0]!, end = '2027-01-06T00:00:00Z', now = '2026-12-31T00:00:00Z';
  assert.deepEqual([s, { ...s, state: 'failing' as const }, { ...s, lastFailure: '2026-12-30T11:00:00Z' }, { ...s, lastSuccess: null }, { ...s, state: 'overdue' as const }, { ...s, state: 'paused' as const }, null].map((x) => watchState(x, end, now)), ['checked', 'unable', 'unable', 'unable', 'overdue', 'paused', 'unavailable']);
  assert.equal(watchState(s, end, end), 'stale');
});

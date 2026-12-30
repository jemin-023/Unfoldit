import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forbidden, isReadingFixture, readingProblems, secretIn } from '../git-rules.ts';

test('secrets and root zips are refused', () => {
  for (const p of ['UnfoldIt_Final.zip', 'evidence.zip', 'services/api/.env', '.env.local', 'a/pilot.jks', 'keystore.properties', 'x/app.apk', 'a/firebase-app.json', 'google-services.json', 'firebase-sender.json']) assert.ok(forbidden(p), p);
});
test('the sample environment file and archived zips are allowed', () => {
  for (const p of ['services/api/.env.example', 'UnfoldIt_Final/Sources/evidence.zip', 'packages/core/src/index.ts']) assert.equal(forbidden(p), null, p);
});
test('secret text is recognised', () => {
  assert.ok(secretIn('SARVAM_' + 'API_KEY=abcdefghijklmnop'));
  assert.equal(secretIn('SARVAM_API_KEY='), null);
});

test('agent credentials are caught while empty environment entries are allowed', () => {
  for (const name of ['TAVILY_API_KEY', 'UPSTASH_REDIS_REST_TOKEN', 'AGENT_SIGNING_KEY', 'AGENT_SCORER_TOKEN', 'AGENT_DEMO_TOKEN']) {
    assert.ok(secretIn(name + '=abcdefghijklmnop'), name);
    assert.equal(secretIn(name + '='), null, name);
    assert.equal(secretIn(name + '=\r\nANOTHER_ENVIRONMENT_VARIABLE='), null, name);
    assert.ok(secretIn(JSON.stringify({ [name]: 'abcdefghijklmnop' })), name);
  }
  assert.equal(secretIn('prefix: ' + 'tvly-' + 'abcdefghijklmnop'), 'provider key');
});

const sha = (c: string) => c.repeat(64);
test('reading fixtures need a recorded origin and digest', () => {
  const files = [{ path: 'ocr/a.json', sha256: sha('a') }, { path: 'papers/b.pdf', sha256: sha('b') }];
  const sources = { 'ocr/a.json': { origin: 'made-up', sha256: sha('a') }, 'papers/b.pdf': { origin: 'public', sha256: sha('b') } };
  assert.deepEqual(readingProblems(files, sources), []);
  assert.deepEqual(readingProblems(files, { ...sources, 'papers/b.pdf': undefined }), ['reading/papers/b.pdf: no entry in papers/sources.json']);
  assert.deepEqual(readingProblems(files, null), ['reading/ocr/a.json: no entry in papers/sources.json', 'reading/papers/b.pdf: no entry in papers/sources.json']);
});
test('an origin must be public, licensed or made-up, and the digest must match', () => {
  const files = [{ path: 'ocr/a.json', sha256: sha('a') }];
  assert.deepEqual(readingProblems(files, { 'ocr/a.json': { origin: 'private', sha256: sha('a') } }), ['reading/ocr/a.json: origin must be public, licensed or made-up']);
  assert.deepEqual(readingProblems(files, { 'ocr/a.json': { origin: 'public', sha256: sha('c') } }), ['reading/ocr/a.json: digest does not match papers/sources.json']);
  assert.deepEqual(readingProblems(files, { 'ocr/a.json': 'public' }), ['reading/ocr/a.json: origin must be public, licensed or made-up']);
});
test('the folder may be absent or empty, and the list itself needs no entry', () => {
  assert.deepEqual(readingProblems([], null), []);
  assert.deepEqual(readingProblems([{ path: 'papers/sources.json', sha256: sha('d') }], null), []);
  assert.equal(isReadingFixture('packages/fixtures/reading/ocr/a.json'), 'ocr/a.json');
  assert.equal(isReadingFixture('packages/fixtures/drafts/x.json'), null);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forbidden, secretIn } from '../git-rules.ts';

test('secrets and root zips are refused', () => {
  for (const p of ['UnfoldIt_Final.zip', 'evidence.zip', 'services/api/.env', '.env.local', 'a/pilot.jks', 'keystore.properties', 'x/app.apk']) assert.ok(forbidden(p), p);
});
test('the sample environment file and archived zips are allowed', () => {
  for (const p of ['services/api/.env.example', 'UnfoldIt_Final/Sources/evidence.zip', 'packages/core/src/index.ts']) assert.equal(forbidden(p), null, p);
});
test('secret text is recognised', () => {
  assert.ok(secretIn('SARVAM_' + 'API_KEY=abcdefghijklmnop'));
  assert.equal(secretIn('SARVAM_API_KEY='), null);
});

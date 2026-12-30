import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { DRAFTS, TEST_BUNDLE, TEST_CASES } from '../src/selftest/two-year-drafts.ts';
import { world } from './world.ts';

const words = (n: string) => readFileSync(join(import.meta.dirname, `../../../packages/fixtures/drafts/development/${n}.txt`), 'utf8').trim();
test('the phone tests the same drafts as the PC', () => { assert.deepEqual(DRAFTS, { A: words('correction'), B: words('later-year') }); });
test('only a test list can be taken away, and never the real one', async () => {
  const w = await world(); await w.updates.check(); const before = await w.updates.state();
  await assert.rejects(w.updates.clearTest(w.vault, TEST_CASES), /not a test/); w.updates.testBundle = 'public-1'; await assert.rejects(w.updates.clearTest(w.vault, TEST_CASES), /not a test/);
  w.updates.testBundle = TEST_BUNDLE; await assert.rejects(w.updates.clearTest(w.vault, 'demo'), /not a test/); await w.updates.clearTest(w.vault, TEST_CASES); assert.deepEqual(await w.updates.state(), before);
});

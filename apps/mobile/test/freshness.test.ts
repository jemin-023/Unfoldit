import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Directory } from '@unfoldit/core';
import { newTextCase } from '../src/case/build.ts';
import { freshness } from '../src/freshness.ts';
import { DIRECTORY, IDAS, LATER, corrected, publisher, worldOf } from './world.ts';

const directory = DIRECTORY as unknown as Directory, cursor = { seq: 0, checkedAt: null, failedAt: null, problem: null };
test('nothing yet is null and never a date, and a backup does not exist', () => {
  assert.deepEqual(freshness({ directory: null, cursor, evaluated: null, pausedWaiting: 0 }), { sourceChecked: { at: null, failed: null }, downloaded: { at: null, failed: null }, evaluated: { at: null, failed: null, waits: null }, backup: null });
});
test('a failed download changes only its own row and keeps the last success', () => {
  const good = { ...cursor, seq: 1, checkedAt: '2026-12-29T10:00:00Z' }, evaluated = { seq: 1, at: '2026-12-29T10:01:00Z' }, before = freshness({ directory, cursor: good, evaluated, pausedWaiting: 0 }), after = freshness({ directory, cursor: { ...good, failedAt: '2026-12-30T10:00:00Z' }, evaluated, pausedWaiting: 0 });
  assert.deepEqual(after, { ...before, downloaded: { at: '2026-12-29T10:00:00Z', failed: '2026-12-30T10:00:00Z' } });
  assert.equal(freshness({ directory, cursor: { ...good, failedAt: '2026-12-28T10:00:00Z' }, evaluated, pausedWaiting: 0 }).downloaded.failed, null, 'it worked again since');
});
test('downloaded but not compared: waits for the unlock, or because the user paused', async () => {
  const p = publisher('public-1', [corrected(IDAS, '63', '2026-05-01')]), w = await worldOf(p); await w.vault.createCase(newTextCase('c', 'text', 'check', 'c', 'c', LATER)); await w.vault.watch('c', 'idas-2024', 'exact'); await w.vault.pauseWatch('c', 'idas-2024');
  const now = async () => freshness({ directory, cursor: await w.updates.state(), evaluated: await w.vault.evaluated('public-1'), pausedWaiting: await w.updates.pausedWaiting(w.vault) }).evaluated.waits;
  await w.updates.check(); assert.equal(await now(), 'unlock'); await w.updates.review(w.vault); assert.equal(await now(), 'paused');
  await w.vault.resumeWatch('c', 'idas-2024', 'catch-up', []); await w.updates.review(w.vault); assert.equal(await now(), null);
});
test('the last good backup stays beside a later failure', () => {
  const f = (failed: string | null) => freshness({ directory: null, cursor, evaluated: null, pausedWaiting: 0, backup: { at: '2026-12-30T10:00:00Z', failed } }).backup;
  assert.deepEqual([f('2026-12-30T11:00:00Z'), f('2026-12-30T09:00:00Z')], [{ at: '2026-12-30T10:00:00Z', failed: '2026-12-30T11:00:00Z' }, { at: '2026-12-30T10:00:00Z', failed: null }]);
});

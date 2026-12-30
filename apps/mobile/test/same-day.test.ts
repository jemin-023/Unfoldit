import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newTextCase } from '../src/case/build.ts';
import { IDAS, LATER, corrected, publisher, worldOf } from './world.ts';

test('a second correction on the same day is news of its own', async () => {
  const day = '2026-05-01', first = corrected(IDAS, '63', day), second = corrected(IDAS, '64', day), p = publisher('public-1', [first]), w = await worldOf(p);
  await w.vault.createCase(newTextCase('c', 'text', 'check', 'c', 'c', LATER)); await w.updates.check(); await w.updates.review(w.vault);
  const before = await w.get('c'); assert.equal(before.events.filter((e) => e.outcome === 'reviewed').length, 1);
  await p.add({ ...second, id: `${second.id}.2`, version: `${second.version}.2` }); await w.updates.check(); await w.updates.review(w.vault);
  const after = await w.get('c'); assert.deepEqual([after.events.length, after.events.filter((e) => e.outcome === 'reviewed').length, after.revision > before.revision], [2, 2, true]);
  assert.match(JSON.stringify(after), /64/);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { FeedType } from '@unfoldit/core';
import { Vault, type WatchKinds, type WatchRow } from '@unfoldit/store';
import later from '@unfoldit/fixtures/records/later-year.json' with { type: 'json' };
import { newTextCase } from '../src/case/build.ts';
import { reach } from '../src/reach.ts';
import { firstKinds } from '../src/watch.ts';
import { IDAS, LATER, actions, corrected, draft, edition, publisher, upgraded, worldOf } from './world.ts';

const HOME = 'homelink-2024/home-internet/rural', own = (id: string, text = LATER) => newTextCase(id, 'text', 'check', id, id, text);
const both: WatchKinds = { corrections: true, releases: true }, onlyNew: WatchKinds = { corrections: false, releases: true }, onlyFixes: WatchKinds = { corrections: true, releases: false };
const fix = corrected(IDAS, '63', '2026-05-01'), fresh = edition(later.sameMethod);
async function after(kinds: WatchKinds | null, releases = [fix, fresh]) {
  const w = await worldOf(publisher('public-1', releases));
  await w.vault.createCase(own('c')); if (kinds) await w.vault.watch('c', 'idas-2024', 'exact', kinds);
  await w.updates.check(); await w.updates.review(w.vault);
  return { ...w, c: await w.get('c'), alerts: (await w.vault.alerts()).flatMap((g) => g.events.map((e) => e.key.split('.')[1])) };
}
const types = (c: { events: { outcome: string; event: { type: string } }[] }) => c.events.filter((e) => e.outcome === 'reviewed').map((e) => e.event.type);

test('every cell of the table', () => {
  const row = (more: Partial<WatchRow>): WatchRow => ({ source: 's', coverage: 'exact', chosenAt: '', stoppedAt: null, pausedAt: null, ...both, ...more }), of = (type: FeedType, w: WatchRow | null) => reach({ event: { type } } as never, w);
  for (const type of ['correction', 'withdrawal', 'date-change'] as const) assert.deepEqual([null, row({ stoppedAt: 'x' }), row({ stoppedAt: 'x', pausedAt: 'x' }), row({}), row(onlyNew), row({ pausedAt: 'x' })].map((w) => of(type, w)), ['take-quietly', 'take-quietly', 'take-quietly', 'take', 'take-quietly', 'wait'], type);
  assert.deepEqual([null, row({ stoppedAt: 'x' }), row({}), row(onlyFixes), row({ pausedAt: 'x' })].map((w) => of('new-edition', w)), ['leave', 'leave', 'take', 'leave', 'wait']);
});
test('what each choice brings, and what it says out loud', async () => {
  const none = await after(null), fixes = await after(onlyFixes), news = await after(onlyNew), all = await after(both);
  assert.deepEqual([types(none.c), none.alerts], [['correction'], []]);
  assert.deepEqual([types(fixes.c), fixes.alerts.length], [['correction'], 1]);
  assert.deepEqual([types(news.c), news.alerts], [['correction', 'new-edition'], ['2026-09-08']]);
  assert.deepEqual([types(all.c), all.alerts.length], [['correction', 'new-edition'], 2]);
  // The newer figure is never offered for the sentence about 2024.
  assert.ok(draft(all.c).effects.every((e) => e.to !== '65%')); assert.equal(actions((await after(both, [fresh])).c)[0], 'keep');
});
test('new editions chosen later give the same result as from the start, whichever update came first', async () => {
  for (const list of [[fix, fresh], [fresh, { ...fix, id: 'idas-2024.2026-10-01', version: '2026-10-01', published: '2026-10-01', retrieved: '2026-10-01' }]]) {
    const start = await after(both, list), late = await after(onlyFixes, list);
    await late.vault.chooseWatch('c', 'idas-2024', both); await late.updates.review(late.vault);
    const c = await late.get('c'); assert.deepEqual(c.evaluation.result, start.c.evaluation.result);
    assert.match(actions(c)[1]!, /^change/); assert.match(draft(c).effects[1]!.reason, /A figure for 2026 is out/, 'the correction does not hide that a newer figure is out');
  }
});
test('a text saved after a new edition came out is not told about it by itself', async () => {
  const w = await worldOf(publisher('public-1', [fresh])); await w.updates.check(); assert.deepEqual(await w.updates.here(), []);
});
test('pause: nothing comes in, and then everything in order, or only what is new from now on', async () => {
  for (const how of ['catch-up', 'from-now'] as const) {
    const p = publisher(), w = await worldOf(p); await w.vault.createCase(own('c')); await w.vault.createCase(own('d', 'In 2024, 21% of rural homes had fixed internet, according to the HomeLink 2024 survey.')); await w.vault.watch('c', 'idas-2024', 'exact', both); await w.vault.watch('d', 'homelink-2024', 'exact');
    await w.vault.pauseWatch('c', 'idas-2024'); w.clock.set('2026-12-30T11:00:00Z'); await w.vault.pauseWatch('c', 'idas-2024');
    assert.equal((await w.vault.watches('c'))[0]!.pausedAt, '2026-12-30T10:00:00.000Z', 'a second pause changes nothing');
    await p.add(fix); await p.add(fresh); await p.add(corrected(HOME, '22', '2026-06-01'));
    await w.updates.check(); await w.updates.review(w.vault);
    assert.deepEqual([types(await w.get('c')), types(await w.get('d'))], [[], ['correction']], 'another source is not held back');
    const held = await w.updates.held(w.vault, await w.get('c'), 'idas-2024'); assert.deepEqual([held.waiting.length, held.skipped], [2, null]);
    await w.vault.resumeWatch('c', 'idas-2024', how, held.waiting); await w.updates.review(w.vault);
    const c = await w.get('c'), now = await w.updates.held(w.vault, c, 'idas-2024');
    if (how === 'catch-up') assert.deepEqual([types(c), now.skipped], [['correction', 'new-edition'], null]);
    else { assert.deepEqual([types(c), now], [[], { waiting: [], skipped: { count: 2, upTo: '2026-09-08' } }]); await w.vault.resumeWatch('c', 'idas-2024', 'from-now', ['x']); assert.equal((await w.vault.skipped('c')).length, 2, 'it was not paused'); }
    await w.vault.deleteCase('c'); assert.deepEqual((await w.db.all('SELECT * FROM skipped_event')), []);
  }
});
test('a watch from the version before keeps telling about corrections only', async () => {
  const { db } = await upgraded(), old = new Vault(db, () => new Date('2026-12-30T11:00:00Z')), id = (await old.listCases())[0]!.id;
  await db.run("INSERT INTO watch (case_id, source_id, coverage, chosen_at) VALUES (?, 's', 'exact', 'then')", id);
  assert.deepEqual(await old.watches(id), [{ source: 's', coverage: 'exact', chosenAt: 'then', stoppedAt: null, pausedAt: null, ...onlyFixes }]);
  await assert.rejects(old.chooseWatch(id, 's', { corrections: false, releases: false }));
});
test('a text that says "currently" starts with new editions on', () => {
  assert.deepEqual([firstKinds(own('a')), firstKinds(own('b', 'In 2024, 62% of people used the internet.'))], [both, onlyFixes]);
});

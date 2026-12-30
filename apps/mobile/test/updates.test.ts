import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkPage, eventKey, parseDate, type DuView, type FeedRelease } from '@unfoldit/core';
import { Vault, cursor, received, releases } from '@unfoldit/store';
import { paper } from '../../../packages/store/test/samples.ts';
import feed from '@unfoldit/fixtures/feed/feed.json' with { type: 'json' };
import { moveNotice, newDuCase, newTextCase, onsText, relinkFor, surveyText, textOf } from '../src/case/build.ts';
import { paperNews } from '../src/case/document.ts';
import { Updates, packagedGet, type Get } from '../src/updates-core.ts';
import { NEW, OLD, SEVEN, SUP, actions, digest, draft, du, publisher, upgraded, world, worldOf } from './world.ts';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const own = (id: string, text = onsText, here: Parameters<typeof newTextCase>[7] = []) => newTextCase(id, 'text', 'check', id, 'Your text', text, undefined, here);
const updatesIn = async (w: { vault: Awaited<ReturnType<typeof world>>['vault'] }, id: string) => (await w.vault.history(id)).filter((h) => h.note.kind === 'update').length;

test('the feed file is made from the release files', () => { execFileSync(process.execPath, [join(import.meta.dirname, '../../../scripts/make-feed.mjs'), '--check']); });

test('(a) your paragraph, saved before the update: nothing before, one review after, and none after a restart', async () => {
  const w = await world();
  await w.vault.createCase(own('mine'));
  assert.deepEqual([actions(await w.get('mine')), draft(await w.get('mine')).updates], [[], []]);
  assert.ok(draft(await w.get('mine')).rows[0]!.status === 'automatic');
  assert.deepEqual(await w.updates.check(), { ok: true, added: 1 });
  assert.equal(await w.updates.review(w.vault), 1);
  const c = await w.get('mine');
  assert.deepEqual(actions(c), SEVEN); assert.equal(textOf(c.documents), onsText, 'the text did not change');
  assert.equal(draft(c).updates![0]!.how, 'arrived');
  for (const e of draft(c).effects) assert.ok(e.reason.length > 10);
  assert.deepEqual(c.reviews.filter((r) => r.state === 'open').length, 3);
  assert.equal(await w.updates.review(w.vault), 0); assert.deepEqual(await w.updates.check(), { ok: true, added: 0 }); assert.equal(await w.updates.review(w.vault), 0);
  assert.deepEqual([c.revision, (await w.get('mine')).revision, await updatesIn(w, 'mine')], [2, 2, 1]);
});
test('(b) the same paragraph from a real Phase 2 vault', async () => {
  const w = await world(), { vault } = await upgraded();
  const before = (await vault.openCase('p2-ons'))!;
  assert.deepEqual([before.basis, before.revision, before.evaluation.rulesVersion, draft(before).effects.length], ['corrected', 1, 'round-9', 0]);
  await w.updates.check(); await w.updates.review(vault);
  const c = (await vault.openCase('p2-ons'))!;
  assert.deepEqual(actions(c), SEVEN); assert.equal(draft(c).updates![0]!.how, 'earlier-figure'); assert.equal(textOf(c.documents), onsText);
  assert.equal(await w.updates.review(vault), 0); assert.equal(await updatesIn({ vault }, 'p2-ons'), 1);
  assert.equal((await vault.history('p2-ons')).at(-1)!.evaluation.rulesVersion, 'round-9', 'the old result keeps the version it was made with');
  assert.deepEqual(actions((await vault.openCase('p2-example'))!), SEVEN); assert.equal((await vault.listCases()).length, 5);
});
test('(c) the same paragraph pasted after the update', async () => {
  const w = await world();
  await w.updates.check(); await w.vault.createCase(own('mine', onsText, await w.updates.here())); await w.updates.review(w.vault);
  const c = await w.get('mine');
  assert.deepEqual(actions(c), SEVEN); assert.deepEqual([c.revision, draft(c).updates![0]!.how], [1, 'earlier-figure']);
  assert.equal(await w.updates.review(w.vault), 0);
});
test('an unrelated 62%, a quotation of the old edition and an already corrected text get no new number', async () => {
  const w = await world(), ref = '\n\n[1] Office for National Statistics, Time use in the public sector, February 2024.';
  await w.vault.createCase(own('other', 'A staff survey by Harrow Council found that 62% of its librarians enjoyed their work.'));
  await w.vault.createCase(own('quote', `The October 2024 release printed “supervisors stated that 62% of time spent on staff management was ‘very important’” [1].${ref}`));
  await w.updates.check(); await w.updates.review(w.vault);
  const other = await w.get('other');
  assert.deepEqual([other.revision, other.events[0]!.outcome], [1, 'irrelevant'], 'no new version of a case it does not concern');
  assert.ok(draft(await w.get('quote')).effects.every((e) => e.to === null)); assert.equal((await w.get('quote')).uses.length, 1);
  await w.vault.createCase(own('right', `Supervisors rated 65% of staff management time as very important [1].${ref}`, await w.updates.here()));
  const right = await w.get('right');
  assert.deepEqual([draft(right).rows[0]!.status, draft(right).effects.map((e) => e.action), draft(right).attention], ['automatic', ['keep'], false]);
});

test('a rejected correction is never proposed, and a later yes opens one review', async () => {
  const w = await world(), { vault } = await upgraded();
  await w.updates.check(); await w.updates.review(vault);
  let c = (await vault.openCase('p2-no'))!;
  assert.ok(draft(c).effects.every((e) => e.to === null), 'neither 65% nor "above"'); assert.equal(draft(c).rows[0]!.status, 'rejected');
  assert.equal(await w.updates.review(vault), 0);
  assert.ok((await vault.decideLink('p2-no', c.revision, c.uses[0]!.id, { choice: 'confirm', claimId: SUP, evidenceVersionId: NEW }, relinkFor(c, c.uses[0]!.id))).ok);
  c = (await vault.openCase('p2-no'))!;
  assert.deepEqual(actions(c).slice(0, 2), SEVEN.slice(0, 2)); assert.equal(draft(c).effects.filter((e) => e.action === 'change').length, 2);
  // Rejecting after the review takes the proposals away again, and resetting asks.
  await vault.decideLink('p2-no', c.revision, c.uses[0]!.id, { choice: 'reject', claimId: SUP, evidenceVersionId: NEW }, relinkFor(c, c.uses[0]!.id));
  assert.ok(draft((await vault.openCase('p2-no'))!).effects.every((e) => e.to === null));
  c = (await vault.openCase('p2-no'))!;
  await vault.resetLink('p2-no', c.revision, c.uses[0]!.id, relinkFor(c, c.uses[0]!.id));
  assert.equal(draft((await vault.openCase('p2-no'))!).effects[0]!.action, 'ask');
});
test('a Phase 2 yes to the corrected figure still counts', async () => {
  const w = await world(), { vault } = await upgraded();
  await w.updates.check(); await w.updates.review(vault);
  const c = (await vault.openCase('p2-yes'))!;
  assert.equal(draft(c).rows[0]!.status, 'confirmed'); assert.deepEqual(actions(c).slice(0, 2), SEVEN.slice(0, 2));
});
test('two copies of one passage are decided one by one', async () => {
  const w = await world(), line = 'Supervisors rated 62% of staff management time as very important [1].';
  await w.vault.createCase(own('two', `${line}\n\n${line}\n\n[1] Office for National Statistics, Time use in the public sector, February 2024.`));
  let c = await w.get('two');
  await w.vault.decideLink('two', 1, c.uses[0]!.id, { choice: 'reject', claimId: SUP, evidenceVersionId: OLD }, relinkFor(c, c.uses[0]!.id));
  await w.updates.check(); await w.updates.review(w.vault); c = await w.get('two');
  assert.deepEqual(draft(c).effects.map((e) => e.to), [null, '65%']);
});
test('a figure that only the new reader finds: Yes and No both work on a Phase 2 case', async () => {
  for (const choice of ['confirm', 'reject'] as const) {
    const { vault, db } = await upgraded(), c = (await vault.openCase('p2-extra'))!, n = c.uses.length;
    const row = draft(c).rows.find((r) => r.offer ?? r.linked)!, offer = (row.offer ?? row.linked)!;
    assert.ok((await vault.decideLink('p2-extra', 1, row.useId, { choice, claimId: offer.claimId, evidenceVersionId: offer.evidenceVersionId }, relinkFor(c, row.useId))).ok);
    const now = (await vault.openCase('p2-extra'))!;
    assert.deepEqual([now.uses.length, now.links.length, now.revision, now.evaluation.rulesVersion], [n + 1, n + 1, 2, 'public-13']);
    assert.equal((await db.all('PRAGMA foreign_key_check')).length, 0);
  }
});

test('demo cases: made-up updates stay in their own demo, from their own position', async () => {
  const w = await world(), demo = async (id: string) => w.vault.createDemo({ id, bundle: 'demo-1', position: 0 }, [newTextCase(`${id}-ons`, 'ons', 'check', 'x', 'ONS', onsText, undefined, [], id), newDuCase(`${id}-du`, 'x', 'check', false), newTextCase(`${id}-survey`, 'text', 'check', 'x', 'x', surveyText, undefined, [], id)]);
  await w.vault.createCase(newDuCase('plain', 'DU', 'check', false)); await w.vault.createCase(own('mine'));
  await w.updates.check(); await w.updates.review(w.vault); // the ordinary feed has the correction already
  await demo('d1'); await w.updates.review(w.vault);
  assert.deepEqual(actions(await w.get('d1-ons')), [], 'a fresh demo starts before the correction');
  assert.equal(await w.updates.nextForDemo(w.vault, 'd1'), 'loaded');
  assert.deepEqual(actions(await w.get('d1-ons')), SEVEN); assert.deepEqual([(await w.get('d1-du')).revision, (await w.get('d1-survey')).revision], [1, 1]);
  assert.equal(await w.updates.nextForDemo(w.vault, 'd1'), 'loaded');
  const d = await w.get('d1-du');
  assert.deepEqual([du(d).reasons.find((r) => r.when === 'covered')!.dates, d.revision], [['2026-12-21'], 2]);
  assert.match(d.documents.at(-1)!.lines[1]!.text!, /MADE UP/);
  const text = textOf((await w.get('d1-survey')).documents);
  assert.equal(await w.updates.nextForDemo(w.vault, 'd1'), 'loaded'); assert.equal(await w.updates.nextForDemo(w.vault, 'd1'), 'no-more');
  const s = await w.get('d1-survey');
  assert.deepEqual(draft(s).effects.map((e) => e.action), ['unsupported', 'keep']); assert.match(draft(s).effects[1]!.reason, /Another one still supports/);
  assert.equal(draft(s).attention, true); assert.equal(textOf(s.documents), text, 'the words stay');
  assert.deepEqual(s.reviews.map((r) => r.state).sort(), ['none', 'open']);
  await demo('d2');
  assert.deepEqual([actions(await w.get('d2-ons')), (await w.get('d2-du')).revision], [[], 1]);
  assert.deepEqual([(await w.get('plain')).revision, du(await w.get('plain')).reasons.find((r) => r.when === 'covered')!.dates, (await w.get('mine')).events.map((e) => e.key)], [1, ['2026-12-20'], ['public-1#ons-2024-11-21-supervisors']]);
});

test('a notice newer than the packaged pages moves the date too', async () => {
  const w = await world(); await w.vault.createDemo({ id: 'n', bundle: 'demo-1', position: 0 }, [newDuCase('n-du', 'x', 'check', false)].map((c) => ({ ...c, scenarioId: 'n' })));
  for (let i = 0; i < 2; i++) await w.updates.nextForDemo(w.vault, 'n');
  const c = await w.get('n-du'), e = c.events.at(-1)!, old = e.release.change; assert.ok(old.kind === 'notice');
  const notice = { ...old.notice, id: 'demo-du-2026-12-30', issued: '2026-12-30', extends: old.notice.id, fields: { lastAdmissionDate: { value: { type: 'date' as const, value: parseDate('2026-12-23')! }, quote: 'x' } } };
  const v = moveNotice(c, { ...e, key: 'later', release: { ...e.release, change: { kind: 'notice', notice } } })!.evaluation;
  assert.deepEqual([(v.result as DuView).reasons.find((r) => r.when === 'covered')!.dates, v.checkedOn], [['2026-12-23'], '2026-12-30']);
});
test('the request is the same whatever cases there are', async () => {
  const a = await world(), b = await world();
  await a.vault.createCase(own('secret', 'SECRETWORD 62%')); await b.vault.createCase(newDuCase('d', 'DU', 'check', false)); await b.vault.createCase(own('e'));
  for (const w of [a, b]) { await w.updates.check(); await w.updates.review(w.vault); await w.updates.check(); }
  assert.deepEqual(a.asked, b.asked);
  assert.deepEqual(a.asked, ['/v1/bundles/public-1/manifest', '/v1/bundles/public-1/events?after=0&limit=20', a.asked[2], '/v1/releases/ons-tus-2024.2024-11-21', '/v1/bundles/public-1/manifest']);
});
const bent = (page: (p: { bundle: string; events: Record<string, unknown>[]; next: number }) => void, release: (t: string) => string = (t) => t): Get => async (path) => { const text = await packagedGet(path); if (!path.includes('/bundles/')) return release(text); const p = JSON.parse(text) as Parameters<typeof page>[0]; page(p); return JSON.stringify(p); };
test('a bad page is refused whole, and the number does not move', async () => {
  for (const [name, get] of [
    ['digest', bent(() => undefined, (t) => t.replace('"65"', '"66"'))], ['size', bent(() => undefined, (t) => `${t} `)], ['gap', bent((p) => { p.events[0]!['seq'] = 2; p.next = 2; })], ['other-bundle', bent((p) => { p.bundle = 'demo-1'; })],
    ['schema', bent((p) => { p.events[0]!['type'] = 'news'; })], ['other-release', bent((p) => { p.events[0]!['revision'] = '2024-11-22'; })], ['schema', async () => '<html>'], ['unavailable', async () => { throw new Error('no route'); }],
  ] as const) {
    const w = await world(get);
    assert.deepEqual(await w.updates.check(), { ok: false, problem: name });
    const c = await cursor(w.pub, 'public-1'); assert.deepEqual([c.seq, c.checkedAt, c.problem, (await received(w.pub, 'public-1')).length], [0, null, name, 0], name);
  }
});
test('made-up news in the public feed is refused, even when every digest fits', async () => {
  const text = feed.releases['demo-du.2026-12-16'], e = { ...feed.bundles['demo-1'][1]!, bundle: 'public-1', seq: 1 };
  assert.deepEqual(await checkPage({ bundle: 'public-1', after: 0, page: JSON.stringify({ bundle: 'public-1', after: 0, events: [e], next: 1, more: false }), releases: new Map([[e.release, text]]), digest }), { ok: false, problem: 'simulated-in-public' });
  assert.equal(eventKey(e as never), 'public-1#demo-du-2026-12-16');
});
test('the same version with other content is refused; unplugged keeps the last good state', async () => {
  let get: Get = packagedGet; const w = await world((p) => get(p));
  await w.updates.check(); const good = await cursor(w.pub, 'public-1'), kept = await releases(w.pub);
  const other = feed.releases['ons-tus-2024.2024-11-21'].replace('"65"', '"66"'), d = await digest(other);
  get = async (path) => (path.includes('/releases/') ? other : JSON.stringify({ bundle: 'public-1', after: 1, events: [{ ...feed.bundles['public-1'][0]!, id: 'again', seq: 2, bytes: d.bytes, digest: d.sha256 }], next: 2, more: false }));
  assert.deepEqual(await w.updates.check(), { ok: false, problem: 'changed-content' });
  get = async () => { throw new Error('unplugged'); };
  assert.deepEqual(await w.updates.check(), { ok: false, problem: 'unavailable' });
  const now = await w.updates.state();
  assert.deepEqual([now.seq, now.checkedAt, now.problem], [1, good.checkedAt, 'unavailable']); assert.deepEqual(await releases(w.pub), kept);
});
test('private work that was left undone is finished later, once, with nothing new downloaded', async () => {
  const w = await world();
  await w.vault.createCase(own('one')); await w.vault.createCase(own('two'));
  w.updates.paused = true; await w.updates.check(); assert.equal(await w.updates.review(w.vault), 0); assert.equal((await w.get('one')).events.length, 0);
  w.updates.paused = false;
  await Promise.all([w.updates.review(w.vault), w.updates.review(w.vault)]);
  for (const id of ['one', 'two']) assert.deepEqual([(await w.get(id)).revision, await updatesIn(w, id)], [2, 1]);
});
test('old receipt and event rows stay, and never stand for a new update', async () => {
  const w = await world(), { vault, db } = await upgraded();
  await db.run("INSERT INTO applied_event (event_id, case_id, applied_at) VALUES ('ons-2024-11-21-supervisors','p2-ons','2026-12-30')");
  await db.run("INSERT INTO receipt (id, case_id, revision, state, detail, created_at) VALUES ('sample-receipt','p2-ons',1,'unknown','{}','2026-12-30')");
  assert.deepEqual((await vault.openCase('p2-ons'))!.events, []);
  await w.updates.check(); await w.updates.review(vault);
  assert.deepEqual(actions((await vault.openCase('p2-ons'))!), SEVEN);
  assert.equal((await db.all("SELECT * FROM applied_event WHERE bundle IS NULL")).length, 1); assert.equal((await db.all('SELECT * FROM receipt WHERE attempt_id IS NULL')).length, 1);
});

// Phase 5: a paper of pages. No linker exists yet, so no update may be used up for it.
const aPaper = (id: string) => paper(id, 2);
/** Stands in for Phase 6, which is the only thing that may switch linking of papers on. It looks at the update and finds nothing that concerns the paper. */
async function withDocumentLinking<T>(updates: Updates, work: () => Promise<T>, calls: string[] = []): Promise<T> {
  updates.documentLinker = (c) => { calls.push(c.id); return null; };
  try { return await work(); } finally { updates.documentLinker = null; }
}
/** The app started again: nothing in memory, no network, the same two databases. */
const restarted = (w: Awaited<ReturnType<typeof world>>) => ({ updates: new Updates({ get: async () => { throw new Error('no download after a restart'); }, digest, verify: async () => false, now: w.clock.now, publicDb: async () => w.pub }), vault: new Vault(w.db, w.clock.now) });
test('an update that comes before linking exists is not used up', async () => {
  const w = await world(), calls: string[] = [];
  await w.vault.createCase(aPaper('paper')); await w.vault.watch('paper', 'ons-tus-2024', 'exact'); await w.vault.createCase(own('mine'));
  assert.deepEqual(await w.updates.check(), { ok: true, added: 1 });
  assert.equal(await w.updates.review(w.vault), 1, 'a text beside it is reviewed as always');
  assert.deepEqual((await w.get('paper')).events, [], 'nothing recorded');
  assert.deepEqual([(await w.get('paper')).revision, (await w.get('mine')).events.length], [1, 1]);
  const { updates, vault } = restarted(w);
  assert.equal(await updates.review(vault), 0); assert.deepEqual((await vault.openCase('paper'))!.events, []);
  assert.equal(await updates.afterWaiting(vault, 'paper', async () => 'sent'), 'sent'); assert.deepEqual((await vault.openCase('paper'))!.events, [], 'a send does not use it up either');
  await withDocumentLinking(updates, () => updates.review(vault), calls);
  assert.deepEqual(calls, ['paper'], 'the linker looked once, and never at the text');
  const c = (await vault.openCase('paper'))!;
  assert.deepEqual([c.events.length, c.events[0]!.outcome, c.events[0]!.key, c.revision], [1, 'irrelevant', 'public-1#ons-2024-11-21-supervisors', 1]);
  await updates.review(vault); await withDocumentLinking(updates, () => updates.review(vault), calls);
  assert.equal((await vault.openCase('paper'))!.events.length, 1); assert.deepEqual(calls, ['paper']);
  assert.deepEqual(await cursor(w.pub, 'public-1').then((x) => x.seq), 1, 'the public number never moves back');
});
test('a paper saved after the update waits for the same review', async () => {
  const w = await world();
  await w.updates.check(); await w.updates.review(w.vault);
  await w.vault.createCase(aPaper('late')); await w.vault.watch('late', 'ons-tus-2024', 'exact');
  await w.updates.review(w.vault); assert.deepEqual((await w.get('late')).events, []);
  await withDocumentLinking(w.updates, () => w.updates.afterWaiting(w.vault, 'late', async () => undefined));
  assert.equal((await w.get('late')).events.length, 1);
  await withDocumentLinking(w.updates, () => w.updates.review(w.vault)); assert.equal((await w.get('late')).events.length, 1);
});
test('a failing linker is not a reason to record anything', async () => {
  const w = await world();
  await w.vault.createCase(aPaper('paper')); await w.vault.watch('paper', 'ons-tus-2024', 'exact'); await w.updates.check();
  w.updates.documentLinker = () => { throw new Error('the linker broke'); };
  await assert.rejects(w.updates.review(w.vault), /the linker broke/);
  w.updates.documentLinker = null;
  assert.deepEqual((await w.get('paper')).events, []);
});
test.todo('Phase 6: a link the user rejected stays rejected when an update comes for a paper, and one later yes opens exactly one review');
test.todo('Phase 6: a paper that quotes the old edition gets no new number, and a paper that already has the corrected figure is only told to keep it');
test('whoever is reading aloud is told when something new was kept or taken in, and not otherwise', async () => {
  const w = await world(); let told = 0; const off = w.updates.onChange(() => { told++; });
  await w.updates.check(); assert.equal(told, 1);
  await w.updates.check(); assert.equal(told, 1);
  off();
});

// Phase 8: real notices, and photographed papers that watch a source.
const noticeOf = (id: string, until: string, more: { event?: string; simulated?: boolean } = {}): FeedRelease => ({ schema: 1, id: `du-admissions.${id}`, source: 'du-admissions', version: id, type: 'date-change', simulated: !!more.simulated, title: 'Extension', issuer: 'University of Delhi, Admission Branch', published: '2026-12-30', retrieved: '2026-12-30', note: { en: 'Moved.', hi: 'बदला।' },
  change: { kind: 'notice', notice: { id: `du-${id}`, title: 'Extension', issuer: 'University of Delhi, Admission Branch', event: more.event ?? 'phd-admission-2026-27', phase: 'Phase I', issued: parseDate('2026-12-30')!, extends: 'du-2026-12-15', scope: { kind: 'group', label: 'few departments', fact: 'officialCoverage' }, fields: { lastAdmissionDate: { value: { type: 'date', value: parseDate(until)! }, quote: `till ${until}` } } } } });
test('a real notice reaches a private case, and is not called made up', async () => {
  const p = publisher('public-1', [noticeOf('2026-12-30', '2026-12-24')]), w = await worldOf(p);
  await w.vault.createCase(newDuCase('d', 'DU', 'check', false)); await w.vault.createCase(newDuCase('quiet', 'DU', 'check', false)); await w.vault.watch('d', 'du-admissions', 'exact');
  assert.ok((await w.updates.check()).ok); await w.updates.review(w.vault);
  const c = await w.get('d'), page = c.documents.at(-1)!;
  assert.deepEqual([c.revision, du(c).reasons.find((r) => r.when === 'covered')!.dates, page.sourceId, page.sourceDigest], [2, ['2026-12-24'], 'du-2026-12-30', 'update-2026-12-30']);
  assert.deepEqual((await w.vault.alerts()).map((g) => g.caseId), ['d'], 'an alert only where the source is watched'); assert.equal((await w.get('quiet')).revision, 2);
  await p.add(noticeOf('2026-12-30.2', '2026-12-29', { event: 'ug-admission' })); await w.updates.check(); await w.updates.review(w.vault);
  assert.deepEqual([(await w.get('d')).revision, (await w.get('d')).events.at(-1)!.outcome], [2, 'irrelevant'], 'another event');
  const e = c.events.at(-1)!; assert.equal(moveNotice(c, { ...e, key: 'again' }), null, 'the same notice twice');
  assert.equal(moveNotice(c, { ...e, key: 'x', release: noticeOf('2026-12-31', '2026-12-31', { simulated: true }) }), null, 'made up, and not a demo');
});
test('a photographed paper is told that its source published something, and is not judged', async () => {
  const w = await world(); w.updates.documentLinker = paperNews;
  for (const id of ['watched', 'none', 'other']) await w.vault.createCase(aPaper(id));
  await w.vault.watch('watched', 'ons-tus-2024', 'exact'); await w.vault.watch('other', 'du-admissions', 'exact');
  const before = await w.get('watched'); await w.updates.check(); await w.updates.review(w.vault); await w.updates.review(w.vault);
  const c = await w.get('watched'), { note } = (await w.vault.history('watched'))[0]!;
  assert.deepEqual([c.revision, note.kind, c.events.length], [2, 'source-news', 1]); assert.deepEqual([c.documents, c.evaluation], [before.documents, before.evaluation]);
  assert.deepEqual((await w.vault.alerts()).map((g) => [g.caseId, g.events.length]), [['watched', 1]]);
  for (const id of ['none', 'other']) assert.deepEqual([(await w.get(id)).revision, (await w.get(id)).events], [1, []], id);
  await w.vault.watch('none', 'ons-tus-2024', 'exact'); await w.updates.review(w.vault); assert.equal((await w.get('none')).revision, 2, 'a later choice still brings it');
});

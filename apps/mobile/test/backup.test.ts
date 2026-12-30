/** Every row of the recovery table, against the real server, and a cut at every single request. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import type { Vault } from '@unfoldit/store';
import { DatabaseSync } from 'node:sqlite';
import { BackupError, openOf, type Problem } from '../src/backup-core.ts';
import { acceptChange, declineChange, newDuCase, newTextCase, onsText, textOf } from '../src/case/build.ts';
import { readable } from '../src/case/readable.ts';
import { approvalFor, newContent } from '../src/case/office.ts';
import { phoneTools, startServer } from './backup-tools.ts';
import { SEVEN, actions, draft, world } from './world.ts';

let server: Awaited<ReturnType<typeof startServer>>;
before(async () => { server = await startServer(); }); after(() => server.stop());
const problem = (p: Problem) => (e: unknown) => e instanceof BackupError && e.problem === p;
const phone = async (name?: string) => { const w = await world(); return Object.assign(phoneTools(server.address, name), w); };
type Phone = Awaited<ReturnType<typeof phone>>;
const own = (id: string, words = onsText) => newTextCase(id, 'text', 'check', `Title of ${id}`, 'Your text', words, undefined, []);
const on = async (p: Phone, level: 'index' | 'evidence' | 'originals' = 'originals') => { const code = await p.backup.prepare(); await p.backup.turnOn(p.vault, code, level); return code; };
const ids = async (v: Vault) => (await v.listCases()).map((c) => c.id).sort();
const change = async (p: Phone, id: string) => { const c = await p.get(id), e = draft(c).effects.find((x) => x.action === 'change')!, r = acceptChange(c, e); assert.ok(r.ok); await p.vault.saveText(id, c.revision, r.change); };

test('backup from before the correction: one new review on the new phone, and the server read nothing', async () => {
  const a = await phone('My secret phone name'); await a.vault.createCase(own('t1', `${onsText}\nZEBRA-MARKER`)); const code = await on(a);
  const b = await phone(), look = await b.backup.look(code);
  assert.deepEqual([look.cases, look.originals, look.level, look.deleted, look.phones.map((p) => p.name)], [1, 0, 'originals', 0, ['My secret phone name', 'Test phone']]);
  assert.deepEqual(await ids(b.vault), [], 'looking brings nothing back');
  assert.equal((await b.backup.restore(b.vault)).added, 1);
  assert.equal(await b.updates.receive('public-1').then((r) => r.ok), true); assert.equal(await b.updates.review(b.vault), 1);
  assert.deepEqual(actions(await b.get('t1')), SEVEN); assert.equal(await b.updates.review(b.vault), 0, 'only once');
  const raw = Buffer.concat([...readdirSync(server.folder).map((f) => readFileSync(join(server.folder, f))), ...a.sent, ...b.sent]);
  for (const word of ['ZEBRA-MARKER', 'Title of', 'secret phone', 't1"', code, code.replaceAll('-', ''), a.kept!.key.toString('hex'), a.kept!.key.toString('base64')]) assert.equal(raw.includes(word), false, word);
});
test('a decision that was backed up is not asked again', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await a.updates.receive('public-1'); await a.updates.review(a.vault);
  await change(a, 't1'); { const c = await a.get('t1'), d = declineChange(c, draft(c).effects.find((e) => e.action === 'change')!)!; await a.vault.declineEdit('t1', c.revision, d.edit, d.change); }
  const code = await on(a), b = await phone(); await b.backup.look(code); await b.backup.restore(b.vault);
  await b.updates.receive('public-1'); assert.equal(await b.updates.review(b.vault), 0);
  const [x, y] = [await a.get('t1'), await b.get('t1')]; assert.equal(textOf(y.documents), textOf(x.documents)); assert.deepEqual([y.edits, y.declined, y.revision], [x.edits, x.declined, x.revision]);
});
test('decided offline and lost before the backup: the time of the backup is told, no approval is left, and nothing is sent again', async () => {
  const a = await phone(); await a.vault.createCase(newDuCase('d1', 'DU', 'check', false)); await a.vault.createCase(own('t1')); await a.updates.receive('public-1'); await a.updates.review(a.vault);
  const digest = async () => 'f'.repeat(64), c = await a.get('d1'); await a.vault.saveOffice('d1', await newContent(c, digest), 'edited');
  assert.equal(await a.vault.approve(approvalFor('a1', c, (await a.vault.office('d1')).draft!)), 'approved');
  const code = await on(a); await change(a, 't1');
  a.fail = () => 'before'; await assert.rejects(a.backup.backUp(a.vault), problem('unavailable')); assert.equal((await a.vault.settings())['backup-problem'], 'unavailable');
  const b = await phone(); await b.backup.look(code); const r = await b.backup.restore(b.vault);
  assert.equal((await b.vault.settings())['restored'], r.made); assert.deepEqual((await b.get('d1')).restored, { cutoff: r.made });
  assert.equal(draft(await b.get('t1')).effects[0]!.action, 'change', 'the later decision is unknown, so it is open again');
  assert.equal((await b.vault.office('d1')).approval!.ended, 'restored');
  const d = await b.get('d1'); assert.equal(await b.vault.approve(approvalFor('a2', d, (await b.vault.office('d1')).draft!)), 'restored');
});
test('a deletion that is newer than the backup is applied before anything is shown', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await a.vault.createCase(own('t2')); const code = await on(a);
  await a.vault.deleteCase('t2'); await a.backup.tellDeletions(a.vault); assert.deepEqual(await a.vault.untoldDeletions(), []);
  const b = await phone(), look = await b.backup.look(code); assert.deepEqual([look.cases, look.deleted], [1, 1]);
  await b.backup.restore(b.vault); assert.deepEqual(await ids(b.vault), ['t1']);
  await b.backup.backUp(b.vault); assert.equal((await b.backup.overview()).deletions.length, 1);
  assert.equal((await a.backup.backUp(a.vault)).cases, 1);
});
test('index only: watches and links are back, updates wait, and the same words reconnect it', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await a.vault.watch('t1', 'ons-tus-2024', 'exact'); const code = await on(a, 'index');
  const b = await phone(); assert.equal((await b.backup.look(code)).level, 'index'); await b.backup.restore(b.vault);
  const c = await b.get('t1'); assert.equal(c.missing, 1); assert.equal(c.links.length, (await a.get('t1')).links.length); assert.equal((await b.vault.watches('t1')).length, 1);
  await b.updates.receive('public-1'); assert.equal(await b.updates.review(b.vault), 0); assert.equal(await b.vault.evaluated('public-1'), null, 'nobody says that everything was looked at');
  assert.equal(await b.vault.reconnect('t1', onsText, b.tools.digest), 'done'); assert.equal(await b.updates.review(b.vault), 1); assert.deepEqual(actions(await b.get('t1')), SEVEN);
});
test('a cut at every single request leaves the last good backup, and the next try finishes', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await a.vault.createCase(own('t2')); const code = await on(a);
  const n = async () => { const from = a.calls.length; await a.backup.backUp(a.vault); return a.calls.length - from; };
  await a.vault.pin('t1', true); const steps = await n(); assert.ok(steps >= 6);
  for (const how of ['before', 'after'] as const) for (let cut = 0; cut < steps; cut++) {
    await a.vault.pin('t1', cut % 2 === 0); await a.vault.pin('t2', cut % 2 === 1);
    const from = a.calls.length; a.fail = (_, i) => (i === from + cut ? how : null);
    await assert.rejects(a.backup.backUp(a.vault), problem('unavailable')); a.fail = null;
    const b = await phone(); const l = await b.backup.look(code); await b.backup.restore(b.vault); assert.deepEqual(await ids(b.vault), ['t1', 't2']); await b.backup.turnOff(b.vault, null);
    const done = await a.backup.backUp(a.vault); assert.deepEqual(done.choices, [], `cut ${how} ${cut}: no false conflict`); assert.ok(done.number >= l.number); assert.equal((await a.vault.settings())['backup-problem'], '');
  }
  assert.equal(await n() < steps, true, 'nothing new is not a new backup');
});
test('a wrong code, a damaged object and a missing one are named, and nothing is brought back', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await a.vault.createCase(own('t2')); const code = await on(a), b = await phone();
  await assert.rejects(b.backup.look('AAAA'), problem('wrong-code')); await assert.rejects(b.backup.look(code.replace(/^./, (x) => (x === 'A' ? 'B' : 'A'))), problem('wrong-code')); assert.equal(b.backup.on, false);
  await b.backup.look(code.toLowerCase().replaceAll('-', ' ')); let gets = 0; const call = b.tools.call;
  b.tools.call = async (...x) => { const r = await call(...x); if (x[1].includes('/objects/') && ++gets === 3) { const body = Uint8Array.from(r.body); body[40]! ^= 1; return { ...r, body }; } return r; };
  await assert.rejects(b.backup.restore(b.vault), problem('damaged')); assert.deepEqual(await ids(b.vault), []);
  b.tools.call = call; assert.equal((await b.backup.restore(b.vault)).added, 2);
});
test('the old phone is refused after it was taken off, also when it comes back later', async () => {
  const a = await phone('Old'); await a.vault.createCase(own('t1')); const code = await on(a);
  const b = await phone('New'), look = await b.backup.look(code), old = look.phones.find((p) => p.name === 'Old')!; await b.backup.restore(b.vault);
  await assert.rejects(a.backup.takeOff(look.phones.find((p) => p.me)!.id, 'A'.repeat(32)), problem('wrong-code'));
  await b.backup.takeOff(old.id, code);
  await change(a, 't1').catch(() => undefined); await a.vault.createCase(own('late'));
  for (const f of [() => a.backup.backUp(a.vault), () => a.backup.overview(), () => a.backup.restore(a.vault), () => a.backup.takeOff(look.phones.find((p) => p.me)!.id, code)]) await assert.rejects(f(), problem('revoked'));
  assert.deepEqual(await ids(a.vault), ['late', 't1'], 'its own cases stay on it: an offline phone cannot be erased for certain');
  assert.equal((await b.backup.backUp(b.vault)).cases, 1); await a.backup.turnOff(a.vault, null); assert.equal(a.backup.on, false);
});
test('two phones that changed the same case: a choice, and nothing is lost before or after it', async () => {
  const a = await phone('A'); await a.vault.createCase(own('t1')); await a.vault.createCase(own('t2')); const code = await on(a), b = await phone('B'); await b.backup.look(code); await b.backup.restore(b.vault);
  await b.vault.pin('t1', true); await b.vault.createCase(own('new')); await b.backup.backUp(b.vault);
  await a.vault.pin('t2', true); { const r = await a.backup.backUp(a.vault); assert.deepEqual([r.choices, r.onlyThere], [[{ id: 't1', kind: 'newer-there' }], 1]); }
  assert.equal((await a.get('t1')).pinned, false);
  await a.vault.watch('t1', 'ons-tus-2024', 'exact'); assert.deepEqual((await a.backup.backUp(a.vault)).choices, [{ id: 't1', kind: 'both' }]);
  const c = await phone(); await c.backup.look(code); await c.backup.restore(c.vault); assert.deepEqual([await ids(c.vault), (await c.get('t1')).pinned, (await c.get('t2')).pinned], [['new', 't1', 't2'], true, true], 'until then the backup has the other one');
  await a.backup.resolve(a.vault, 't1', 'there'); assert.equal((await a.get('t1')).pinned, true); assert.deepEqual((await a.backup.backUp(a.vault)).choices, []);
  await a.vault.pin('t1', false); await a.backup.backUp(a.vault); await b.vault.watch('t1', 'x', 'exact');
  assert.deepEqual((await b.backup.backUp(b.vault)).choices, [{ id: 't1', kind: 'both' }, { id: 't2', kind: 'newer-there' }]); await b.backup.resolve(b.vault, 't1', 'here'); await b.backup.resolve(b.vault, 't2', 'there');
  assert.deepEqual((await b.backup.backUp(b.vault)).choices, []);
  await b.vault.deleteCase('t2'); await b.backup.backUp(b.vault); assert.deepEqual((await a.backup.backUp(a.vault)).choices.filter((x) => x.id === 't2'), [{ id: 't2', kind: 'deleted-there' }]);
  await a.backup.resolve(a.vault, 't2', 'here'); assert.deepEqual((await a.backup.backUp(a.vault)).choices.filter((x) => x.id === 't2'), []); assert.ok((await ids(a.vault)).includes('t2'));
});
test('an older backup than this phone confirmed is refused', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await on(a); const call = a.tools.call, first = await a.tools.call('GET', '/v1/backup/state');
  await a.vault.pin('t1', true); await a.backup.backUp(a.vault);
  a.tools.call = async (...x) => (x[1].endsWith('/state') ? first : call(...x));
  await assert.rejects(a.backup.backUp(a.vault), problem('rolled-back')); await assert.rejects(a.backup.restore(a.vault), problem('rolled-back'));
});
test('originals travel, are not sent twice, and are checked', async () => {
  const a = await phone(), file = new Uint8Array(70_000).map((_, i) => i % 251); await a.vault.createCase(own('t1'));
  const id = 'photo-0001'; a.disk.set(id, file); await a.db.run("INSERT INTO stored_file (id, case_id, kind, mime, bytes, sha256, state, created_at) VALUES (?,'t1','original','image/jpeg',?,?,'ready','now')", id, file.length, await a.tools.digestBytes(file));
  const code = await on(a); await a.vault.pin('t1', true); a.sent.length = 0; await a.backup.backUp(a.vault); assert.ok(a.sent.every((x) => x.length < 60_000), 'the picture was there already');
  const b = await phone(), look = await b.backup.look(code); assert.equal(look.originals, 1); await b.backup.restore(b.vault); assert.deepEqual(b.disk.get(id), file); assert.equal((await b.vault.filesOf('t1')).length, 1);
  await a.vault.createCase(own('t2')); await a.backup.backUp(a.vault); const c = await phone(); await c.backup.look(code); let gets = 0; c.fail = (x) => (x.startsWith('GET') && x.includes('/objects/') && ++gets === 4 ? 'before' : null);
  await assert.rejects(c.backup.restore(c.vault), problem('unavailable')); assert.deepEqual([[...c.disk.keys()], await ids(c.vault)], [[], []], 'a picture without its case does not stay'); c.fail = null; await c.backup.restore(c.vault); assert.equal(c.disk.size, 1);
});
test('turning it off: with the code everything on the server is gone, without it the code still works', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); const code = await on(a); await a.backup.turnOff(a.vault, null); assert.equal(await a.vault.lastBackup(), null);
  const b = await phone(); assert.equal((await b.backup.look(code)).cases, 1); await assert.rejects(b.backup.turnOff(b.vault, 'B'.repeat(32)), problem('wrong-code')); await b.backup.turnOff(b.vault, code);
  await assert.rejects((await phone()).backup.look(code), problem('wrong-code'));
});
test('the readable copy holds every case, its text and its records, and names the files it leaves out', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await a.vault.createCase(newDuCase('d1', 'DU', 'check', false));
  const r = JSON.parse(JSON.stringify(await readable(a.vault, 'now', a.tools.digest))) as Awaited<ReturnType<typeof readable>>;
  assert.deepEqual(r.cases.map((c) => c.title).sort(), ['DU', 'Title of t1']); const t = r.cases.find((c) => c.title === 'Title of t1')!;
  assert.equal(t.texts[0]!.text, onsText); assert.equal(typeof t.data['evaluation']![0]!['result'], 'object'); assert.ok(t.data['statement_use']!.length > 3);
});
const later = (sql: string) => { const d = new DatabaseSync(join(server.folder, 'backup.db')); d.exec('PRAGMA busy_timeout = 5000'); d.exec(sql); d.close(); };
test('cut off after the server took it, then changed again: the phone knows its own backup', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await on(a); await a.vault.pin('t1', true);
  a.fail = (c) => (c === 'POST /v1/backup/commit' ? 'after' : null); await assert.rejects(a.backup.backUp(a.vault), problem('unavailable')); a.fail = null;
  await a.vault.watch('t1', 'x', 'exact'); assert.deepEqual((await a.backup.backUp(a.vault)).choices, []);
});
test('what waits for a choice is kept, not only shown once', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); const code = await on(a), b = await phone(); await b.backup.look(code); await b.backup.restore(b.vault);
  await b.vault.pin('t1', true); await b.vault.createCase(own('new')); await b.backup.backUp(b.vault); await a.backup.backUp(a.vault);
  assert.deepEqual(openOf(await a.vault.settings()), { choices: [{ id: 't1', kind: 'newer-there' }], onlyThere: 1 });
  await a.backup.resolve(a.vault, 't1', 'there'); assert.deepEqual(openOf(await a.vault.settings()).choices, []); await a.backup.restore(a.vault); assert.equal(openOf(await a.vault.settings()).onlyThere, 0);
});
test('the code of another backup deletes neither', async () => {
  const old = await phone(); await old.vault.createCase(own('t1')); const first = await on(old), a = await phone(); await a.vault.createCase(own('t2')); await on(a);
  await assert.rejects(a.backup.turnOff(a.vault, first), problem('wrong-code')); assert.equal(a.backup.on, true); assert.equal((await old.backup.overview()).head!.number, 1);
});
test('another backup under the same number is refused, also when bringing back; and a commit that is not there afterwards is no backup', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await on(a); const call = a.tools.call, state = JSON.parse(Buffer.from((await call('GET', '/v1/backup/state')).body).toString()) as { head: { manifest: string } };
  a.tools.call = async (...x) => (x[1].endsWith('/state') ? { status: 200, body: Buffer.from(JSON.stringify({ ...state, head: { ...state.head, manifest: 'a'.repeat(64) } })) } : call(...x));
  await assert.rejects(a.backup.restore(a.vault), problem('rolled-back'));
  await a.vault.pin('t1', true); a.tools.call = async (...x) => (x[1].endsWith('/state') ? { status: 200, body: Buffer.from(JSON.stringify(state)) } : call(...x));
  await assert.rejects(a.backup.backUp(a.vault), problem('rolled-back')); assert.equal((await a.vault.lastBackup())!.number, 1);
});
test('a case that was deleted here and not told yet leaves no picture behind', async () => {
  const a = await phone(), file = new Uint8Array(500).fill(7); await a.vault.createCase(own('t1')); a.disk.set('photo-0002', file);
  await a.db.run("INSERT INTO stored_file (id, case_id, kind, mime, bytes, sha256, state, created_at) VALUES ('photo-0002','t1','original','image/jpeg',500,?,'ready','now')", await a.tools.digestBytes(file));
  await on(a); await a.vault.deleteCase('t1'); a.disk.clear(); assert.equal((await a.backup.restore(a.vault)).added, 0); assert.deepEqual([...a.disk.keys()], []);
});
test('a phone follows the level that was chosen on the other one, without a false conflict', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); const code = await on(a), b = await phone(); await b.backup.look(code); await b.backup.restore(b.vault);
  await b.backup.setLevel(b.vault, 'index'); await b.backup.backUp(b.vault); assert.deepEqual((await a.backup.backUp(a.vault)).choices, []); assert.equal((await a.vault.settings())['backup-level'], 'index'); assert.equal((await a.get('t1')).missing, 0);
  await a.backup.setLevel(a.vault, 'evidence'); assert.deepEqual((await a.backup.backUp(a.vault)).choices, []); assert.equal((await (await phone()).backup.look(code)).level, 'evidence');
});
test('the trial still works after a deleted case is gone from the server', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); await a.vault.createCase(own('t2')); const code = await on(a); await a.vault.deleteCase('t2'); await a.backup.tellDeletions(a.vault);
  later("UPDATE deletion SET at = '2020-01-01T00:00:00Z'"); assert.ok((await a.backup.overview()).deletions[0]!.purged); await a.backup.rehearse(code);
});
test('turning on: a lost answer can be tried again with the same code, and a trial that failed is not called good', async () => {
  const a = await phone(); await a.vault.createCase(own('t1')); const code = await a.backup.prepare();
  a.fail = (c) => (c === 'POST /v1/backup/accounts' ? 'after' : null); await assert.rejects(a.backup.turnOn(a.vault, code, 'evidence'), problem('unavailable')); a.fail = null; assert.equal(a.backup.on, false);
  assert.equal((await a.backup.turnOn(a.vault, code, 'evidence')).cases, 1); assert.equal((await (await phone()).backup.look(code)).cases, 1);
  const b = await phone(); await b.vault.createCase(own('t1')); const second = await b.backup.prepare(); let states = 0; b.fail = (c) => (c.endsWith('/state') && ++states === 3 ? 'before' : null);
  await assert.rejects(b.backup.turnOn(b.vault, second, 'evidence'), problem('unavailable')); assert.equal((await b.vault.settings())['backup-problem'], 'unavailable');
});

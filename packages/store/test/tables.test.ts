import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { Connection, DOCUMENT_STEP, PUBLIC_STEPS, StoreError, VAULT_STEPS, Vault, migrate, prepareVault, putReleases, releases, type Db, type Release, type Step } from '../src/index.ts';
import { nodeRaw, openVault } from './node-db.ts';
import { phase2, snapshot } from './phase2.ts';
import { dateFact, du, evaluation, text } from './samples.ts';

const reason = (r: string) => (e: unknown) => e instanceof StoreError && e.reason === r;

test('without the cipher nothing is written', async () => {
  const log: string[] = [], raw = nodeRaw(':memory:', { log });
  await assert.rejects(prepareVault(new Connection(raw), true), reason('no-cipher'));
  assert.deepEqual(log, ['PRAGMA cipher_version']);
});
test('settings that protect the data are on', async () => {
  const { db } = await openVault();
  for (const [name, value] of [['foreign_keys', 1], ['secure_delete', 1], ['temp_store', 2]] as const) assert.equal(Object.values((await db.all(`PRAGMA ${name}`))[0]!)[0], value);
});
test('a newer database is refused and left alone', async () => {
  const { db } = await openVault();
  await db.exec('PRAGMA user_version = 99');
  await assert.rejects(migrate(db, VAULT_STEPS), reason('newer-database'));
  assert.equal((await db.all('PRAGMA user_version'))[0]!['user_version'], 99);
});
test('an interrupted step leaves the version before it, still working', async () => {
  const { db, vault } = await openVault();
  await vault.createCase(du('c1'));
  const bad: Step = ['CREATE TABLE extra (a TEXT)', 'UPDATE case_ SET title = \'changed\'', 'THIS IS NOT SQL'];
  await assert.rejects(migrate(db, [...VAULT_STEPS, bad]));
  assert.equal((await db.all('PRAGMA user_version'))[0]!['user_version'], VAULT_STEPS.length);
  assert.equal((await db.all("SELECT count(*) AS n FROM sqlite_master WHERE name = 'extra'"))[0]!['n'], 0);
  assert.equal((await vault.openCase('c1'))!.title, 'DU withdrawal');
  await migrate(db, [...VAULT_STEPS, ['CREATE TABLE extra (a TEXT)']]);
  assert.equal((await vault.openCase('c1'))!.title, 'DU withdrawal');
});
test('unknown is a named state, and nothing may be known without a value', async () => {
  const { db, vault } = await openVault();
  await vault.createCase(du('c1', { facts: [dateFact('2026-12-18'), { name: 'officialCoverage', state: 'unread', type: null, value: null, standing: 'actual', source: 'notice' }] }));
  assert.deepEqual((await vault.openCase('c1'))!.facts.map((f) => [f.name, f.state, f.value]), [['officialCoverage', 'unread', null], ['withdrawalDate', 'known', '2026-12-18']]);
  const add = (state: string, type: string | null, value: string | null) => db.run("INSERT INTO fact VALUES ('c1',1,?,?,?,?,'actual','user')", `f-${state}-${value}`, state, type, value);
  await assert.rejects(add('known', 'text', null)); await assert.rejects(add('unread', 'text', '')); await assert.rejects(add('maybe', null, null));
  await assert.rejects(db.run("INSERT INTO document_line VALUES ('c1/n1', 3, 'unread', '', NULL)"));
});
test('decimals and dates come back exactly', async () => {
  const { vault } = await openVault(), exact = ['0.1', '62.50000000000000000001', '123456789012345678901234567890', '-0.000000000000000000000000000001'];
  await vault.createCase(du('c1', { facts: exact.map((value, i) => ({ name: `n${i}`, state: 'known', type: 'number', value, standing: 'actual', source: 'user' })) }));
  assert.deepEqual((await vault.openCase('c1'))!.facts.map((f) => f.value), exact);
});
test('foreign keys and uniqueness hold, also for the tables later phases use', async () => {
  const { db, vault } = await openVault(), t = text('t1', '62%');
  await vault.createCase(du('c1')); await vault.createCase(t.made);
  await assert.rejects(vault.createCase(du('c1')));
  await assert.rejects(db.run("INSERT INTO applied_event (event_id, case_id, applied_at) VALUES ('e1','nobody','now')"), reason('broken-link'));
  await db.run("INSERT INTO applied_event (event_id, case_id, applied_at) VALUES ('e1','c1','now')"); await db.run("INSERT INTO applied_event (event_id, case_id, applied_at) VALUES ('e1','t1','now')");
  await assert.rejects(db.run("INSERT INTO applied_event (event_id, case_id, applied_at) VALUES ('e1','c1','later')"));
  await db.run("INSERT INTO edit_decision (use_id, evidence_version_id, new_text, choice, created_at) VALUES (?,?,?,?,?)", t.uses[0]!, 'v', '65%', 'decline', 'now');
  await assert.rejects(db.run("INSERT INTO edit_decision (use_id, evidence_version_id, new_text, choice, created_at) VALUES ('nobody','v','65%','accept','now')"), reason('broken-link'));
  await db.run("INSERT INTO receipt (id, case_id, revision, state, detail, created_at) VALUES ('r1','c1',1,'unknown','{}','now')");
  await assert.rejects(db.run("INSERT INTO receipt (id, case_id, revision, state, detail, created_at) VALUES ('r2','c1',7,'unknown','{}','now')"), reason('broken-link'));
  await assert.rejects(db.run("INSERT INTO receipt (id, case_id, revision, state, detail, created_at) VALUES ('r3','c1',1,'sent?','{}','now')"));
  await db.run("INSERT INTO backup_checkpoint VALUES ('b1','digest','now',NULL)");
  assert.deepEqual((await db.all('SELECT * FROM backup_checkpoint'))[0], { id: 'b1', manifest_digest: 'digest', created_at: 'now', confirmed_at: null });
  await vault.deleteCase('c1'); await vault.deleteCase('t1');
  for (const table of ['applied_event', 'edit_decision', 'receipt']) assert.equal((await db.all(`SELECT count(*) AS n FROM ${table}`))[0]!['n'], 0, table);
});
test('a transaction does not wait for work queued behind it, and others wait for it', async () => {
  const { db } = await openVault(), order: string[] = [];
  const long = db.transaction(async (tx) => { await tx.run("INSERT INTO setting VALUES ('a','1')"); await new Promise((r) => setTimeout(r, 10)); await tx.transaction((x) => x.run("INSERT INTO setting VALUES ('b','2')")); order.push('first'); });
  const after = db.all('SELECT * FROM setting').then((r) => { order.push('second'); return r.length; });
  await long;
  assert.equal(await after, 2);
  assert.deepEqual(order, ['first', 'second']);
});
test('closing lets the running transaction finish, drops what waits, and refuses the rest', async () => {
  const { db, raw } = await openVault(), done: string[] = [];
  let kept: Db | undefined;
  const running = db.transaction(async (tx) => { kept = tx; await tx.run("INSERT INTO setting VALUES ('a','1')"); await new Promise((r) => setTimeout(r, 10)); await tx.run("INSERT INTO setting VALUES ('b','2')"); done.push('running'); });
  const waiting = db.run("INSERT INTO setting VALUES ('c','3')");
  waiting.catch(() => undefined);
  await new Promise((r) => setTimeout(r, 2));
  let rows = 0; const close = raw.close; raw.close = async () => { rows = raw.file.prepare('SELECT * FROM setting').all().length; await close(); };
  const closed = db.close();
  await assert.rejects(waiting, reason('closed'));
  await running; await closed;
  assert.deepEqual([done, rows], [['running'], 2]);
  await assert.rejects(db.all('SELECT 1'), reason('closed'));
  await assert.rejects(db.transaction(async () => undefined), reason('closed'));
  await assert.rejects(kept!.run('SELECT 1'), reason('closed'));
});
test('the public database takes sources only, and a saved version never changes', async () => {
  const db = new Connection(nodeRaw());
  await migrate(db, PUBLIC_STEPS);
  const r: Release = { sourceId: 'du-1', version: '1', title: 't', issuer: 'DU', issued: '2026-12-15', observed: '2026-12-29', digest: 'd', status: 'current', body: '{}' };
  await putReleases(db, [r]); await putReleases(db, [{ ...r, status: 'replaced' }]); await putReleases(db, [{ ...r, digest: 'other', body: 'changed', status: 'withdrawn' }]);
  assert.deepEqual(await releases(db), [r]);
  await db.run("UPDATE release SET status = 'replaced'"); await putReleases(db, [r]);
  assert.equal((await releases(db))[0]!.status, 'replaced', 'a start of the app never makes it current again');
  const names = (await db.all<{ sql: string }>('SELECT sql FROM sqlite_master WHERE sql IS NOT NULL')).map((x) => x.sql).join();
  assert.doesNotMatch(names, /case|use_|choice|watch|decision|staging|setting/i);
});
test('the evaluation is kept exactly as it was shown', async () => {
  const { vault } = await openVault();
  await vault.createCase(du('c1'));
  await vault.saveRevision('c1', 1, { note: { kind: 'fact', to: '2026-12-22' }, facts: [dateFact('2026-12-22')], evaluation: evaluation({ status: 'settled', attention: false, result: { headline: ['50'] }, rulesVersion: 'r2', sourceVersions: { a: '2' } }) });
  const h = await vault.history('c1');
  assert.deepEqual(h.map((x) => [x.revision, x.evaluation.status, x.evaluation.rulesVersion, x.evaluation.sourceVersions, x.evaluation.checkedOn]), [[2, 'settled', 'r2', { a: '2' }, '2026-12-29'], [1, 'split', 'r1', { a: '1' }, '2026-12-29']]);
  assert.ok(Vault);
});

// Phase 5: documents of pages. Only ADD COLUMN and new tables, because a rebuilt table loses its children.
const before = VAULT_STEPS.slice(0, VAULT_STEPS.indexOf(DOCUMENT_STEP));
test('the document step only adds, and never rebuilds a table', () => {
  const sql = DOCUMENT_STEP.join(';\n');
  assert.doesNotMatch(sql, /\bDROP\b|\bRENAME\b|\bUPDATE\b|\bDELETE FROM\b|\bINSERT INTO (?!file_removal)/i);
  for (const s of DOCUMENT_STEP) assert.match(s, /^(ALTER TABLE \w+ ADD COLUMN|CREATE (TABLE|INDEX|TRIGGER|UNIQUE INDEX))\b/, s);
  for (const s of DOCUMENT_STEP.filter((x) => /REFERENCES/.test(x) && /ADD COLUMN/.test(x))) assert.doesNotMatch(s, /NOT NULL|DEFAULT [^N]/, 'a new reference needs a NULL default');
  assert.equal(VAULT_STEPS.at(-1), DOCUMENT_STEP, 'it is the last step, and does not depend on its number');
});
test('a Phase 2 vault keeps every row of every old column, and its cases open as text', async () => {
  const { db, vault } = await phase2(before), was = await snapshot(db);
  assert.ok(Object.values(was).reduce((n, t) => n + t.rows.length, 0) > 100, 'the sample has rows');
  await migrate(db, VAULT_STEPS);
  assert.deepEqual(await snapshot(db, was), was);
  const now = await snapshot(db);
  for (const t of ['stored_file', 'file_removal', 'read_claim', 'staged_page']) assert.deepEqual(now[t]?.rows, [], t);
  assert.ok(now['case_']!.columns.includes('form') && now['document']!.columns.includes('page_id') && now['document_line']!.columns.includes('line_id'));
  const cases = await vault.listCases();
  assert.equal(cases.length, 5); assert.ok(cases.every((c) => c.form === 'text'));
  for (const c of cases) assert.ok(await vault.openCase(c.id), c.id);
  assert.deepEqual((await db.all('PRAGMA foreign_key_check')), []); assert.equal((await db.all('PRAGMA integrity_check'))[0]!['integrity_check'], 'ok');
  assert.equal((await db.all('PRAGMA user_version'))[0]!['user_version'], VAULT_STEPS.length);
});
test('an interruption at each statement of the step leaves the old version working and unchanged', async () => {
  const { db, vault } = await phase2(before), was = await snapshot(db), names = async () => (await db.all('SELECT type, name FROM sqlite_master ORDER BY name')).map((r) => JSON.stringify(r));
  const shape = await names();
  for (let i = 0; i < DOCUMENT_STEP.length; i++) {
    const bad: Step = DOCUMENT_STEP.map((s, j) => (j === i ? 'THIS IS NOT SQL' : s));
    await assert.rejects(migrate(db, [...before, bad]), /syntax error/, `statement ${i}`);
    assert.equal((await db.all('PRAGMA user_version'))[0]!['user_version'], before.length, `statement ${i}`);
    assert.deepEqual(await names(), shape, `statement ${i}`); assert.deepEqual(await snapshot(db), was, `statement ${i}`);
    assert.equal((await db.all('SELECT count(*) AS n FROM case_'))[0]!['n'], 5, 'the old version still has its cases');
  }
  await migrate(db, VAULT_STEPS);
  assert.equal((await vault.listCases()).length, 5);
});
test('the new tables refuse what cannot be true', async () => {
  const { db, vault } = await openVault();
  await vault.createCase(du('c1'));
  await assert.rejects(db.run("UPDATE case_ SET form = 'pdf'"));
  await db.run("INSERT INTO staging (id, payload, created_at, expires_at) VALUES ('s1','{}',1,2)");
  const file = (id: string, c: string | null, s: string | null, state = 'ready', kind = 'page') => db.run('INSERT INTO stored_file (id, case_id, staging_id, kind, mime, bytes, sha256, page_id, state, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)', id, c, s, kind, 'image/webp', state === 'ready' ? 5 : null, state === 'ready' ? 'abc' : null, null, state, 'now');
  await assert.rejects(file('f0', null, null)); await assert.rejects(file('f0', 'c1', 's1'));
  await assert.rejects(file('f0', 'c1', null, 'ready', 'video')); await assert.rejects(file('f0', 'c1', null, 'sealed'));
  await file('f1', 'c1', null); await file('f2', null, 's1', 'writing');
  await assert.rejects(file('f3', 'nobody', null), reason('broken-link'));
  await assert.rejects(db.run("INSERT INTO staged_page (staging_id, page_id, position, reading, transform, state, raw, failed) VALUES ('s1','p1',0,1,'{}','done',NULL,0)"));
  await assert.rejects(db.run("INSERT INTO read_claim (id, document_id, occurrence, kind, raw, value_state, value_body, label_state, label_body, group_state, group_body, period_state, period_body, doubts, source, lines, block, box) VALUES ('k','c1/n1',0,'percent','62%','known',NULL,'unread',NULL,'unread',NULL,'unread',NULL,'[]','page','[]','null','[0,0,1,1]')"));
});
for (const at of ['ALTER TABLE document ADD COLUMN reading', 'CREATE TABLE staged_page', '^PRAGMA user_version = ', '^COMMIT']) {
  test(`the process is killed during the upgrade, at ${at}`, async () => {
    const folder = mkdtempSync(join(tmpdir(), 'unfoldit-upgrade-')), path = join(folder, 'vault.db');
    try {
      const made = await phase2(before, path), was = await snapshot(made.db), shape = (await made.db.all('SELECT name FROM sqlite_master ORDER BY name')).length;
      await made.vault.close();
      // The step is the last one, so the kill falls in the middle of it, or at the very end.
      const r = spawnSync(process.execPath, [join(import.meta.dirname, 'killed-migration.ts'), path, at], { encoding: 'utf8' });
      assert.ok(r.signal === 'SIGKILL' || r.status !== 0, 'it was killed'); assert.doesNotMatch(r.stdout, /finished/);
      const db = new Connection(nodeRaw(path));
      assert.equal((await db.all('PRAGMA user_version'))[0]!['user_version'], before.length);
      assert.equal((await db.all('SELECT name FROM sqlite_master ORDER BY name')).length, shape); assert.deepEqual(await snapshot(db), was);
      assert.equal((await db.all('PRAGMA integrity_check'))[0]!['integrity_check'], 'ok');
      await prepareVault(db, false); await migrate(db, VAULT_STEPS);
      assert.equal((await new Vault(db, () => new Date()).listCases()).length, 5);
      await db.close();
    } finally { rmSync(folder, { recursive: true, force: true }); }
  });
}

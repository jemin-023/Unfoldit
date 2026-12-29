import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { StoreError, literalQuery } from '../src/index.ts';
import { openVault } from './node-db.ts';
import { dateFact, du, evaluation, no, text, yes } from './samples.ts';

const SUP = 'ons-tus-2024/staff-management/supervisors', ALL = 'ons-tus-2024/staff-management/overall';
const folder = () => { const f = mkdtempSync(join(tmpdir(), 'unfoldit-vault-')); return { path: join(f, 'vault.db'), f, gone: () => rmSync(f, { recursive: true, force: true }) }; };
async function reopened<T>(work: (open: () => ReturnType<typeof openVault>) => Promise<T>) {
  const d = folder(); let last: Awaited<ReturnType<typeof openVault>> | null = null;
  try { return await work(async () => { await last?.vault.close(); last = await openVault(d.path); return last; }); } finally { await (last as Awaited<ReturnType<typeof openVault>> | null)?.vault.close(); d.gone(); }
}

test('a saved case survives a restart, with both versions', () => reopened(async (open) => {
  let { vault } = await open();
  await vault.createCase(du('c1'));
  assert.deepEqual(await vault.saveRevision('c1', 1, { note: { kind: 'fact', from: '2026-12-18', to: '2026-12-22' }, facts: [dateFact('2026-12-22')], evaluation: evaluation({ status: 'settled', attention: false }), asked: { fact: 'officialCoverage', reply: 'dont-know' } }), { ok: true, revision: 2 });
  ({ vault } = await open());
  const c = (await vault.openCase('c1'))!;
  assert.deepEqual([c.revision, c.facts[0]!.value, c.attention, c.asked, c.documents[0]!.lines.map((l) => l.text)], [2, '2026-12-22', false, [{ fact: 'officialCoverage', reply: 'dont-know' }], ['University of Delhi', null]]);
  assert.deepEqual((await vault.history('c1')).map((h) => h.note.kind), ['fact', 'created']);
}));
test('a save made on an old version is a conflict, and changes nothing', async () => {
  const { vault } = await openVault(), change = { note: { kind: 'fact' as const }, facts: [dateFact('2026-12-22')], evaluation: evaluation() };
  await vault.createCase(du('c1'));
  const both = await Promise.all([vault.saveRevision('c1', 1, change), vault.saveRevision('c1', 1, { ...change, facts: [dateFact('2027-01-05')] })]);
  assert.deepEqual(both, [{ ok: true, revision: 2 }, { ok: false, reason: 'conflict' }]);
  assert.equal((await vault.openCase('c1'))!.facts[0]!.value, '2026-12-22');
  assert.deepEqual(await vault.saveRevision('nobody', 1, change), { ok: false, reason: 'gone' });
});
test('new pages make a new version, and the old one keeps its own', async () => {
  const { vault } = await openVault(), clear = { ...du('c1').documents[0]!, id: 'c1/n1b', lines: [{ line: 1, text: 'University of Delhi', box: null }, { line: 2, text: 'December 20', box: null }] };
  await vault.createCase(du('c1'));
  assert.equal((await vault.search('December')).length, 0);
  await vault.saveRevision('c1', 1, { note: { kind: 'pages' }, documents: [clear], evaluation: evaluation() });
  assert.deepEqual((await vault.documentsAt('c1', 1))[0]!.lines.map((l) => l.text), ['University of Delhi', null]);
  assert.deepEqual((await vault.openCase('c1'))!.documents.map((d) => d.id), ['c1/n1b']);
  assert.equal((await vault.search('December')).length, 1);
});

test('Yes A, Yes B, No B, Reset, each after a restart', () => reopened(async (open) => {
  let { vault } = await open(); const t = text('t1', '62%'), use = t.uses[0]!;
  await vault.createCase(t.made);
  const step = async (revision: number, choice: Parameters<typeof vault.decideLink>[3]) => {
    assert.deepEqual(await vault.decideLink('t1', revision, use, choice, t.relink), { ok: true, revision: revision + 1 });
    ({ vault } = await open());
    const c = (await vault.openCase('t1'))!, l = c.links[0]!;
    return { status: l.status, claims: l.supportSets.flat().map((s) => s.claimId), offered: l.candidates, decisions: c.choices.get(use)!.length };
  };
  const a = await step(1, yes(SUP)); assert.deepEqual([a.status, a.claims], ['confirmed', [SUP]]);
  const b = await step(2, yes(ALL)); assert.deepEqual([b.status, b.claims, b.decisions], ['confirmed', [ALL], 2]);
  const c = await step(3, no(ALL)); assert.deepEqual([c.status, c.claims, c.offered.includes(ALL)], ['not-sure', [], false]);
  const d = await step(4, { choice: 'reset' }); assert.deepEqual([d.status, d.claims, d.offered.includes(ALL), d.decisions], ['not-sure', [], true, 4]);
  assert.deepEqual((await vault.history('t1')).map((h) => h.note['choice'] ?? null), ['reset', 'reject', 'confirm', 'confirm', null]);
}));
test('a reset of an automatic match stays a reset', () => reopened(async (open) => {
  let { vault } = await open(); const t = text('t1', 'The Office for National Statistics found that supervisors rated 65% of staff management time as very important in February 2024.');
  await vault.createCase(t.made);
  assert.equal((await vault.openCase('t1'))!.links[0]!.status, 'automatic');
  await vault.resetLink('t1', 1, t.uses[0]!, t.relink);
  ({ vault } = await open());
  const c = (await vault.openCase('t1'))!;
  assert.equal(c.links[0]!.status, 'not-sure');
  assert.equal(t.relink(c.choices).links[0]!.status, 'not-sure', 'a refresh does not link it again');
}));
test('the same words elsewhere are not touched, in one case and across two', () => reopened(async (open) => {
  let { vault } = await open(); const same = 'Staff rated 62% as very important.\n\nStaff rated 62% as very important.', one = text('t1', same), two = text('t2', same);
  await vault.createCase(one.made); await vault.createCase(two.made);
  await vault.decideLink('t1', 1, one.uses[0]!, yes(ALL), one.relink);
  ({ vault } = await open());
  assert.deepEqual((await vault.openCase('t1'))!.links.map((l) => l.status === 'confirmed'), [true, false]);
  assert.deepEqual((await vault.openCase('t2'))!.links.map((l) => l.status === 'confirmed'), [false, false]);
  assert.deepEqual(await vault.decideLink('t2', 1, one.uses[0]!, yes(ALL), two.relink), { ok: false, reason: 'gone' }, 'a use of another case is refused');
}));

test('search: Hindi words whole, odd input harmless', async () => {
  const { vault } = await openVault();
  await vault.createCase(text('a', 'दिल्ली में पैसा वापस मिला।').made); await vault.createCase(text('b', 'दिल्ली से वापसी, "quoted" re\u0301sume\u0301 100% C++').made);
  const ids = async (q: string) => (await vault.search(q)).map((c) => c.id).sort();
  assert.deepEqual(await ids('दिल्ली'), ['a', 'b']);
  assert.deepEqual([await ids('वापस'), await ids('वापसी')], [['a'], ['b']]);
  assert.deepEqual([await ids('दिल्ली quoted'), await ids('"quoted"'), await ids('r\u00e9sum\u00e9'), await ids('QUOTED'), await ids('100%')], [['b'], ['b'], ['b'], ['b'], ['b']]);
  assert.deepEqual(await ids('\u0926\u093f\u0932\u094d\u200d\u0932\u0940'), ['a', 'b']);
  for (const odd of ['', '   ', '"', '""', "'; DROP TABLE case_; --", '*', '^', '(', 'NEAR(', 'a AND', 'NOT', 'words:', '-', '\u0000', '\u093f', '%', '{}', '😀']) assert.ok(Array.isArray(await vault.search(odd)), odd);
  assert.equal(literalQuery('?!'), null);
  assert.equal((await vault.listCases()).length, 2);
});

test('deleting leaves only an ID and a time', () => reopened(async (open) => {
  let { vault, db } = await open(); const t = text('t1', 'SECRETWORD rated 62% as very important.');
  await vault.createCase(t.made); await vault.createCase(du('c1')); await vault.stage('d1', { text: 'x' });
  await vault.decideLink('t1', 1, t.uses[0]!, yes(ALL), t.relink);
  assert.equal(await vault.deleteCase('t1'), true);
  assert.equal(await vault.deleteCase('t1'), false);
  assert.deepEqual(await vault.search('SECRETWORD'), []);
  assert.deepEqual(await db.all('SELECT * FROM deletion'), [{ id: 't1', deleted_at: '2026-12-30T10:00:00.000Z' }]);
  for (const [table, left] of [['case_', 1], ['case_revision', 1], ['document', 1], ['statement_use', 0], ['use_link', 0], ['link_decision', 0], ['search_index', 2]] as const) assert.equal((await db.all(`SELECT count(*) AS n FROM ${table}`))[0]!['n'], left, table);
  assert.equal((await db.all("SELECT v FROM search_index_config WHERE k = 'secure-delete'"))[0]!['v'], 1);
  ({ vault, db } = await open());
  assert.equal(await vault.openCase('t1'), null);
}));
test('deleted words are gone from the raw file, with a control that is found first', async () => {
  const d = folder();
  try {
    const { vault } = await openVault(d.path);
    const bytes = () => readdirSync(d.f).map((f) => readFileSync(join(d.f, f), 'latin1')).join('').toLowerCase();
    await vault.createCase(text('t1', 'SECRETWORD rated 62% as very important.').made);
    assert.ok(bytes().includes('secretword'), 'control: this unencrypted test file shows the word');
    await vault.deleteCase('t1');
    assert.ok(!bytes().includes('secretword'));
    await vault.close();
  } finally { d.gone(); }
});

test('disk full: a named failure, and the case as it was', async () => {
  for (const failOn of [/INSERT INTO evaluation/, /INSERT INTO search_index/, /^COMMIT/]) {
    const broken: { failOn?: RegExp } = {}, { vault } = await openVault(':memory:', broken);
    await vault.createCase(du('c1'));
    broken.failOn = failOn;
    await assert.rejects(vault.saveRevision('c1', 1, { note: { kind: 'fact' }, facts: [dateFact('2026-12-22')], evaluation: evaluation({ status: 'settled' }) }), (e) => e instanceof StoreError && e.reason === 'full');
    delete broken.failOn;
    const c = (await vault.openCase('c1'))!;
    assert.deepEqual([c.revision, c.facts[0]!.value, c.status, (await vault.history('c1')).length], [1, '2026-12-18', 'split', 1]);
    assert.equal((await vault.saveRevision('c1', 1, { note: { kind: 'fact' }, evaluation: evaluation() })).ok, true);
  }
});
for (const [what, at, there] of [['in the middle of a save', 'INSERT INTO use_link', false], ['before the commit', '^COMMIT', false], ['in the middle of a delete', 'DELETE FROM case_', true]] as const) {
  test(`the process is killed ${what}`, async () => {
    const d = folder(), child = join(import.meta.dirname, 'killed.ts');
    try {
      const r = spawnSync(process.execPath, [child, d.path, at, there ? 'delete' : 'save'], { encoding: 'utf8' });
      assert.ok(r.signal === 'SIGKILL' || r.status !== 0, 'it was killed'); assert.doesNotMatch(r.stdout, /finished/); assert.doesNotMatch(r.stderr, /Error/);
      const { vault, db } = await openVault(d.path);
      assert.equal((await vault.openCase('old'))!.documents[0]!.lines.length, 2);
      assert.equal((await vault.openCase('big')) !== null, there);
      if (there) assert.equal((await vault.search('Paragraph')).length, 1);
      assert.equal((await db.all('PRAGMA integrity_check'))[0]!['integrity_check'], 'ok');
      assert.equal((await db.all('SELECT count(*) AS n FROM document_line'))[0]!['n'], there ? 122 : 2);
      await vault.close();
    } finally { d.gone(); }
  });
}

test('an unfinished text can be resumed for a day, and a cancelled one never comes back', async () => {
  let at = new Date('2026-12-30T10:00:00Z');
  const { vault } = await openVault(':memory:', {}, () => at);
  await vault.stage('d1', { text: 'first' }); at = new Date('2026-12-30T12:00:00Z'); await vault.stage('d1', { text: 'more' });
  assert.deepEqual((await vault.staged<{ text: string }>()).map((s) => s.payload.text), ['more']);
  assert.deepEqual(await vault.search('more'), [], 'a draft is not searchable');
  at = new Date('2026-12-31T09:59:59Z'); assert.equal((await vault.staged()).length, 1);
  at = new Date('2026-12-31T10:00:00Z'); assert.equal((await vault.staged()).length, 0);
  await vault.stage('d2', { text: 'x' }); await vault.cancelStaged('d2');
  assert.deepEqual(await vault.createCase({ ...text('t1', '62%').made, stagingId: 'd2' }), { ok: false, reason: 'gone' });
  assert.equal((await vault.listCases()).length, 0);
  await vault.stage('d3', { text: '62%' });
  assert.deepEqual(await vault.createCase({ ...text('t1', '62%').made, stagingId: 'd3' }), { ok: true, revision: 1 });
  assert.equal((await vault.staged()).length, 0);
  await vault.stage('d4', { text: 'x' }); at = new Date('2026-12-30T00:00:00Z'); assert.equal((await vault.staged()).length, 0, 'a clock set back does not keep it');
});
test('filters and pins', async () => {
  const { vault } = await openVault();
  await vault.createCase(du('c1')); await vault.createCase(du('c2', { evaluation: evaluation({ attention: false, status: 'settled' }) })); await vault.createCase(text('t1', 'No figures here.').made);
  const ids = async (f: Parameters<typeof vault.listCases>[0]) => (await vault.listCases(f)).map((c) => c.id);
  await vault.pin('c2', true);
  assert.deepEqual([await ids('all'), await ids('attention'), await ids('examples'), await ids('mine')], [['c2', 'c1', 't1'], ['c1'], ['c2', 'c1'], ['t1']]);
});

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { StoreError, literalQuery, type SavedDocument } from '../src/index.ts';
import { openVault } from './node-db.ts';
import { claimOf, dateFact, du, evaluation, no, pageOf, paper, text, yes } from './samples.ts';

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
  assert.deepEqual(await db.all('SELECT * FROM deletion'), [{ id: 't1', deleted_at: '2026-12-30T10:00:00.000Z', told_at: null }]);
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

// Phase 5: a paper of pages
test('a paper of three pages comes back whole, with its claim on page 3 and the line the user typed', () => reopened(async (open) => {
  let { vault } = await open();
  const made = paper('paper', 3, { documents: [pageOf('paper', 1), pageOf('paper', 2), pageOf('paper', 3, { lines: [{ line: 1, text: 'Quasar rated 65% of time', box: null, lineId: 'paper-page-3/1/1', source: 'page', state: 'read' }, { line: 2, text: 'Fixed by hand: 62%', box: null, lineId: 'paper-page-3/1/2', source: 'user', state: 'read' }, { line: 3, text: null, box: '[0,0.2,1,0.1]', lineId: 'paper-page-3/1/3', source: 'page', state: 'uncertain', detail: { readings: [{ from: 'latin', text: 'Nebula 61%' }] } }], claims: [claimOf('paper-page-3', { lines: ['paper-page-3/1/1', 'paper-page-3/1/2'] })] })] });
  assert.deepEqual(await vault.createCase(made), { ok: true, revision: 1 });
  ({ vault } = await open());
  const c = (await vault.openCase('paper'))!, third = c.documents[2]!;
  assert.deepEqual([c.form, c.kind, c.documents.map((d) => d.pageId), c.documents.map((d) => d.title)], ['document', 'text', ['paper-page-1', 'paper-page-2', 'paper-page-3'], ['Page 1', 'Page 2', 'Page 3']]);
  assert.deepEqual(c.documents, made.documents, 'every field of every page, line and claim is the same');
  assert.deepEqual(third.claims, made.documents[2]!.claims);
  assert.deepEqual(c.documents[0]!.claims!.length + c.documents[1]!.claims!.length, 2);
  assert.deepEqual(third.lines.map((l) => [l.source, l.state, l.text]), [['page', 'read', 'Quasar rated 65% of time'], ['user', 'read', 'Fixed by hand: 62%'], ['page', 'uncertain', null]]);
  assert.deepEqual(third.lines[2]!.detail, { readings: [{ from: 'latin', text: 'Nebula 61%' }] });
  assert.deepEqual((await vault.listCases('mine')).map((x) => [x.id, x.form]), [['paper', 'document']]);
  assert.deepEqual((await vault.search('Quasar')).map((x) => x.id), ['paper'], 'a word from page 3');
  assert.deepEqual((await vault.search('Nebula')).concat(await vault.search('Zebra1')), [], 'a word that was only an uncertain reading is never found');
  assert.deepEqual((await vault.search('Typed1')).length, 1, 'what the user typed is found');
}));
test('a revision writes new rows only for the pages that changed', async () => {
  const { vault, db } = await openVault(), count = async (t: string) => Number((await db.all(`SELECT count(*) AS n FROM ${t}`))[0]!['n']);
  await vault.createCase(paper('big', 40));
  assert.deepEqual([await count('document'), await count('document_line'), await count('read_claim')], [40, 120, 40]);
  const fixed = pageOf('big', 7, { id: 'big-page-7@2', reading: 2, lines: [{ line: 1, text: 'Alpha7 says 65% of staff agreed.', box: null, lineId: 'big-page-7/2/1', source: 'user', state: 'read' }], claims: [claimOf('big-page-7', { raw: '65%' })] });
  assert.deepEqual(await vault.savePages('big', 1, [fixed], { note: { kind: 'edit' }, evaluation: evaluation({ status: 'read', result: {} }) }), { ok: true, revision: 2 });
  assert.deepEqual([await count('document'), await count('document_line'), await count('read_claim')], [41, 121, 41], 'one new page, one line, one claim');
  const now = (await vault.openCase('big'))!, was = await vault.documentsAt('big', 1);
  assert.deepEqual(now.documents.map((d) => d.id).filter((id) => id !== 'big-page-7@2').length, 39);
  assert.equal(now.documents[6]!.lines[0]!.source, 'user'); assert.equal(now.documents[6]!.position, 6, 'it keeps its place');
  assert.deepEqual(now.documents.map((d) => d.pageId), was.map((d) => d.pageId));
  assert.equal(was[6]!.lines[0]!.text, 'Alpha7 says 62% of staff agreed.', 'the old version keeps its own words');
  assert.deepEqual((await vault.search('Alpha7')).length, 1);
  assert.deepEqual(await vault.savePages('big', 1, [fixed], { note: { kind: 'edit' }, evaluation: evaluation() }), { ok: false, reason: 'conflict' });
  assert.deepEqual(await vault.savePages('nobody', 1, [fixed], { note: { kind: 'edit' }, evaluation: evaluation() }), { ok: false, reason: 'gone' });
});
test('the order of pages can change without writing a single line again, and a page can go', async () => {
  const { vault, db } = await openVault(), count = async (t: string) => Number((await db.all(`SELECT count(*) AS n FROM ${t}`))[0]!['n']);
  await vault.createCase(paper('p', 4));
  const moved = (n: number, position: number, id: string, from: string): SavedDocument => ({ ...pageOf('p', n), id, position, lines: [], claims: [], contentOf: from });
  await vault.savePages('p', 1, [moved(1, 1, 'p-page-1@2', 'p-page-1@1'), moved(2, 0, 'p-page-2@2', 'p-page-2@1')], { note: { kind: 'edit' }, evaluation: evaluation() });
  assert.deepEqual([await count('document'), await count('document_line'), await count('read_claim')], [6, 12, 4]);
  const order = async (r: number) => (await vault.documentsAt('p', r)).map((d) => d.pageId!.slice(-1));
  assert.deepEqual([await order(1), await order(2)], [['1', '2', '3', '4'], ['2', '1', '3', '4']]);
  const second = (await vault.documentsAt('p', 2))[1]!;
  assert.deepEqual([second.lines.length, second.claims!.length, second.lines[0]!.text, second.contentOf], [3, 1, 'Alpha1 says 62% of staff agreed.', 'p-page-1@1']);
  await vault.savePages('p', 2, [moved(1, 0, 'p-page-1@3', 'p-page-1@2'), moved(2, 1, 'p-page-2@3', 'p-page-2@2')], { note: { kind: 'edit' }, evaluation: evaluation(), removed: ['p-page-4'] });
  assert.deepEqual([await order(2), await order(3)], [['2', '1', '3', '4'], ['1', '2', '3']]);
  assert.equal((await vault.documentsAt('p', 3))[0]!.contentOf, 'p-page-1@1', 'a moved page names the version that holds its words, not another move');
  assert.equal((await vault.search('Alpha4')).length, 0, 'a page that went is not searched'); assert.equal((await vault.search('Alpha1')).length, 1);
  assert.equal((await vault.openCase('p'))!.documents[0]!.lines[2]!.source, 'user');
});
for (const [what, at, mode] of [['in the middle of a 40-page save', 'INSERT INTO read_claim', 'create'], ['at the first line of a 40-page save', 'INSERT INTO document_line', 'create'], ['before the commit of a 40-page save', '^COMMIT', 'create'], ['in the middle of the correction of three pages', 'INSERT INTO read_claim', 'revise'], ['before the commit of a correction', '^COMMIT', 'revise']] as const) {
  test(`the process is killed ${what}: all of it or none`, async () => {
    const d = folder(), child = join(import.meta.dirname, 'killed-paper.ts');
    try {
      const r = spawnSync(process.execPath, [child, d.path, at, mode], { encoding: 'utf8' });
      assert.ok(r.signal === 'SIGKILL' || r.status !== 0, 'it was killed'); assert.doesNotMatch(r.stdout, /finished/); assert.doesNotMatch(r.stderr, /Error/);
      const { vault, db } = await openVault(d.path), count = async (t: string) => Number((await db.all(`SELECT count(*) AS n FROM ${t}`))[0]!['n']);
      assert.equal((await vault.openCase('old'))!.documents[0]!.lines.length, 2);
      assert.equal((await db.all('PRAGMA integrity_check'))[0]!['integrity_check'], 'ok');
      if (mode === 'create') {
        assert.equal(await vault.openCase('big'), null); assert.deepEqual(await vault.search('Alpha1'), []);
        assert.deepEqual([await count('document'), await count('document_line'), await count('read_claim'), await count('case_revision')], [1, 2, 0, 1]);
      } else {
        const big = (await vault.openCase('big'))!;
        assert.deepEqual([big.revision, big.documents.length, big.documents[2]!.reading, await count('document'), await count('read_claim')], [1, 40, 1, 41, 40]);
      }
      await vault.close();
    } finally { d.gone(); }
  });
}
test('disk full while a paper is saved: a named failure, and nothing of it', async () => {
  for (const failOn of [/INSERT INTO document \(/, /INSERT INTO document_line/, /INSERT INTO read_claim/, /INSERT INTO search_index/, /^COMMIT/]) {
    const broken: { failOn?: RegExp } = {}, { vault, db } = await openVault(':memory:', broken), count = async (t: string) => Number((await db.all(`SELECT count(*) AS n FROM ${t}`))[0]!['n']);
    await vault.createCase(du('old'));
    broken.failOn = failOn;
    await assert.rejects(vault.createCase(paper('big', 40)), (e) => e instanceof StoreError && e.reason === 'full', String(failOn));
    delete broken.failOn;
    assert.deepEqual([await vault.openCase('big'), (await vault.openCase('old'))!.documents[0]!.lines.length, await count('document'), await count('document_line'), await count('read_claim')], [null, 2, 1, 2, 0], String(failOn));
    assert.deepEqual(await vault.createCase(paper('big', 40)), { ok: true, revision: 1 });
    broken.failOn = failOn;
    await assert.rejects(vault.savePages('big', 1, [pageOf('big', 2, { id: 'big-page-2@2', reading: 2 })], { note: { kind: 'edit' }, evaluation: evaluation() }), (e) => e instanceof StoreError && e.reason === 'full', String(failOn));
    delete broken.failOn;
    const big = (await vault.openCase('big'))!;
    assert.deepEqual([big.revision, big.documents[1]!.id, await count('document')], [1, 'big-page-2@1', 41], String(failOn));
  }
});

// Fix round 1
const moved = (caseId: string, n: number, position: number, id: string, from: string): SavedDocument => ({ ...pageOf(caseId, n), id, position, lines: [], claims: [], contentOf: from });
const stays = { note: { kind: 'edit' as const }, evaluation: evaluation() };
const rows = async (db: Awaited<ReturnType<typeof openVault>>['db']) => Promise.all(['document', 'document_line', 'read_claim', 'case_revision'].map(async (t) => Number((await db.all(`SELECT count(*) AS n FROM ${t}`))[0]!['n'])));
test('a page that moved may only show the words of its own page', async () => {
  const { vault, db } = await openVault();
  await vault.createCase(paper('p', 3)); await vault.createCase(paper('q', 1));
  const was = await rows(db);
  await assert.rejects(vault.savePages('p', 1, [moved('p', 1, 0, 'p-page-1@2', 'p-page-2@1')], stays), /own page/);
  await assert.rejects(vault.savePages('p', 1, [moved('p', 1, 0, 'p-page-1@2', 'q-page-1@1')], stays), /own page/, 'a page of another case');
  await assert.rejects(vault.savePages('p', 1, [moved('p', 1, 0, 'p-page-1@2', 'p-page-1@1'), moved('p', 2, 1, 'p-page-2@2', 'p-page-1@1')], stays), /own page/, 'the second of two is wrong');
  assert.deepEqual(await rows(db), was, 'nothing was written');
  assert.equal((await vault.openCase('p'))!.documents[0]!.lines[0]!.text, 'Alpha1 says 62% of staff agreed.');
  assert.equal((await vault.savePages('p', 1, [moved('p', 1, 0, 'p-page-1@3', 'p-page-1@1')], stays)).ok, true, 'its own page is fine');
});
test('deleting a case with reordered pages works, and a root that is still shown cannot be deleted alone', async () => {
  const { vault, db } = await openVault();
  await vault.createCase(paper('p', 3));
  await vault.savePages('p', 1, [moved('p', 1, 1, 'p-page-1@2', 'p-page-1@1'), moved('p', 2, 0, 'p-page-2@2', 'p-page-2@1')], stays);
  await assert.rejects(db.run("DELETE FROM document WHERE id = 'p-page-1@1'"), (e) => e instanceof StoreError && e.reason === 'broken-link');
  assert.deepEqual((await vault.openCase('p'))!.documents.map((d) => d.lines.length), [3, 3, 3]);
  assert.equal(await vault.deleteCase('p'), true);
  assert.deepEqual((await rows(db)).slice(0, 3), [0, 0, 0]);
});
test('a paper cannot be made with updates it has already taken in, and no two current pages share a position', async () => {
  const { vault, db } = await openVault();
  const event = { key: 'public-1#x', bundle: 'public-1', seq: 1, digest: 'd', event: {}, release: {}, releaseText: '{}' } as never;
  await assert.rejects(vault.createCase(paper('p', 2, { events: [event] })), /update/);
  assert.deepEqual([(await vault.listCases()).length, (await db.all('SELECT count(*) AS n FROM applied_event'))[0]!['n']], [0, 0]);
  await vault.createCase(paper('p', 3));
  const was = await rows(db);
  await assert.rejects(vault.savePages('p', 1, [pageOf('p', 1, { id: 'p-page-1@2', position: 1 })], stays), /position/);
  await assert.rejects(vault.savePages('p', 1, [pageOf('p', 1, { id: 'p-page-1@2', position: 5 }), pageOf('p', 2, { id: 'p-page-2@2', position: 5 })], stays), /position/);
  assert.deepEqual(await rows(db), was);
  assert.equal((await vault.savePages('p', 1, [pageOf('p', 1, { id: 'p-page-1@2', position: 1 }), pageOf('p', 2, { id: 'p-page-2@2', position: 0 })], stays)).ok, true, 'a swap is fine');
});
test('a page names only a ready file of its own case or draft', async () => {
  const o = await openVault(), { vault } = o, f = (id: string) => ({ id, kind: 'page' as const, mime: 'image/webp', bytes: 5, sha256: 'x', pageId: null });
  await vault.stage('d1', {}); await vault.stage('d2', {});
  await vault.beginFile({ stagingId: 'd1' }, { id: 'mine', kind: 'page', mime: 'image/webp', pageId: null }); await vault.fileReady(f('mine'));
  await vault.beginFile({ stagingId: 'd1' }, { id: 'slow', kind: 'page', mime: 'image/webp', pageId: null });
  await vault.beginFile({ stagingId: 'd2' }, { id: 'other', kind: 'page', mime: 'image/webp', pageId: null }); await vault.fileReady(f('other'));
  const made = (fileId: string | null, more = {}) => paper('p', 1, { stagingId: 'd1', keep: 'pages', documents: [pageOf('p', 1, { fileId })], ...more });
  for (const bad of ['slow', 'other', 'nothing']) await assert.rejects(vault.createCase(made(bad)), /file/, bad);
  await assert.rejects(vault.createCase(paper('p', 1, { documents: [pageOf('p', 1, { fileId: 'mine' })] })), /file/, 'no draft');
  assert.equal(await vault.openCase('p'), null);
  assert.deepEqual((await vault.stagedPages('d1')).generation, 1); assert.deepEqual(await vault.removals(), []);
  assert.equal((await vault.createCase(made('mine'))).ok, true);
  assert.equal((await vault.openCase('p'))!.documents[0]!.fileId, 'mine');
  await assert.rejects(vault.savePages('p', 1, [pageOf('p', 1, { id: 'p-page-1@2', fileId: 'other' })], stays), /file/, 'a file of a draft is not a file of this case');
  await vault.stage('d3', {}); await vault.beginFile({ stagingId: 'd3' }, { id: 'again', kind: 'page', mime: 'image/webp', pageId: null });
  assert.equal((await vault.savePages('p', 1, [pageOf('p', 1, { id: 'p-page-1@2', fileId: 'mine' })], stays)).ok, true);
});

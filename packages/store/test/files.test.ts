import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import type { RawPage } from '@unfoldit/core';
import { StoreError, type CaptureToken, type StoredFile } from '../src/index.ts';
import { openVault } from './node-db.ts';
import { pageOf, paper } from './samples.ts';
import type { SavedDocument } from '../src/index.ts';

type Opened = Awaited<ReturnType<typeof openVault>>;
const ready = (id: string, kind: 'original' | 'page', pageId: string | null): StoredFile => ({ id, kind, mime: kind === 'page' ? 'image/webp' : 'application/pdf', bytes: 1000 + id.length, sha256: `sha-${id}`, pageId });
/** A draft with the given pages, each with a page file, and one original file for the whole of it. */
async function draft({ vault }: Opened, id: string, pages: string[]) {
  await vault.stage(id, { note: 'private' });
  for (const p of pages) await vault.changePages(id, { add: p });
  for (const p of pages) { await vault.beginFile({ stagingId: id }, { id: `${id}-${p}`, kind: 'page', mime: 'image/webp', pageId: p }); assert.equal(await vault.fileReady(ready(`${id}-${p}`, 'page', p)), true); }
  await vault.beginFile({ stagingId: id }, { id: `${id}-orig`, kind: 'original', mime: 'application/pdf', pageId: null }); await vault.fileReady(ready(`${id}-orig`, 'original', null));
}
const count = async ({ db }: Opened, t: string) => Number((await db.all(`SELECT count(*) AS n FROM ${t}`))[0]!['n']);
const raw = (pageId: string, reading: number): RawPage => ({ pageId, reading, transform: { turn: 0, corners: null }, width: 10, height: 10, latin: { state: 'failed' }, devanagari: { state: 'failed' }, hidden: { state: 'none' }, measures: { sharpness: 1, glare: 0, dark: 0, textHeight: null, tiles: { columns: 1, rows: 1, light: [1], ink: [0] } } });
const token = async (o: Opened, id: string, pageId: string): Promise<CaptureToken> => { const s = await o.vault.stagedPages(id); return { stagingId: id, generation: s.generation, pageId, reading: s.pages.find((p) => p.pageId === pageId)!.reading }; };

test('files move from the draft to the case in one transaction, and only what was asked to be kept', async () => {
  for (const [keep, kept] of [['original', ['d1-orig', 'd1-p1', 'd1-p2']], ['pages', ['d1-p1', 'd1-p2']], ['words', []]] as const) {
    const o = await openVault(), { vault } = o;
    await draft(o, 'd1', ['p1', 'p2']); await vault.beginFile({ stagingId: 'd1' }, { id: 'd1-half', kind: 'page', mime: 'image/webp', pageId: 'p2' });
    const made = paper('paper', 2, { stagingId: 'd1', keep, documents: [pageOf('paper', 1, { pageId: 'p1', fileId: 'd1-p1' }), pageOf('paper', 2, { pageId: 'p2', fileId: 'd1-p2' })] });
    assert.deepEqual(await vault.createCase(made), { ok: true, revision: 1 });
    assert.deepEqual((await vault.filesOf('paper')).map((f) => f.id).sort(), [...kept].sort(), keep);
    assert.deepEqual((await vault.removals()).sort(), ['d1-half', 'd1-orig', 'd1-p1', 'd1-p2'].filter((f) => !(kept as readonly string[]).includes(f)), `${keep}: what is not kept is to be wiped, and what was never ready too`);
    assert.deepEqual([await count(o, 'staging'), await count(o, 'staged_page')], [0, 0]);
    assert.deepEqual((await vault.openCase('paper'))!.documents.map((d) => d.fileId), ['d1-p1', 'd1-p2'].map((f) => ((kept as readonly string[]).includes(f) ? f : null)), 'a page never names a file that is gone');
    assert.deepEqual((await vault.filesOf('paper')).every((f) => f.sha256.startsWith('sha-') && f.bytes > 1000), true);
    await vault.removed(await vault.removals()); assert.deepEqual(await vault.removals(), []);
  }
});
test('a cancelled draft gives gone, writes nothing, and its files are to be wiped', async () => {
  const o = await openVault(), { vault } = o;
  await vault.createCase(paper('older', 1));
  const tables = ['case_', 'document', 'document_line', 'read_claim', 'stored_file', 'case_revision'], was = await Promise.all(tables.map((t) => count(o, t)));
  await draft(o, 'd1', ['p1', 'p2']);
  await vault.cancelStaged('d1');
  assert.deepEqual((await vault.removals()).sort(), ['d1-orig', 'd1-p1', 'd1-p2'], 'the cascade of the draft fired the trigger');
  assert.deepEqual(await vault.createCase(paper('gone', 2, { stagingId: 'd1', keep: 'pages' })), { ok: false, reason: 'gone' });
  assert.deepEqual(await Promise.all(tables.map((t) => count(o, t))), was);
  assert.deepEqual(await vault.stagedPages('d1'), { generation: 0, pages: [] });
});
test('every way a file row can go, also by cascade, puts it on the removal list', async () => {
  let at = new Date('2026-12-30T10:00:00Z');
  const o = await openVault(':memory:', {}, () => at), { vault } = o;
  // a case that is deleted as a whole
  await draft(o, 'd1', ['p1']); await vault.createCase(paper('whole', 1, { stagingId: 'd1', keep: 'original', documents: [pageOf('whole', 1, { pageId: 'p1', fileId: 'd1-p1' })] }));
  assert.deepEqual(await vault.removals(), []);
  assert.equal(await vault.deleteCase('whole'), true);
  assert.deepEqual((await vault.removals()).sort(), ['d1-orig', 'd1-p1']); await vault.removed(await vault.removals());
  // a draft that ran out of time
  await draft(o, 'd2', ['p1']); at = new Date('2026-12-31T10:00:00Z');
  assert.deepEqual(await vault.staged(), []);
  assert.deepEqual((await vault.removals()).sort(), ['d2-orig', 'd2-p1']); await vault.removed(await vault.removals());
  // a page that is taken away, and a page that is taken again
  at = new Date('2026-12-31T11:00:00Z');
  await draft(o, 'd3', ['p1', 'p2']);
  await vault.changePages('d3', { remove: 'p1' });
  assert.deepEqual(await vault.removals(), ['d3-p1']);
  await vault.beginFile({ stagingId: 'd3' }, { id: 'again', kind: 'page', mime: 'image/webp', pageId: 'p2' }); await vault.fileReady(ready('again', 'page', 'p2'));
  await vault.changePages('d3', { retake: 'p2', fileId: 'again' });
  assert.deepEqual((await vault.removals()).sort(), ['d3-p1', 'd3-p2']);
  assert.equal((await vault.stagedPages('d3')).pages.length, 1);
  assert.equal(await count(o, 'stored_file'), 2, 'the original and the new page file are still here');
  await vault.removed(['d3-p1', 'nothing']); assert.deepEqual(await vault.removals(), ['d3-p2']);
});
test('a file whose owner is gone is not made ready, and a file cannot start without an owner', async () => {
  const o = await openVault(), { vault } = o;
  await draft(o, 'd1', ['p1']);
  await vault.beginFile({ stagingId: 'd1' }, { id: 'slow', kind: 'page', mime: 'image/webp', pageId: 'p1' });
  await vault.cancelStaged('d1');
  assert.equal(await vault.fileReady(ready('slow', 'page', 'p1')), false);
  assert.ok((await vault.removals()).includes('slow'), 'the file that was being written is on the list too');
  await assert.rejects(vault.beginFile({ stagingId: 'nobody' }, { id: 'x', kind: 'page', mime: 'image/webp', pageId: null }), (e) => e instanceof StoreError && e.reason === 'broken-link');
  await vault.stage('d2', {}); await vault.beginFile({ stagingId: 'd2' }, { id: 'y', kind: 'page', mime: 'image/webp', pageId: null });
  assert.equal(await vault.fileReady(ready('y', 'page', null)), true); assert.equal(await vault.fileReady(ready('y', 'page', null)), true, 'asked twice, the same answer');
  assert.equal(await vault.fileReady({ ...ready('y', 'page', null), sha256: 'other' }), false, 'a different file under the same ID is refused');
});
test('the pages of a draft: order, crop, retake and removal, and what each does to the generation', async () => {
  const o = await openVault(), { vault } = o;
  await vault.stage('d1', {});
  assert.equal((await vault.stagedPages('d1')).generation, 1);
  for (const p of ['a', 'b', 'c']) await vault.changePages('d1', { add: p });
  const names = async () => (await vault.stagedPages('d1')).pages.map((p) => `${p.pageId}${p.position}r${p.reading}${p.state[0]}`);
  assert.deepEqual(await names(), ['a0r1w', 'b1r1w', 'c2r1w']);
  assert.equal(await vault.changePages('d1', { add: 'a' }), 1, 'adding is not a reason to throw away work that is running');
  assert.equal(await vault.changePages('d1', { order: ['c', 'zzz', 'a'] }), 1); assert.deepEqual(await names(), ['c0r1w', 'a1r1w', 'b2r1w']);
  const t = await token(o, 'd1', 'a'); assert.equal(await vault.savePage(t, 'read', raw('a', 1)), 'saved');
  assert.deepEqual((await vault.stagedPages('d1')).pages.map((p) => [p.pageId, p.state, p.raw?.pageId ?? null]), [['c', 'waiting', null], ['a', 'read', 'a'], ['b', 'waiting', null]]);
  const turned = { turn: 90, corners: [[0, 0], [1, 0], [1, 1], [0, 1]] } as const;
  assert.equal(await vault.changePages('d1', { pageId: 'a', transform: turned }), 2);
  const a = (await vault.stagedPages('d1')).pages.find((p) => p.pageId === 'a')!;
  assert.deepEqual([a.reading, a.state, a.raw, a.failed, a.transform], [2, 'waiting', null, 0, turned], 'a new crop starts the reading again');
  assert.equal(await vault.changePages('d1', { pageId: 'nobody', transform: turned }), 2);
  assert.equal(await vault.changePages('d1', { remove: 'c' }), 3); assert.deepEqual(await names(), ['a0r2w', 'b1r1w']);
  assert.equal(await vault.changePages('nobody', { add: 'a' }), 0);
});
test('a result that was started for something that has changed is stale, and writes nothing', async () => {
  const o = await openVault(), { vault } = o, state = async () => JSON.stringify((await vault.stagedPages('d1')).pages);
  await vault.stage('d1', {});
  for (const p of ['a', 'b', 'c', 'd']) await vault.changePages('d1', { add: p });
  const [a, b, c, d] = await Promise.all(['a', 'b', 'c', 'd'].map((p) => token(o, 'd1', p)));
  const before = await state();
  await vault.changePages('d1', { pageId: 'a', transform: { turn: 180, corners: null } });
  assert.equal(await vault.savePage(a!, 'read', raw('a', 1)), 'stale', 'before a new crop');
  await vault.changePages('d1', { remove: 'b' });
  assert.equal(await vault.savePage(b!, 'read', raw('b', 1)), 'stale', 'page removed');
  assert.equal(await vault.savePage(c!, 'read', raw('c', 1)), 'stale', 'a new generation: the work was started for the older one');
  const now = await state(); assert.notEqual(now, before);
  const fresh = await token(o, 'd1', 'c');
  assert.equal(await vault.savePage({ ...fresh, reading: 7 }, 'read', raw('c', 7)), 'stale', 'a reading that does not exist');
  assert.equal(await vault.savePage(fresh, 'read', raw('d', 1)), 'stale', 'a result of another page');
  assert.equal(await vault.savePage(fresh, 'read', raw('c', 9)), 'stale', 'a result of another reading');
  assert.equal(await state(), now, 'nothing was written');
  assert.equal(await vault.savePage(fresh, 'problem', null), 'saved'); assert.equal(await vault.savePage(fresh, 'problem', null), 'saved');
  assert.deepEqual((await vault.stagedPages('d1')).pages.filter((p) => p.pageId === 'c').map((p) => [p.state, p.failed]), [['problem', 2]]);
  assert.equal(await vault.savePage(fresh, 'read', raw('c', 1)), 'saved');
  await vault.cancelStaged('d1');
  assert.equal(await vault.savePage(fresh, 'read', raw('c', 1)), 'stale', 'cancelled'); assert.equal(await vault.savePage(d!, 'read', raw('d', 1)), 'stale');
  assert.equal(await count(o, 'staged_page'), 0);
});
test('a draft that was read keeps its pages for the restart, and saving it keeps nothing of the reading in the draft', async () => {
  const o = await openVault(), { vault } = o;
  await vault.stage('d1', {}); await vault.changePages('d1', { add: 'a' }); await vault.savePage(await token(o, 'd1', 'a'), 'read', raw('a', 1));
  assert.equal(JSON.stringify((await vault.stagedPages('d1')).pages[0]!.raw), JSON.stringify(raw('a', 1)));
  await vault.createCase(paper('paper', 1, { stagingId: 'd1' }));
  assert.deepEqual([await count(o, 'staged_page'), await count(o, 'staging')], [0, 0]);
});

for (const [at, there] of [['UPDATE stored_file SET case_id', 'in the middle of moving the files'], ['DELETE FROM staging', 'when the draft is to be deleted'], ['^COMMIT', 'before the commit']] as const) {
  test(`the process is killed ${there} while a draft of 40 pages becomes a case: the draft is untouched`, async () => {
    const f = mkdtempSync(join(tmpdir(), 'unfoldit-files-'));
    try {
      const r = spawnSync(process.execPath, [join(import.meta.dirname, 'killed-paper.ts'), join(f, 'vault.db'), at, 'staged'], { encoding: 'utf8' });
      assert.ok(r.signal === 'SIGKILL' || r.status !== 0, 'it was killed'); assert.doesNotMatch(r.stdout, /finished/); assert.doesNotMatch(r.stderr, /Error/);
      const o = await openVault(join(f, 'vault.db'));
      assert.equal(await o.vault.openCase('big'), null);
      assert.deepEqual([await count(o, 'stored_file'), await count(o, 'staged_page'), await count(o, 'staging'), await count(o, 'file_removal'), await count(o, 'document')], [40, 40, 1, 0, 1]);
      assert.deepEqual((await o.db.all("SELECT count(*) AS n FROM stored_file WHERE staging_id = 'd1' AND state = 'ready'"))[0]!['n'], 40);
      assert.equal((await o.db.all('PRAGMA integrity_check'))[0]!['integrity_check'], 'ok');
      assert.deepEqual(await o.vault.createCase(paper('big', 2, { stagingId: 'd1', keep: 'pages', documents: [pageOf('big', 1, { fileId: 'file-1' }), pageOf('big', 2, { fileId: 'file-2' })] })), { ok: true, revision: 1 }, 'it can still be saved');
      assert.equal((await o.vault.filesOf('big')).length, 40);
      await o.vault.close();
    } finally { rmSync(f, { recursive: true, force: true }); }
  });
}
test('disk full while a draft becomes a case: the draft and its files stay, and nothing of the case', async () => {
  for (const failOn of [/UPDATE stored_file SET case_id/, /DELETE FROM staging/, /^COMMIT/]) {
    const broken: { failOn?: RegExp } = {}, o = await openVault(':memory:', broken);
    await draft(o, 'd1', ['p1', 'p2']);
    broken.failOn = failOn;
    await assert.rejects(o.vault.createCase(paper('paper', 2, { stagingId: 'd1', keep: 'pages' })), (e) => e instanceof StoreError && e.reason === 'full', String(failOn));
    delete broken.failOn;
    assert.deepEqual([await o.vault.openCase('paper'), await count(o, 'stored_file'), await count(o, 'file_removal'), (await o.vault.stagedPages('d1')).pages.length], [null, 3, 0, 2], String(failOn));
    assert.deepEqual(await o.vault.createCase(paper('paper', 2, { stagingId: 'd1', keep: 'pages' })), { ok: true, revision: 1 });
  }
});

test('a file ID that is waiting to be wiped is never given again', async () => {
  const o = await openVault(), { vault } = o;
  await draft(o, 'd1', ['p1']); await vault.cancelStaged('d1');
  await vault.stage('d2', {});
  await assert.rejects(vault.beginFile({ stagingId: 'd2' }, { id: 'd1-p1', kind: 'page', mime: 'image/webp', pageId: null }), /removal/);
  assert.equal(await count(o, 'stored_file'), 0);
  await vault.removed(['d1-p1']);
  await vault.beginFile({ stagingId: 'd2' }, { id: 'd1-p1', kind: 'page', mime: 'image/webp', pageId: null });
  assert.equal(await count(o, 'stored_file'), 1, 'once it is wiped, the ID is free');
});

// A page knows its file and which page of that file it is
test('pages of one PDF share its file, and a retake frees the file only when no page needs it', async () => {
  const o = await openVault(), { vault } = o, pdf = ready('pdf', 'original', null);
  await vault.stage('d1', {}); await vault.beginFile({ stagingId: 'd1' }, { id: 'pdf', kind: 'original', mime: 'application/pdf', pageId: null }); await vault.fileReady(pdf);
  for (const [i, p] of ['a', 'b', 'c'].entries()) await vault.changePages('d1', { add: p, fileId: 'pdf', filePage: i + 1 });
  const where = async () => (await vault.stagedPages('d1')).pages.map((p) => `${p.pageId}:${p.fileId}:${p.filePage}`);
  assert.deepEqual(await where(), ['a:pdf:1', 'b:pdf:2', 'c:pdf:3']);
  await vault.beginFile({ stagingId: 'd1' }, { id: 'photo', kind: 'original', mime: 'image/jpeg', pageId: null }); await vault.fileReady(ready('photo', 'original', null));
  await vault.changePages('d1', { retake: 'b', fileId: 'photo' });
  assert.deepEqual(await where(), ['a:pdf:1', 'b:photo:1', 'c:pdf:3'], 'a retake is page 1 of the new file');
  assert.deepEqual(await vault.removals(), [], 'the PDF is still used by two pages');
  await vault.changePages('d1', { order: ['c', 'a', 'b'] }); assert.deepEqual(await where(), ['c:pdf:3', 'a:pdf:1', 'b:photo:1']);
  await vault.changePages('d1', { remove: 'a' }); assert.deepEqual(await vault.removals(), []);
  await vault.beginFile({ stagingId: 'd1' }, { id: 'photo2', kind: 'original', mime: 'image/jpeg', pageId: null }); await vault.fileReady(ready('photo2', 'original', null));
  await vault.changePages('d1', { retake: 'c', fileId: 'photo2', filePage: 1 });
  assert.deepEqual(await vault.removals(), ['pdf'], 'the last page that used it let go');
  await vault.stage('d2', {});
  await assert.rejects(vault.changePages('d2', { add: 'z', fileId: 'photo' }), /file/, 'a file of another draft');
  assert.deepEqual((await vault.stagedPages('d2')).pages, []);
});
test('the file and its page survive saving, a move, and keeping only the page pictures', async () => {
  const o = await openVault(), { vault } = o;
  await draft(o, 'd1', ['p1', 'p2']);
  const docs = [1, 2].map((n) => pageOf('paper', n, { pageId: `p${n}`, fileId: 'd1-orig', filePage: n }));
  await vault.createCase(paper('paper', 2, { stagingId: 'd1', keep: 'original', documents: docs }));
  assert.deepEqual((await vault.openCase('paper'))!.documents.map((d) => [d.fileId, d.filePage]), [['d1-orig', 1], ['d1-orig', 2]]);
  const moved = (n: number, position: number): SavedDocument => ({ ...docs[n - 1]!, id: `m${n}`, position, lines: [], claims: [], contentOf: docs[n - 1]!.id });
  const { fileId: _f, filePage: _p, ...bare } = moved(1, 1);
  await vault.savePages('paper', 1, [bare, moved(2, 0)], { note: { kind: 'edit' }, evaluation: { checkedOn: 'x', rulesVersion: 'r', sourceVersions: {}, status: 's', attention: false, result: {} } });
  assert.deepEqual((await vault.openCase('paper'))!.documents.map((d) => [d.pageId, d.fileId, d.filePage]), [['p2', 'd1-orig', 2], ['p1', 'd1-orig', 1]], 'a move that names no file keeps the one it had');
  // only the page pictures are kept: each page is then page 1 of its own picture
  await draft(o, 'd2', ['p1', 'p2']);
  const again = [1, 2].map((n) => pageOf('again', n, { pageId: `p${n}`, fileId: 'd2-orig', filePage: n }));
  await vault.createCase(paper('again', 2, { stagingId: 'd2', keep: 'pages', documents: again }));
  assert.deepEqual((await vault.openCase('again'))!.documents.map((d) => [d.fileId, d.filePage]), [['d2-p1', 1], ['d2-p2', 1]]);
  assert.deepEqual((await vault.filesOf('again')).map((f) => f.id).sort(), ['d2-p1', 'd2-p2']); assert.ok((await vault.removals()).includes('d2-orig'));
});

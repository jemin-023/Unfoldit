import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { NewCase, OfficeFile } from '../src/index.ts';
import { openVault } from './node-db.ts';
import { evaluation, text } from './samples.ts';

const bytes = new Uint8Array([80, 75, 3, 4, 0, 255, 128]), file = (id: string, more: Partial<OfficeFile> = {}): OfficeFile => ({ id, name: `${id}.docx`, format: 'docx', bytes, sha256: 'd', ...more });
const made = (id: string, f = file(`${id}-f`)): NewCase => { const { made: c } = text(id, 'Supervisors gave 62%.'); return { ...c, files: [f], documents: [{ ...c.documents[0]!, fileId: f.id, unread: ['comments'] }] }; };
const note = { kind: 'source-added' } as const, versions = async (v: Awaited<ReturnType<typeof openVault>>['vault'], id: string) => (await v.openCase(id))!.supplied.map((s) => [s.title, s.removed, s.versions.map((x) => [x.number, x.text])]);

test('the original comes back byte for byte, can never be changed, and goes with its case', async () => {
  const { vault, db } = await openVault(); assert.ok((await vault.createCase(made('a'))).ok);
  assert.deepEqual([...(await vault.file('a-f'))!.bytes], [...bytes]); const c = (await vault.openCase('a'))!;
  assert.deepEqual([c.files, c.documents[0]!.fileId, c.documents[0]!.unread], [[{ id: 'a-f', name: 'a-f.docx', format: 'docx' }], 'a-f', ['comments']]);
  await assert.rejects(db.run("UPDATE file SET name = 'other'"), /never changes/);
  await vault.deleteCase('a'); assert.equal(await vault.file('a-f'), null);
});
test('a file over the limit, an empty one or an unknown kind is refused, and no case is left', async () => {
  const { vault } = await openVault();
  for (const f of [file('x', { bytes: new Uint8Array(10_485_761) }), file('x', { bytes: new Uint8Array() }), file('x', { format: 'pdf' as 'docx' })]) await assert.rejects(vault.createCase(made('a', f)));
  assert.deepEqual([await vault.listCases(), await vault.file('x')], [[], null]);
});
test('an added source keeps every version, belongs to its case only, and ends once', async () => {
  const { vault } = await openVault(); await vault.createCase(made('a')); await vault.createCase(made('b'));
  const put = (id: string, at: number, supplied: Parameters<typeof vault.saveRevision>[2]['supplied'] & object, files?: OfficeFile[]) => vault.saveRevision(id, at, { note, evaluation: evaluation(), supplied, ...(files ? { files } : {}) });
  await put('a', 1, { id: 's', title: 'S', text: 'one', addedOn: '2026-12-30', fileId: 'sf' }, [file('sf')]); await put('a', 2, { id: 's', title: 'S', text: 'two', addedOn: '2026-12-31' });
  assert.deepEqual([await versions(vault, 'a'), await versions(vault, 'b')], [[['S', false, [[1, 'one'], [2, 'two']]]], []]);
  await assert.rejects(put('b', 1, { id: 's', title: 'S', text: 'three', addedOn: '2026-12-31' })); await assert.rejects(put('b', 1, { id: 's', remove: true })); assert.equal((await vault.openCase('b'))!.revision, 1, 'a refused change leaves no version');
  await put('a', 3, { id: 's', remove: true }); await assert.rejects(put('a', 4, { id: 's', remove: true })); await assert.rejects(put('a', 4, { id: 's', title: 'S', text: 'late', addedOn: '2026-12-31' }));
  assert.deepEqual(await versions(vault, 'a'), [['S', true, [[1, 'one'], [2, 'two']]]]);
});
test('a comparison is a case of its own kind', async () => {
  const { vault } = await openVault(), c = made('p'); await vault.createCase({ ...c, kind: 'compare', pair: 'promise', uses: [], links: [], documents: [c.documents[0]!, { ...c.documents[0]!, id: 'p/b' }] }); await vault.createCase(made('q'));
  assert.deepEqual((await vault.listCases('mine')).map((x) => [x.id, x.kind, x.pair]).sort(), [['p', 'compare', 'promise'], ['q', 'text', null]]); assert.equal((await vault.openCase('p'))!.documents.length, 2);
  await assert.rejects(vault.createCase({ ...made('z'), pair: 'other' as 'promise' }));
});
test('a save that fails at any step leaves neither a file nor a source', async () => {
  for (const failOn of [/INSERT INTO file/, /INSERT INTO supplied_source/, /INSERT INTO supplied_version/, /INSERT INTO evaluation .*\n?/, /UPDATE case_ SET revision/]) {
    const broken: { failOn?: RegExp } = {}, { vault, db } = await openVault(':memory:', broken); await vault.createCase(made('a')); broken.failOn = failOn;
    await assert.rejects(vault.saveRevision('a', 1, { note, evaluation: evaluation(), files: [file('sf')], supplied: { id: 's', title: 'S', text: 'one', addedOn: '2026-12-30', fileId: 'sf' } })); delete broken.failOn;
    assert.deepEqual([(await vault.openCase('a'))!.revision, (await vault.openCase('a'))!.supplied, await vault.file('sf'), (await db.all('SELECT count(*) AS n FROM supplied_version'))[0]!['n']], [1, [], null, 0], String(failOn));
  }
});

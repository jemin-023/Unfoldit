/** Run by vault.test.ts in a process of its own, which kills itself at the given statement while a paper of 40 pages is saved. */
import { openVault, type Broken } from './node-db.ts';
import type { StoredFile } from '../src/index.ts';
import { claimOf, du, evaluation, pageOf, paper } from './samples.ts';

const [path, at, what] = process.argv.slice(2) as [string, string, string];
const broken: Broken = {}, { vault } = await openVault(path, broken);
await vault.createCase(du('old'));
if (what === 'staged') {
  // 40 pages with a picture each, still in the draft that is being saved
  await vault.stage('d1', { note: 'x' });
  for (let n = 1; n <= 40; n++) {
    const pageId = `big-page-${n}`, f: StoredFile = { id: `file-${n}`, kind: 'page', mime: 'image/webp', bytes: 10, sha256: 'abc', pageId };
    await vault.changePages('d1', { add: pageId }); await vault.beginFile({ stagingId: 'd1' }, f); await vault.fileReady(f);
  }
}
if (what === 'revise') await vault.createCase(paper('big', 40));
broken.dieOn = new RegExp(at);
if (what === 'revise') {
  const fixed = [3, 4, 5].map((n) => pageOf('big', n, { id: `big-page-${n}@2`, reading: 2, claims: [claimOf(`big-page-${n}`, { raw: '65%' })] }));
  await vault.savePages('big', 1, fixed, { note: { kind: 'edit' }, evaluation: evaluation({ status: 'read' }) });
} else await vault.createCase(paper('big', 40, what === 'staged' ? { stagingId: 'd1', keep: 'pages', documents: Array.from({ length: 40 }, (_, i) => pageOf('big', i + 1, { fileId: `file-${i + 1}` })) } : {}));
console.log('finished');

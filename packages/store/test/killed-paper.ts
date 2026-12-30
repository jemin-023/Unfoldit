/** Run by vault.test.ts in a process of its own, which kills itself at the given statement while a paper of 40 pages is saved. */
import { openVault, type Broken } from './node-db.ts';
import { claimOf, du, evaluation, pageOf, paper } from './samples.ts';

const [path, at, what] = process.argv.slice(2) as [string, string, string];
const broken: Broken = {}, { vault } = await openVault(path, broken);
await vault.createCase(du('old'));
if (what === 'revise') await vault.createCase(paper('big', 40));
broken.dieOn = new RegExp(at);
if (what === 'revise') {
  const fixed = [3, 4, 5].map((n) => pageOf('big', n, { id: `big-page-${n}@2`, reading: 2, claims: [claimOf(`big-page-${n}`, { raw: '65%' })] }));
  await vault.savePages('big', 1, fixed, { note: { kind: 'edit' }, evaluation: evaluation({ status: 'read' }) });
} else await vault.createCase(paper('big', 40));
console.log('finished');

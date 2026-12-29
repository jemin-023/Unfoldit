/** Run by vault.test.ts in a process of its own, which kills itself at the given statement. */
import { openVault, type Broken } from './node-db.ts';
import { du, text } from './samples.ts';

const [path, at, what] = process.argv.slice(2) as [string, string, string];
const broken: Broken = {}, { vault } = await openVault(path, broken);
const big = text('big', Array.from({ length: 120 }, (_, i) => `Paragraph ${i} says 62% again.`).join('\n').slice(0, 19_000).split('\n').concat(Array.from({ length: 120 }, () => '')).slice(0, 120).join('\n'));
await vault.createCase(du('old'));
if (what === 'delete') await vault.createCase(big.made);
broken.dieOn = new RegExp(at);
if (what === 'delete') await vault.deleteCase('big'); else await vault.createCase(big.made);
console.log('finished');

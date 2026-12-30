/** Run by tables.test.ts in a process of its own, which kills itself at the given statement of the upgrade. */
import { Connection, VAULT_STEPS, migrate, prepareVault } from '../src/index.ts';
import { nodeRaw, type Broken } from './node-db.ts';

const [path, at] = process.argv.slice(2) as [string, string];
const broken: Broken = {}, db = new Connection(nodeRaw(path, broken));
await prepareVault(db, false);
broken.dieOn = new RegExp(at);
await migrate(db, VAULT_STEPS);
console.log('finished');

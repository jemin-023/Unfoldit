// Bundles the app twice, as pilot and as public. The proof screen must be in the first and absent from the second.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const app = join(import.meta.dirname, '../apps/mobile');
const cli = createRequire(createRequire(join(app, 'package.json')).resolve('expo/package.json')).resolve('@expo/cli');
const folder = mkdtempSync(join(tmpdir(), 'unfoldit-public-'));
async function bundle(name, flag) {
  const out = join(folder, `${name}.js`);
  await promisify(execFile)(process.execPath, [cli, 'export:embed', '--platform', 'android', '--dev', 'false', '--minify', 'false', '--entry-file', 'index.ts', '--bundle-output', out, '--assets-dest', join(folder, name)],
    { cwd: app, env: { ...process.env, UNFOLDIT_PUBLIC: flag, NODE_ENV: 'production' }, maxBuffer: 1 << 26 });
  return readFileSync(out, 'utf8');
}
const errors = [];
try {
  const [pilot, open] = await Promise.all([bundle('pilot', '0'), bundle('public', '1')]);
  for (const words of ['Proof screen', 'Export proof report', 'NativeProof', 'phase0-proof', 'DU withdrawal', 'du-2026-12-15', 'ons-tus-2024']) {
    if (!pilot.includes(words)) errors.push(`control failed: pilot bundle has no "${words}"`);
    if (open.includes(words)) errors.push(`public bundle contains "${words}"`);
  }
  if (!open.includes('No cases yet')) errors.push('public bundle is not the app');
} finally { rmSync(folder, { recursive: true, force: true }); }
console.log(errors.length ? errors.join('\n') : 'Public bundle passed: no proof or export screen.');
process.exitCode = errors.length ? 1 : 0;

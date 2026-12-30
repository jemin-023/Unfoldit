// Bundles the app three ways and looks at the JavaScript and at every asset. What belongs to one build only must be in that one, and in no other.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const app = join(import.meta.dirname, '../apps/mobile');
const cli = createRequire(createRequire(join(app, 'package.json')).resolve('expo/package.json')).resolve('@expo/cli');
const folder = mkdtempSync(join(tmpdir(), 'unfoldit-public-'));
const digest = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
async function bundle(name, env) {
  const out = join(folder, `${name}.js`), assets = join(folder, name);
  await promisify(execFile)(process.execPath, [cli, 'export:embed', '--platform', 'android', '--dev', 'false', '--minify', 'false', '--entry-file', 'index.ts', '--bundle-output', out, '--assets-dest', assets],
    { cwd: app, env: { ...process.env, UNFOLDIT_PUBLIC: '0', UNFOLDIT_SELFTEST: '0', EXPO_PUBLIC_STATUS_HOST: '', EXPO_PUBLIC_AGENT_HOST: '', ...env, NODE_ENV: 'production' }, maxBuffer: 1 << 26 });
  let files = []; try { files = readdirSync(assets, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)); } catch { /* no assets at all */ }
  return { js: readFileSync(out, 'utf8'), names: files.join('\n'), digests: files.map(digest) };
}
const PROOF = ['Export proof report', 'NativeProof', 'phase0-proof', 'Move extended date to 21 December'];
const TEST = ["'7e57'", 'phase-02-sample', 'Start the lock trial', 'saveUntilKilled', 'Pause private review until the app is closed', 'Measure a long file', 'test-1', 'Start the Two Year Test', 'Run Phase 11 checks'];
const sample = digest(join(import.meta.dirname, '../packages/fixtures/vaults/phase-02-sample.db'));
const errors = [];
try {
  const [selftest, pilot, open] = await Promise.all([
    bundle('selftest', { UNFOLDIT_SELFTEST: '1' }),
    bundle('pilot', { EXPO_PUBLIC_STATUS_HOST: 'https://status.example.org', EXPO_PUBLIC_AGENT_HOST: 'https://agent.example.org' }),
    bundle('public', { UNFOLDIT_PUBLIC: '1' }),
  ]);
  const expect = (name, b, words, there) => { for (const w of words) if ((b.js.includes(w) || b.names.includes(w)) !== there) errors.push(there ? `control failed: the ${name} build has no "${w}"` : `the ${name} build contains "${w}"`); };
  expect('self-test', selftest, [...PROOF, ...TEST], true);
  expect('pilot', pilot, PROOF, true); expect('pilot', pilot, TEST, false);
  expect('public', open, [...PROOF, ...TEST], false);
  // No build knows the way to Sarvam or the private route. The words of the public script are the control that the text is really searched.
  for (const [name, b] of [['self-test', selftest], ['pilot', pilot], ['public', open]]) {
    expect(name, b, ['api.sarvam.ai', 'api-subscription-key', 'SARVAM_API_KEY', 'TAVILY_API_KEY', 'UPSTASH_REDIS_REST_TOKEN',
      'http://127.0.0.1:8768', 'Read any kind of document using only the supplied lines', 'private-speech', 'before-first-call'], false);
    expect(name, b, ['du-2026-12-15.covered.15.en', 'Private voice hasn'], true);
  }
  // Drive cannot be started by any build, so its code is in none. Words no speaker approved are offered only in the self-test app. Without an address there is no public label.
  for (const [name, b] of [['self-test', selftest], ['pilot', pilot], ['public', open]]) {
    expect(name, b, ['googleapis.com', 'drive.file', 'oauth2'], false);
    // The studies, their rules and their scoring belong to no app.
    expect(name, b, ['equipped-assistant', 'removedChains', 'Pairs right in both versions', 'running-a-study'], false);
    // The switch is worked out while bundling: only a plain "true" or "false" is left.
    const drafts = /LANGUAGES = \(0, \w+\.offeredLanguages\)\((true|false),/.exec(b.js)?.[1];
    if (drafts !== String(name === 'self-test')) errors.push(`the ${name} build has the switch for drafts at ${drafts}`);
    if (!b.js.includes(name === 'pilot' ? '"https://status.example.org"' : 'statusHost')) errors.push(`control failed: the ${name} build has no place for the public address`);
    if (name !== 'pilot' && b.js.includes('status.example.org')) errors.push(`the ${name} build has the address of another build`);
    expect(name, b, ['https://agent.example.org'], name === 'pilot');
  }
  expect('self-test', selftest, ['3 made-up lines, online voice'], true); expect('pilot', pilot, ['made-up lines, online voice'], false); expect('public', open, ['made-up lines, online voice'], false);
  if (!selftest.digests.includes(sample)) errors.push('control failed: the self-test build has no sample vault');
  for (const [name, b] of [['pilot', pilot], ['public', open]]) if (b.digests.includes(sample)) errors.push(`the ${name} build has the sample vault`);
  if (!open.js.includes('Start with an example')) errors.push('the public build is not the app');
} finally { rmSync(folder, { recursive: true, force: true }); }
console.log(errors.length ? errors.join('\n') : 'Bundles passed: test key and sample vault only in the self-test build, proof and check screens not in the public one.');
process.exitCode = errors.length ? 1 : 0;

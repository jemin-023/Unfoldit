/**
 * Says what is met, open or failed. It ends with 1 until nothing is open.
 *   node scripts/release-check.ts [<apk>]            14a, the release candidate
 *   node scripts/release-check.ts [<apk>] --public   14b, for everybody
 * It builds, signs and publishes nothing.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STUDY_IDS } from '../packages/evaluation/src/index.ts';
import { repo, results } from './evaluate.ts';
import { ready, releaseLines, type ApkFacts, type Facts, type OpenItem, type Released } from './release-rules.ts';

const args = process.argv.slice(2), stage = args.includes('--public') ? '14b' : '14a', apkPath = args.find((a) => !a.startsWith('--'));
const git = (...a: string[]) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' }).trim(), commit = git('rev-parse', 'HEAD');
let apk: ApkFacts | null = null;
if (apkPath) {
  if (!existsSync(apkPath)) { console.error('Stopped: no such APK'); process.exit(2); }
  const r = spawnSync(process.execPath, [join(repo, 'scripts/check-apk.mjs'), apkPath, 'com.unfoldit.app.pilot'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  try { apk = JSON.parse(r.stdout) as ApkFacts; } catch { console.error(`Stopped: the APK could not be checked. ${r.stderr.split('\n').find((l) => l.includes('Error')) ?? 'The Android build tools are needed'}`); process.exit(2); }
}
const file = JSON.parse(readFileSync(join(repo, 'docs/release/open-items.json'), 'utf8')) as { certSha256: string; team: string[]; released: Released | null; items: OpenItem[] };
const kept = new Map(results().map((r) => [r.study, r.outcome.verdict])), known = spawnSync('git', ['merge-base', '--is-ancestor', commit, 'origin/main'], { cwd: repo }).status === 0;
/** Pages and kept results may change after a proof. Code, tests, rules and lock files may not. */
const sameCode = (c: string) => /^[0-9a-f]{10,40}$/.test(c) && spawnSync('git', ['merge-base', '--is-ancestor', c, commit], { cwd: repo }).status === 0 && spawnSync('git', ['diff', '--quiet', c, commit, '--', '.', ':(exclude)docs', ':(exclude)packages/evaluation/results'], { cwd: repo }).status === 0;
const facts: Facts = { today: new Date().toISOString().slice(0, 10), commit, clean: git('status', '--porcelain') === '', onMain: known, sameCode, team: file.team, apk, certSha256: file.certSha256, released: file.released, studies: STUDY_IDS.map((id) => ({ id, verdict: kept.get(id) ?? 'not-run' })), items: file.items };
const lines = releaseLines(facts, stage), sign = { met: 'met   ', open: 'OPEN  ', failed: 'FAILED' } as const;
console.log(`${stage === '14a' ? 'Release candidate (14a)' : 'Release for everybody (14b)'}, ${commit.slice(0, 10)}\n`);
for (const l of lines) console.log(`${sign[l.state]}  ${l.name}\n        ${l.why}`);
const n = (s: string) => lines.filter((l) => l.state === s).length;
console.log(`\n${ready(lines) ? 'Everything is met. Releasing stays the decision of the owner.' : `Not ready: ${n('open')} open, ${n('failed')} failed, ${n('met')} met.`}`);
process.exitCode = ready(lines) ? 0 : 1;

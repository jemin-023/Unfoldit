// Looks at staged and tracked paths. A plain "git status" would hide ignored secrets.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { digestsOfFile } from './evaluate.ts';
import { forbidden, holdoutLeaks, isReadingFixture, readingProblems, secretIn } from './git-rules.ts';

const cwd = join(import.meta.dirname, '..');
const git = (...a) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean);
const tracked = git('ls-files', '-z');
const staged = git('diff', '--cached', '--name-only', '--diff-filter=d', '-z');
const errors = [];
for (const p of new Set([...tracked, ...staged])) { const why = forbidden(p); if (why) errors.push(`${p}: ${why}`); }
const ours = [...new Set([...tracked, ...staged])].filter((p) => /^(apps|packages|services|scripts|docs)\//.test(p) && !p.includes('/raw/') && !/\.(png|jpg|pdf)$/.test(p));
for (const p of ours) {
  let text; try { text = readFileSync(join(cwd, p), 'utf8'); } catch { continue; }
  const why = secretIn(text); if (why) errors.push(`${p}: contains ${why}`); // the value itself is never printed
}
// Reading fixtures (public, licensed or made-up papers only) must say where they came from. No folder yet is fine.
const reading = [...new Set([...tracked, ...staged])].flatMap((p) => { const rel = isReadingFixture(p); return rel && existsSync(join(cwd, p)) ? [{ path: rel, sha256: createHash('sha256').update(readFileSync(join(cwd, p))).digest('hex') }] : []; });
let sources = null; try { sources = JSON.parse(readFileSync(join(cwd, 'packages/fixtures/reading/papers/sources.json'), 'utf8')); } catch { /* absent or unreadable: every file then lacks an entry */ }
errors.push(...readingProblems(reading, sources));
// The unseen cases of the studies stay outside the repository.
const { holdout } = JSON.parse(readFileSync(join(cwd, 'packages/evaluation/register.json'), 'utf8'));
if (holdout) errors.push(...holdoutLeaks([...new Set([...tracked, ...staged])].filter((p) => existsSync(join(cwd, p))).map((path) => ({ path, digests: digestsOfFile(readFileSync(join(cwd, path))) })), holdout.files));
const base = '05c1b0927702a2ec562ed87c6c46ab8e84613bb4';
const changed = git('diff', '--name-only', '-z', base, '--', 'UnfoldIt_Final/Sources');
if (changed.length) errors.push(`archived originals changed: ${changed.join(', ')}`);
const ignored = git('ls-files', '-o', '-i', '--exclude-standard', '--directory', '-z').filter((p) => forbidden(p) && !p.endsWith('/'));
if (ignored.length) console.log(`Ignored local files (names only): ${ignored.join(', ')}`);
console.log(errors.length ? errors.join('\n') : `Git check passed: ${tracked.length} tracked, ${staged.length} staged.`);
process.exitCode = errors.length ? 1 : 0;

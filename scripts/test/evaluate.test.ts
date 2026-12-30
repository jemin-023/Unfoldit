import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { digestsOfFile, outside, repo } from '../evaluate.ts';
import { holdoutLeaks } from '../git-rules.ts';

const folder = mkdtempSync(join(tmpdir(), 'unfoldit-study-')); after(() => rmSync(folder, { recursive: true, force: true }));
const env = { ...process.env, CI: '', GITHUB_ACTIONS: '' }, run = (args: string[], more: object = {}) => { const r = spawnSync(process.execPath, [join(repo, 'scripts/evaluate.ts'), ...args], { encoding: 'utf8', env: { ...env, ...more } }); return { code: r.status, out: r.stdout, err: r.stderr }; };
const place = (name: string) => { const p = join(folder, name); mkdirSync(p); return p; };

test('answers never lie in the repository, not even behind a link, and nothing runs in CI', () => {
  const link = join(folder, 'link'); symlinkSync(join(repo, 'packages'), link, 'junction');
  for (const inside of [repo, join(repo, 'packages'), link]) assert.throws(() => outside(inside, {}), /inside the repository/);
  assert.throws(() => outside(join(repo, '..'), {}), /repository lies inside/); assert.throws(() => outside(folder, { CI: 'true' }), /CI/); assert.throws(() => outside(undefined, {}), /exists/); assert.ok(outside(folder, {}));
  const r = run(['score', 'scope', folder], { CI: 'true' }); assert.equal(r.code, 1); assert.match(r.err, /never runs in CI/);
});
test('from empty sheets to a result, with made-up answers that are never kept', () => {
  const at = place('scope'), before = readdirSync(join(repo, 'packages/evaluation/results'));
  writeFileSync(join(at, 'items.json'), JSON.stringify(Array.from({ length: 40 }, (_, i) => ({ id: `case-${i}`, bounded: i < 20 }))));
  assert.match(run(['sheets', 'scope', at]).out, /runs\.jsonl: 40 lines/); assert.match(run(['sheets', 'scope', at]).err, /already there/);
  const empty = run(['score', 'scope', at]); assert.equal(empty.code, 1); assert.match(empty.err, /40 lines cannot be used/);
  const lines = readFileSync(join(at, 'runs.jsonl'), 'utf8').trim().split('\n').map((l) => ({ ...(JSON.parse(l) as { bounded: boolean }), status: 'done', invented: false })).map((r) => ({ ...r, kept: r.bounded }));
  writeFileSync(join(at, 'runs.jsonl'), lines.map((l) => JSON.stringify(l)).join('\n')); writeFileSync(join(at, 'MADE-UP'), '');
  const r = run(['score', 'scope', at]); assert.equal(r.code, 0, r.err); assert.match(r.out, /made-up data, not a result/); assert.match(r.out, /\*\*Passed\.\*\*/); assert.doesNotMatch(r.out, /case-\d/);
  const kept = run(['score', 'scope', at, '--write']); assert.equal(kept.code, 1); assert.match(kept.err, /never kept/); assert.deepEqual(readdirSync(join(repo, 'packages/evaluation/results')), before);
  writeFileSync(join(at, 'runs.jsonl'), lines.slice(1).map((l) => JSON.stringify(l)).join('\n')); rmSync(join(at, 'MADE-UP')); const part = run(['score', 'scope', at, '--write']); assert.equal(part.code, 1); assert.match(part.err, /only a complete study/);
});
test('status names every study and what it needs, and claims nothing', () => {
  const r = run(['status']); assert.equal(r.code, 0, r.err); assert.match(r.out, /whole-case: not run/); assert.match(r.out, /community-photos: deferred/); assert.match(r.out, /Holdout: none sealed/); assert.equal(run(['lock']).code, 1); assert.equal(run(['score', 'nonsense', folder]).code, 1); assert.equal(run([]).code, 1);
});
test('a sealed file is found under another name and with other line endings', () => {
  const secret = Buffer.from('An unseen case.\r\nSecond line, long enough to be real.\r\n'), sealed = digestsOfFile(secret); assert.equal(sealed.length, 2);
  const file = (path: string, b: Buffer) => ({ path, digests: digestsOfFile(b) }), git = Buffer.from(secret.toString().replaceAll('\r\n', '\n'));
  assert.deepEqual(holdoutLeaks([file('docs/notes.txt', git), file('a.bin', secret), file('b', Buffer.from('else'))], sealed), ['docs/notes.txt: belongs to the sealed holdout and must not be here', 'a.bin: belongs to the sealed holdout and must not be here']);
  assert.deepEqual(digestsOfFile(Buffer.from([0, 13, 10])), [createHash('sha256').update(Buffer.from([0, 13, 10])).digest('hex')]);
});
test('the Git check looks for the holdout', () => { assert.match(execFileSync(process.execPath, [join(repo, 'scripts/check-git.mjs')], { encoding: 'utf8', cwd: repo }), /Git check passed/); });

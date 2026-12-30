/** The linker stays exactly as it was when it was tested. The files must match the tested commit, not only the list beside them. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '../../..'), TESTED = 'a6a78903c8c4', LIST = 'packages/fixtures/drafts/freeze-12.json';
/** The list itself is pinned here, so it cannot be changed together with the files. */
const LIST_DIGEST = '824da03745ca116a6b2d64145f702ca4f00e1b62c5719e364c91d47d32185cf8';
const digest = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');
/** Line endings may differ between a checkout and the stored blob, never the text. */
const text = (b: Buffer) => b.toString('utf8').replaceAll('\r\n', '\n');
const committed = (commit: string, path: string) => text(execFileSync('git', ['show', `${commit}:${path}`], { cwd: repo, maxBuffer: 1 << 26 }));

/** The freeze of the unseen test on public papers. From then on, these files are the ones that were tested. */
const NOW = 'packages/fixtures/drafts/freeze-13.json';
test('the linker files are the ones frozen for the unseen test on public papers', () => {
  const { files, kind, commit } = JSON.parse(text(readFileSync(join(repo, NOW)))) as { files: Record<string, string>; kind: string; commit: string };
  assert.equal(kind, 'unseen'); assert.equal(Object.keys(files).length, 10);
  for (const [path, hash] of Object.entries(files)) {
    const now = text(readFileSync(join(repo, path)));
    assert.equal(now, committed(commit, path), path); assert.equal(digest(now), hash, path);
  }
});
test('the earlier lists stay as history, and the scorer and the first sources did not change since round 9', () => {
  const list = text(readFileSync(join(repo, LIST))), { commit, files } = JSON.parse(list) as { commit: string; files: Record<string, string> };
  assert.equal(digest(list), LIST_DIGEST); assert.ok(commit.startsWith(TESTED)); for (const [path, hash] of Object.entries(files)) assert.equal(digest(committed(commit, path)), hash, path);
  const nine = 'packages/fixtures/drafts/freeze-9.json';
  assert.equal(text(readFileSync(join(repo, nine))), committed('002b6c1', nine));
  for (const path of ['packages/core/src/score.ts', 'packages/core/src/values.ts', 'packages/fixtures/records/ons-claims.json', 'packages/fixtures/records/source-pool.json', 'scripts/unseen.ts', 'scripts/score-linker.ts']) assert.equal(text(readFileSync(join(repo, path))), committed('002b6c1', path), path);
});

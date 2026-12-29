/** The linker stays exactly as it was tested in round 9. Both the manifest and the files must match the signed-off commit. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '../../..'), SIGNED_OFF = '002b6c1', MANIFEST = 'packages/fixtures/drafts/freeze-9.json';
const digest = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const committed = (path: string) => execFileSync('git', ['show', `${SIGNED_OFF}:${path}`], { cwd: repo, maxBuffer: 1 << 26 });
/** Line endings may differ between a checkout and the stored blob, never the text. */
const text = (b: Buffer) => b.toString('utf8').replaceAll('\r\n', '\n');

test('the ten frozen files are the ones tested in round 9', () => {
  const manifest = readFileSync(join(repo, MANIFEST));
  assert.equal(text(manifest), text(committed(MANIFEST)));
  const { files } = JSON.parse(text(manifest)) as { files: Record<string, string> };
  assert.equal(Object.keys(files).length, 10);
  for (const [path, hash] of Object.entries(files)) {
    const now = readFileSync(join(repo, path));
    assert.equal(digest(now), hash, path);
    assert.equal(text(now), text(committed(path)), path);
  }
});

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readJson } from '../src/index.ts';

test('the committed sample vault is unchanged and encrypted', () => {
  const m = readJson('vaults/phase-02-sample.json') as { file: string; sha256: string; bytes: number; publishedTestKey: string };
  const body = readFileSync(new URL(`../vaults/${m.file}`, import.meta.url));
  assert.equal(body.length, m.bytes); assert.equal(createHash('sha256').update(body).digest('hex'), m.sha256);
  assert.match(m.publishedTestKey, /^[0-9a-f]{64}$/);
  for (const words of ['SQLite format 3', 'CREATE TABLE', 'sample-du', 'University of Delhi']) assert.ok(!body.includes(words), words);
});

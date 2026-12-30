import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { qrCode } from '../src/index.ts';

const { codes } = JSON.parse(readFileSync(new URL('./qr-reference.json', import.meta.url), 'utf8')) as { codes: { text: string; version: number; mask: number; sha256: string }[] };
const digest = (m: boolean[][]) => createHash('sha256').update(m.map((r) => r.map((x) => (x ? '1' : '0')).join('')).join('\n')).digest('hex');

test('the squares are those of an independent writer, versions 1 to 10', () => {
  assert.deepEqual(codes.map((c) => c.version), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const c of codes) { const m = qrCode(c.text, c.mask); assert.equal(m.length, 17 + 4 * c.version, c.text); assert.equal(digest(m), c.sha256, `version ${c.version}`); }
});
test('it chooses a pattern by itself, and always the same one', () => {
  const m = qrCode('https://status.example.org/s/abcdefghij234567klmn');
  assert.deepEqual(m, qrCode('https://status.example.org/s/abcdefghij234567klmn'));
  assert.ok([0, 1, 2, 3, 4, 5, 6, 7].some((k) => digest(qrCode('https://status.example.org/s/abcdefghij234567klmn', k)) === digest(m)));
});
test('a text that is too long is an error, never a broken code', () => { assert.throws(() => qrCode('x'.repeat(214))); assert.throws(() => qrCode('')); assert.equal(qrCode('x'.repeat(213)).length, 57); });

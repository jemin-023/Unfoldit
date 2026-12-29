import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isWrongKeyError, pdfSubtests, shareSubtests } from '../src/diagnostics/evidence.ts';

const ref = JSON.parse(readFileSync(new URL('../../../packages/fixtures/records/notice-2026-12-15.reference.json', import.meta.url), 'utf8'));
const mixed = (g: Record<string, number[]>) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.toReversed()]));
const solid = (g: Record<string, number[]>) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.map(() => 90)]));
const other = { ...ref, grids: mixed(ref.grids) };
const allOk = (g: Record<string, { ok: boolean }>) => Object.values(g).every((s) => s.ok);

test('the real page passes, a solid or different page does not', () => {
  assert.ok(allOk(pdfSubtests(ref, other, ref)));
  assert.equal(pdfSubtests({ ...ref, grids: solid(ref.grids) }, other, ref)['not-blank']?.ok, false);
  assert.equal(pdfSubtests(other, other, ref)['date-matches']?.ok, false);
  assert.equal(pdfSubtests({ ...ref, page: 2 }, other, ref)['source-hash']?.ok, false);
  assert.equal(pdfSubtests(ref, ref, ref)['other-notice-rejected']?.ok, false);
});
test('one warm share does not prove a cold one', () => {
  const g = shareSubtests([{ cold: false, sha256: 'h', state: 'accepted' }], 'h');
  assert.equal(g['warm-share']?.ok, true);
  assert.equal(g['cold-share'], undefined);
  assert.equal(g['cancel-leaves-nothing'], undefined);
});
test('a different file or a copy left after cancel fails', () => {
  assert.equal(shareSubtests([{ cold: true, sha256: 'x', state: 'accepted' }], 'h')['cold-share']?.ok, false);
  assert.equal(shareSubtests([{ cold: true, sha256: 'h', state: 'cancelled', gone: false }], 'h')['cancel-leaves-nothing']?.ok, false);
  assert.equal(shareSubtests([{ cold: true, sha256: 'h', state: 'cancelled' }], 'h')['cancel-leaves-nothing'], undefined);
});
test('only the wrong-key error counts', () => {
  assert.equal(isWrongKeyError('Error code 26: file is not a database'), true);
  assert.equal(isWrongKeyError('unable to open database file'), false);
});

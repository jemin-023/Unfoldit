import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { openMarks, readSet, type Marks } from '../unseen.ts';

const pairs = [['a', 'b']];
function set(files: Record<string, string>) {
  const folder = mkdtempSync(join(tmpdir(), 'unfoldit-set-'));
  try { for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text); return readSet(folder, pairs); } finally { rmSync(folder, { recursive: true }); }
}
const side = (highlights: unknown[], pair = ['b', 'a']) => JSON.stringify({ pair, highlights });

test('highlights are placed by which time the words appear', () => {
  const { drafts, problems } = set({ 'draft-1.txt': 'A 62%.\r\nB 62%.', 'draft-1.highlights.json': side([{ text: '62%', occurrence: 2 }]) });
  assert.deepEqual(problems, []);
  assert.deepEqual(drafts[0]!.highlights, [{ start: 9, end: 12, text: '62%' }]);
});
test('problems name the draft but never repeat its text', () => {
  const { problems } = set({ 'draft-1.txt': 'secret 62%', 'draft-1.highlights.json': side([{ text: 'hidden', occurrence: 1 }, { text: 'secret 62', occurrence: 1 }, { text: '62%', occurrence: 1 }], ['a', 'c']), 'draft-2.txt': 'x' });
  assert.equal(problems.length, 4);
  assert.doesNotMatch(problems.join(), /secret|hidden|62/);
});
test('unfinished marks are listed', () => {
  const drafts = [{ name: 'draft-1', text: '62% and 51%', pair: ['a', 'b'], highlights: [] }];
  const marks = (list: Marks['drafts'][string]): Marks => ({ finished: true, drafts: { 'draft-1': list } });
  assert.equal(openMarks(marks([{ start: 0, end: 3, text: '62%', choice: null }]), drafts).length, 1);
  assert.equal(openMarks(marks([{ start: 0, end: 3, text: '62%', choice: { label: 'clear', supportSets: [] } }]), drafts).length, 1);
  assert.equal(openMarks(marks([{ start: 0, end: 11, text: '62% and 51%', choice: { label: 'no-link', supportSets: [] } }]), drafts).length, 1);
  assert.equal(openMarks(marks([{ start: 0, end: 3, text: '62%', choice: { label: 'no-link', supportSets: [] } }]), drafts).length, 0);
  assert.equal(openMarks({ finished: true, drafts: {} }, drafts).length, 1);
});
test('the marking page and its helper never load the linker', () => {
  for (const f of ['mark-drafts.mjs', 'mark-drafts.html', 'unseen.ts']) assert.doesNotMatch(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), /linker\.ts|linkDraft|core\/src\/index/);
});

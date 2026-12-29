import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { linkDraft, readDraft, readSources, scoreDraft } from '../../packages/core/src/index.ts';
import { openMarks, readSet, readText, repo, setFolder, toMarks, type Marks } from '../unseen.ts';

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
// Round 1 failed and became practice. Its answers came from an AI. This only guards against wrong links coming back.
test('round 1 drafts, now practice: no wrong link and nothing unclear dismissed', () => {
  const files = ['ons-claims', 'source-pool'].map((f) => JSON.parse(readFileSync(join(repo, `packages/fixtures/records/${f}.json`), 'utf8'))), { claims, evidence } = readSources(files.flatMap((f) => f.sources));
  const marks = JSON.parse(readText(join(setFolder('1'), 'marks.json'))) as Marks;
  for (const d of readSet(setFolder('1'), files[1].pairs).drafts) {
    const draft = readDraft(d.text, d.name), s = scoreDraft(draft, draft.kind === 'read' ? linkDraft(draft, claims, evidence, []) : [], toMarks(marks, d.name));
    assert.deepEqual([...s.extra, ...s.marked.filter((m) => m.verdict === 'wrong' || (/group|unclear/.test(m.mark.label) && m.verdict !== 'not-sure'))], [], d.name);
  }
});

/** The practice score on the drafts used for tuning. It says nothing about unseen drafts. */
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { linkDraft, readDraft, readSources, report, scoreDraft, type SourceEntry } from '../../packages/core/src/index.ts';
import { readJson } from '../../packages/fixtures/src/index.ts';
import { readSet, readText, setFolder, toMarks, type Marks } from '../unseen.ts';

test('practice total: 353 of 503 clear uses, no wrong automatic link', () => {
  const [ons, pool] = ['ons-claims', 'source-pool'].map((f) => readJson(`records/${f}.json`) as { sources: SourceEntry[]; pairs: string[][] }), { claims, evidence } = readSources([...ons!.sources, ...pool!.sources]);
  const scores = ['1', '3', '4', '5', '6', '7', '8', '9', '10', '11'].flatMap((round) => {
    const folder = setFolder(round), marks = JSON.parse(readText(join(folder, 'marks.json'))) as Marks;
    return readSet(folder, pool!.pairs).drafts.map((d) => { const draft = readDraft(d.text, d.name); return scoreDraft(draft, draft.kind === 'read' ? linkDraft(draft, claims, evidence, []) : [], toMarks(marks, d.name)); });
  });
  const r = report(scores), clear = Object.values(r.table.clear).reduce((a, b) => a + b, 0), wrong = Object.values(r.table).reduce((n, row) => n + row.wrong, 0);
  assert.deepEqual([scores.length, r.table.clear.correct, clear, wrong, r.extra], [80, 353, 503, 0, 0]);
});

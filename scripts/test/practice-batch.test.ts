import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseBatch } from '../practice-batch.ts';

test('marks and codes are read out of the text', () => {
  const { items, problems } = parseBatch('=== draft 1 | pair 1 ===\nIt is [[62%|A5]], [[a majority|A5|B1]], [[9%|n]] and [[62%|G]].\n\n=== draft 2 | pair 1 ===\nBad [[62%|A99]].\n=== end ===');
  assert.equal(items[0]!.text, 'It is 62%, a majority, 9% and 62%.\n');
  assert.deepEqual(items[0]!.marks.map((m) => [m.text, m.label, m.supportSets.length]), [['62%', 'clear', 1], ['a majority', 'clear', 2], ['9%', 'no-link', 0], ['62%', 'group-missing', 0]]);
  for (const m of items[0]!.marks) assert.equal(items[0]!.text.slice(m.start, m.end), m.text);
  assert.deepEqual(problems, ['draft 2: unknown code A99, left out']);
});

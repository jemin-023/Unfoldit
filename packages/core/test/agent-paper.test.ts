import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { partsOfPaper, pastedPaper, toAgentPaper, type PageBox, type ReadLine, type ReadPage } from '../src/index.ts';

const hash = async (text: string) => createHash('sha256').update(text).digest('hex');

function line(id: string, number: number, text: string | null, box: PageBox): ReadLine {
  return {
    id: `${id}/1/${number}`, number, text, box, words: [], source: 'page',
    state: text === null ? 'unread' : 'read', doubts: [], readings: [],
  };
}

function page(pageId: string, lines: ReadLine[]): ReadPage {
  return { pageId, reading: 1, lines, gaps: [], hidden: 'none' };
}

test('an OCR receipt keeps line items and their prices together with exact references', async () => {
  const name = line('receipt', 2, 'MILK', [0.1, 0.2, 0.12, 0.03]);
  const price = line('receipt', 3, '₹62.00', [0.7, 0.202, 0.12, 0.03]);
  const unread = line('receipt', 4, null, [0.1, 0.45, 0.75, 0.03]);
  const receipt = page('receipt', [
    price, unread, name, line('receipt', 1, 'Maple Market', [0.1, 0.1, 0.6, 0.04]),
  ]);
  const result = await toAgentPaper([receipt], hash);
  assert.deepEqual(result.rows[1]?.cells, [
    { alias: 'p1.2', text: 'MILK', mark: '' },
    { alias: 'p1.3', text: '₹62.00', mark: '' },
  ]);
  assert.deepEqual(result.rows[2]?.cells, [{ alias: 'p1.4', text: '', mark: '▨' }]);
  assert.equal(result.refs.get('p1.3'), price.id);
  assert.equal(result.words.get('p1.4'), unread);
  assert.equal(result.unread, 1);
  assert.equal(result.digest, (await toAgentPaper([{ ...receipt, lines: receipt.lines.toReversed() }], hash)).digest);
  assert.notEqual(result.digest, (await toAgentPaper([{ ...receipt, reading: 2 }], hash)).digest);
});

test('visual rows in different prose columns or pages stay distinct', async () => {
  const first = page('notice', [
    line('notice', 1, 'Left column line one', [0.08, 0.2, 0.35, 0.03]),
    line('notice', 2, 'Left column line two', [0.08, 0.24, 0.35, 0.03]),
    line('notice', 3, 'Left column line three', [0.08, 0.28, 0.35, 0.03]),
    line('notice', 4, 'Right column line one', [0.55, 0.2, 0.35, 0.03]),
    line('notice', 5, 'Right column line two', [0.55, 0.24, 0.35, 0.03]),
    line('notice', 6, 'Right column line three', [0.55, 0.28, 0.35, 0.03]),
  ]);
  const second = page('annex', [line('annex', 1, 'Annex conditions', [0.08, 0.2, 0.35, 0.03])]);
  const result = await toAgentPaper([first, second], hash);
  assert.deepEqual(result.rows.map(({ cells }) => cells.map(({ alias }) => alias)), [
    ['p1.1'], ['p1.2'], ['p1.3'], ['p1.4'], ['p1.5'], ['p1.6'], ['p2.1'],
  ]);
  assert.equal(result.refs.get('p2.1'), 'annex/1/1');
});

test('pasted Office text keeps exact characters and the original line numbers', async () => {
  const result = await pastedPaper('छात्रावास सूचना\r\n\r\nशुल्क\t₹५००\r\n', hash);
  assert.deepEqual(result.rows.map(({ cells }) => cells[0]), [
    { alias: 'p1.1', text: 'छात्रावास सूचना', mark: '' },
    { alias: 'p1.3', text: 'शुल्क\t₹५००', mark: '' },
  ]);
  assert.equal(result.refs.get('p1.3'), 'pasted/1/3');
  assert.equal(result.words.get('p1.3')?.source, 'user');
  assert.equal(result.unread, 0);
  assert.notEqual(result.digest, (await pastedPaper('छात्रावास सूचना\nशुल्क\t₹५०१', hash)).digest);
});

test('known gaps and missing printed pages count toward incomplete coverage', async () => {
  const notice = page('notice', [line('notice', 1, 'Page 1 of 2', [0.1, 0.9, 0.3, 0.03])]);
  notice.gaps.push({ box: [0.1, 0.25, 0.5, 0.09], why: 'covered' });
  const result = await toAgentPaper([notice], hash);
  assert.equal(result.unread, 2);
  assert.equal(result.rows.length, 1);
});

test('Reader parts reassemble in order and a part cannot cite lines outside its rows', async () => {
  const receipt = page('receipt', [
    line('receipt', 1, 'Toast', [0.1, 0.2, 0.12, 0.03]),
    line('receipt', 2, '₹80.00', [0.7, 0.2, 0.12, 0.03]),
    line('receipt', 3, 'Total ₹80.00', [0.1, 0.3, 0.5, 0.03]),
  ]);
  const result = await toAgentPaper([receipt], hash);
  const parts = partsOfPaper(result, 1);
  assert.equal(parts.length, 2);
  assert.deepEqual(parts.flatMap(({ rows }) => rows), result.rows);
  assert.equal(parts[0]?.rows[0]?.cells.length, 2);
  assert.ok(parts[0]?.refs.has('p1.2'));
  assert.ok(!parts[0]?.words.has('p1.3'));
  assert.ok(parts.every(({ digest }) => digest === result.digest));
  assert.throws(() => partsOfPaper(result, 0), RangeError);
});

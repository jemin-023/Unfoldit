import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { CompareView } from '@unfoldit/core';
import { officeFile } from '@unfoldit/fixtures/office';
import type { OpenCase } from '@unfoldit/store';
import { newCompareCase, paperText, setPaper, type Paper } from '../src/case/compare.ts';
import { placeIn, planCopy } from '../src/case/files.ts';
import { listOfChanges } from '../src/case/list.ts';
import { tables, translate, type Key } from '../src/i18n/index.ts';
import { sayUnread } from '../src/place.ts';
import { given, world } from './world.ts';

const DAY = '2026-12-30', view = (c: OpenCase) => c.evaluation.result as CompareView, paper = async (name: string): Promise<Paper> => { const g = await given(name, officeFile(name)); return { title: name, text: g.text, from: g.from }; };

test('a promise and a contract: the first is saved, the second compares them, and a changed paper compares again', async () => {
  const { vault, get } = await world(), put = async (side: 'a' | 'b', p: Paper) => { const c = await get('p'); assert.ok((await vault.saveRevision('p', c.revision, setPaper(c, side, p, DAY)!)).ok); return get('p'); };
  await vault.createCase(newCompareCase('p', 'promise', 'P', await paper('promise.docx'), DAY)); let c = await get('p');
  assert.deepEqual([c.kind, c.pair, c.attention, view(c).rows, c.documents.length], ['compare', 'promise', true, [], 1]);
  c = await put('b', await paper('contract.docx')); assert.deepEqual(view(c).rows.map((r) => r.label), ['differs', 'exception', 'agrees', 'not-mentioned']); assert.deepEqual(c.files.map((f) => f.name), ['promise.docx', 'contract.docx']);
  assert.deepEqual(placeIn(c.documents[1], view(c).rows[0]!.b!.start), { where: 'body', number: 2 });
  c = await put('b', { title: 'new', text: paperText(c.documents[1])!.replace('₹1,350', '₹1,200') }); assert.equal(view(c).rows[0]!.label, 'agrees'); assert.equal(paperText(c.documents[0]), (await paper('promise.docx')).text);
  assert.deepEqual((await vault.history('p')).map((h) => (h.evaluation.result as CompareView).rows[0]?.label ?? null), ['agrees', 'differs', null]); assert.equal((await vault.documentsAt('p', 2)).length, 2);
});
test('an invoice needs one paper only, and updates never touch a comparison', async () => {
  const { vault, get, updates } = await world(); await vault.createCase(newCompareCase('i', 'invoice', 'I', { title: 'x', text: 'Total 100.02\r\nPrepaid 10.00\r\nAmount due 90.04' }, DAY));
  let c = await get('i'); assert.deepEqual([view(c).invoice!.difference, c.attention], ['0.02', true]); await updates.check(); await updates.review(vault); assert.equal((await get('i')).revision, 1);
  await vault.saveRevision('i', 1, setPaper(c, 'a', { title: 'x', text: 'Total 100.02\nPrepaid 10.00\nAmount due 90.02' }, DAY)!); c = await get('i'); assert.deepEqual([view(c).invoice!.state, c.attention], ['fits', false]);
  assert.equal((await vault.search('Prepaid')).length, 1);
});
test('the list of changes names the place, the words and the reason, in both languages', async () => {
  const g = await given('staff-report.docx', officeFile('staff-report.docx')), { document } = await import('../src/case/text.ts'), first = document('d', 't', g.text, { fileId: 'f', boxes: g.from.boxes, unread: [] }), copy = planCopy('docx', null, g.text, g.text.replace('Supervisors, February 2024, ONS | 62%', 'Supervisors, February 2024, ONS | 65%'), 'now');
  const en = listOfChanges('staff-report.docx', first, copy.left, 'en'), hi = listOfChanges('staff-report.docx', first, copy.left, 'hi');
  assert.match(en, /^Changes: staff-report\.docx\n\n1\. Table, row 2\n {3}“62%” becomes “65%”\n {3}… .*62%.* …\n {3}The place could not be found again/); assert.match(hi, /तालिका, पंक्ति 2\n {3}“62%” की जगह “65%”/);
});
test('every label, reason and unread part has words', () => {
  const code = (f: string) => readFileSync(join(import.meta.dirname, '../../../packages/core/src', f), 'utf8'), members = (f: string, type: string) => [...new RegExp(`export type ${type} = ([^;]+);`).exec(code(f))![1]!.matchAll(/'([^']+)'/g)].map((m) => m[1]!);
  for (const [prefix, list] of [['label', members('compare.ts', 'CompareLabel')], ['why', members('compare.ts', 'CompareReason')], ['unread', members('docx.ts', 'Unread')], ['left', [...members('docx.ts', 'Lock'), 'signed', 'no-writer']], ['place', members('docx.ts', 'Where')], ['problem', [...members('xml.ts', 'FileRefusal'), 'password', 'old-format', 'unreadable']]] as const) for (const x of list) assert.ok(`${prefix}.${x}` in tables.hi, `${prefix}.${x}`);
  assert.match(sayUnread((k: Key, v) => translate('en', k, v), 'rest:12345:The next: part'), /12,345 characters, from “The next: part”/);
});
test('the samples of the self-test app are the committed files', () => {
  const s = JSON.parse(readFileSync(join(import.meta.dirname, '../src/selftest/office-samples.json'), 'utf8')) as { files: Record<string, string> };
  for (const [n, b] of Object.entries(s.files)) assert.equal(b, officeFile(n).toString('base64'), n);
});

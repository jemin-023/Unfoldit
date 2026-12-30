import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { readDocx, type DraftView, type OfficePackage } from '@unfoldit/core';
import { deleted, footnotes, inserted, link, note, officeFile, par, r, table, toPackage, unzip, withParts, wordFile, zip } from '@unfoldit/fixtures/office';
import type { NewCase, OpenCase, StoredFile } from '@unfoldit/store';
import { acceptChange, changeSource, declineChange, editText, newTextCase, relinkFor, textOf, undoChange, type FromFile } from '../src/case/text.ts';
import { copyName, isAsMeant, placeIn, planCopy, readFile, type Unpack } from '../src/case/files.ts';
import { draft, upgraded, world } from './world.ts';

const unpack: Unpack = async (b) => { try { return { ok: true, value: toPackage(unzip(Buffer.from(b))) }; } catch { return { ok: false, failure: 'damaged' }; } };
const DAY = '2026-12-30', WHEN = '2026-12-30T10:00:00Z', digest = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
export async function given(name: string, bytes: Uint8Array): Promise<{ text: string; from: FromFile }> { const f = await readFile(name, bytes, unpack); if (!f.ok) throw new Error(f.problem); const file: StoredFile = { id: `file-${name}`, name, format: f.file.format, bytes, sha256: digest(bytes) }; return { text: f.file.text, from: { file, boxes: f.file.boxes, unread: f.file.unread } }; }
const caseOf = async (id: string, name: string, bytes: Uint8Array, here: Parameters<typeof newTextCase>[7] = []): Promise<NewCase> => { const g = await given(name, bytes); return newTextCase(id, 'text', 'check', name, name, g.text, undefined, here, undefined, g.from); };
const offers = (c: OpenCase) => draft(c).rows.filter((x) => x.offer?.own).map((x) => [x.words, x.offer!.own!.sentence]);

test('a Word file is saved whole, with the place of every line, and its figures are linked as in a pasted text', async () => {
  const { vault, get, updates } = await world(), bytes = officeFile('staff-report.docx');
  await updates.check(); await vault.createCase(await caseOf('w', 'staff-report.docx', bytes, await updates.here()));
  const c = await get('w'), stored = (await vault.file(c.files[0]!.id))!;
  assert.deepEqual([c.files, digest(stored.bytes), stored.sha256], [[{ id: 'file-staff-report.docx', name: 'staff-report.docx', format: 'docx' }], digest(bytes), digest(bytes)]);
  assert.deepEqual(c.documents[0]!.unread, ['comments']);
  const v = draft(c), first = v.rows[0]!;
  assert.deepEqual([first.words, first.status, first.linked?.claimId], ['62%', 'automatic', 'ons-tus-2024/staff-management/supervisors']);
  const harrow = v.rows.find((x) => textOf(c.documents).slice(0, x.start).endsWith('Harrow Council found that '))!; assert.notEqual(harrow.status, 'automatic'); assert.equal(harrow.linked, null);
  assert.deepEqual(placeIn(c.documents[0], first.start), { where: 'body', number: 2 });
  const cell = v.rows.find((x) => /February 2024, ONS \| $/.test(textOf(c.documents).slice(0, x.start)))!; assert.equal(placeIn(c.documents[0], cell.start)?.row, 2);
});
test('accept, undo and three versions, and the copy has exactly the accepted change', async () => {
  const { vault, get, updates } = await world(), bytes = officeFile('staff-report.docx'), first = (await given('a.docx', bytes)).text;
  await updates.check(); await vault.createCase(await caseOf('w', 'a.docx', bytes, await updates.here()));
  let c = await get('w'); const change = draft(c).effects.find((e) => e.action === 'change' && e.to === '65%')!;
  const e = acceptChange(c, change); assert.ok(e.ok); await vault.saveText('w', c.revision, e.change); c = await get('w');
  assert.equal(textOf(c.documents), first.replace('62%', '65%')); assert.equal(c.documents[0]!.fileId, c.files[0]!.id); assert.deepEqual(placeIn(c.documents[0], draft(c).rows[0]!.start), { where: 'body', number: 2 });
  const files = unzip(Buffer.from((await vault.file(c.files[0]!.id))!.bytes)), pack = toPackage(files), copy = planCopy('docx', pack, first, textOf(c.documents), WHEN);
  assert.deepEqual([copy.done.map((x) => [x.old, x.text]), copy.left], [[['62%', '65%']], []]);
  const made = toPackage(unzip(zip(withParts(files, copy.xml!)))); assert.ok(isAsMeant(made, copy)); assert.ok(!isAsMeant(pack, copy));
  for (const [n, x] of Object.entries(pack.xml)) if (n !== 'word/document.xml') assert.equal(made.xml[n], x, n);
  const back = undoChange(c, c.edits[0]!.seq); assert.ok(back.ok); await vault.saveText('w', c.revision, back.change); c = await get('w');
  assert.equal(textOf(c.documents), first); assert.deepEqual(planCopy('docx', pack, first, textOf(c.documents), WHEN), { xml: null, done: [], left: [], text: null });
  assert.equal(digest((await vault.file(c.files[0]!.id))!.bytes), digest(bytes), 'the original is as it was'); assert.equal(copyName({ name: 'a.docx' }), 'a - UnfoldIt.docx');
});
test('edits by hand go into the copy where they fit, and onto the list where they do not', async () => {
  const bytes = zip(wordFile({ footnotes: footnotes(r(' Note.')), body: par(r('One 62% here'), note(1), r('.')) + par(r('Nine '), deleted('old'), inserted('new'), r(' words and '), link('a link'), r('.')) + table([r('Men'), r('41%')]) })), { text } = await given('b.docx', bytes), pack = toPackage(unzip(bytes));
  const now = text.replace('62%', '65%').replace('new', 'fresh').replace('a link', 'the link').replace('41%', '43%').replace('Nine', 'Ten'), copy = planCopy('docx', pack, text, now, WHEN);
  assert.deepEqual(copy.done.map((x) => x.text), ['65%', 'Ten', '43%']); assert.deepEqual(copy.left.map((x) => [x.old, x.text, x.reason]), [['new', 'fresh', 'tracked'], ['a', 'the', 'link']]);
  const added = planCopy('docx', pack, text, text.replace('One', 'New line.\n\nOne').replace('41%', '43%'), WHEN); assert.deepEqual([added.done.map((x) => x.text), added.left.every((x) => x.reason === 'layout'), added.left.length > 0], [['43%'], true, true]);
  assert.deepEqual(planCopy('docx', pack, `${text}?`, now, WHEN).left.map((x) => x.reason).filter((x) => x !== 'moved'), []);
});
test('Excel and PowerPoint give a list of changes with their places', async () => {
  const g = await given('s.xlsx', sheet()), c = newTextCase('x', 'text', 'check', 's', 's', g.text, undefined, [], undefined, g.from), at = g.text.indexOf('62%');
  assert.equal(g.text, 'Costs\n\nGroup | Share\n\nSupervisors | 62%\n\nTotal | 1,234.50'); assert.deepEqual(g.from.unread, ['hidden']);
  const { start: _, end: __, ...place } = placeIn(c.documents[0], at)!; assert.deepEqual(place, { sheet: 'Costs', cell: 'B2' }); assert.equal(placeIn(c.documents[0], g.text.indexOf('1,234'))!.formula, '=SUM(B1:B2)');
  const copy = planCopy('xlsx', null, g.text, g.text.replace('62%', '65%'), WHEN); assert.deepEqual([copy.xml, copy.done, copy.left.map((x) => [x.old, x.text, x.reason])], [null, [], [['62%', '65%', 'no-writer']]]);
});
test('a file that is too long is cut between paragraphs, and what was left out is named', async () => {
  const bytes = zip(wordFile({ body: Array.from({ length: 900 }, (_, i) => par(r(`Paragraph ${i} has ${'some plain words '.repeat(5)}and ${i % 90}% in it.`))).join('') })), f = await readFile('long.docx', bytes, unpack);
  assert.ok(f.ok && f.file.rest); assert.ok(f.file.text.length <= 60_000 && f.file.text.endsWith('in it.')); assert.match(f.file.rest.words, /^Paragraph \d+ has/); assert.match(f.file.unread.at(-1)!, /^rest:\d+:Paragraph/);
  const pack = toPackage(unzip(bytes)), copy = planCopy('docx', pack, f.file.text, f.file.text.replace(' 7% in', ' 8% in'), WHEN); assert.equal(copy.done.length, 1);
  const whole = readDocx({ ...pack, xml: { ...pack.xml, ...copy.xml! } }); assert.ok(whole.kind === 'read' && whole.text === copy.text && whole.text.length > 90_000, 'the part that was not read is still in the copy');
});
test('wrong files are refused with a reason, and nothing is saved', async () => {
  const why = async (b: Uint8Array) => { const f = await readFile('x', b, unpack); return f.ok ? 'read' : f.problem; };
  assert.equal(await why(Buffer.from('hello')), 'damaged'); assert.equal(await why(zip(new Map([['a.txt', Buffer.from('x')]]))), 'wrong-kind');
  assert.equal(await why(zip(wordFile({ body: par(r('x')), main: 'application/vnd.ms-word.document.macroEnabled.main+xml' }))), 'macros');
});

// Sources that the user adds

const LIBRARY = 'The Oakridge survey says 41% of adult visitors borrowed an audiobook. That is below our 50% target.\n\nIn our own office, 41% of the desks are free.\n\nThe room was used for 34 minutes on average by its visitors.';
const source = async () => (await given('library-survey.docx', officeFile('library-survey.docx')));
async function withLibrary() {
  const w = await world(); await w.vault.createCase(newTextCase('l', 'text', 'check', 'L', 'x', LIBRARY));
  const s = await source(), add = async (change: Parameters<typeof changeSource>[1], files?: StoredFile[]) => { const c = await w.get('l'), made = changeSource(c, change, files); assert.ok(made); assert.ok((await w.vault.saveRevision('l', c.revision, made)).ok); return w.get('l'); };
  return { ...w, add, c: await add({ id: 's1', title: 'Oakridge Library Survey 2026', text: s.text, addedOn: DAY, fileId: s.from.file.id }, [s.from.file]), text: s.text };
}
const yes = async (w: Awaited<ReturnType<typeof withLibrary>>, words: string) => { const c = await w.get('l'), row = draft(c).rows.find((x) => x.words === words && x.offer?.own)!; await w.vault.decideLink('l', c.revision, row.useId, { choice: 'confirm', claimId: row.offer!.claimId, evidenceVersionId: row.offer!.evidenceVersionId }, relinkFor(c, row.useId)); return w.get('l'); };

test('a figure of an added source is offered with its sentence, never linked by itself, and stays linked after a yes', async () => {
  const w = await withLibrary();
  assert.deepEqual(offers(w.c), [['41%', 'In March 2026, 41% of adult visitors borrowed an audiobook.'], ['34 minutes', 'Visitors spent 34 minutes in the reading room on average.']]);
  assert.ok(draft(w.c).rows.every((x) => x.status !== 'automatic'), 'nothing is linked without a yes'); assert.equal(draft(w.c).rows[0]!.offer!.own!.title, 'Oakridge Library Survey 2026');
  const c = await yes(w, '41%'), rows = draft(c).rows; assert.equal(rows[0]!.status, 'confirmed'); assert.equal(rows[0]!.linked!.own!.sentence, 'In March 2026, 41% of adult visitors borrowed an audiobook.');
  assert.deepEqual([rows[1]!.words, rows[1]!.status], ['below our 50% target', 'automatic'], 'what rests on it follows');
  assert.equal(rows[2]!.offer?.own, undefined, 'the same number about something else is not offered');
});
test('another year, other people or another place speak against a passage', async () => {
  const w = await world(), s = await source(), first = async (text: string) => { const c = { ...(await (async () => { const id = `c${Math.random()}`; await w.vault.createCase(newTextCase(id, 'text', 'check', 'x', 'x', text)); return w.get(id); })()) }; const made = changeSource(c, { id: 's', title: 'Oakridge Library Survey 2026', text: s.text, addedOn: DAY })!; return (made.evaluation.result as DraftView).rows[0]!.offer?.own?.sentence ?? null; };
  assert.equal(await first('In 2023, 29% of adult visitors borrowed an audiobook.'), 'In 2023, 29% of adult visitors borrowed an audiobook.');
  assert.equal(await first('In 2019, 41% of adult visitors borrowed an audiobook.'), null); assert.equal(await first('Among teenagers, 41% of visitors borrowed an audiobook.'), null);
  assert.equal(await first('In Harrow, 41% of adult visitors borrowed an audiobook.'), null); assert.equal(await first('41 minutes of audiobook were borrowed by adult visitors.'), null);
});
test('two passages that fit as well are both offered, and a no is kept', async () => {
  const w = await world(), text = 'Of adult visitors, 41% borrowed an audiobook.\n\nAn audiobook was borrowed by 41% of adult visitors.'; await w.vault.createCase(newTextCase('t', 'text', 'check', 'T', 'x', 'We read that 41% of adult visitors borrowed an audiobook.'));
  let c = await w.get('t'); await w.vault.saveRevision('t', 1, changeSource(c, { id: 's', title: 'Two', text, addedOn: DAY })!); c = await w.get('t');
  const row = draft(c).rows[0]!; assert.ok(row.offer?.own && row.more?.[0]?.own); assert.notEqual(row.offer.claimId, row.more[0].claimId);
  await w.vault.decideLink('t', c.revision, row.useId, { choice: 'reject', claimId: row.offer.claimId, evidenceVersionId: row.offer.evidenceVersionId }, relinkFor(c, row.useId)); c = await w.get('t');
  assert.equal(draft(c).rows[0]!.offer!.claimId, row.more[0].claimId); assert.equal(draft(c).rows[0]!.more, undefined);
});
test('a newer version goes through the same review as an update: accept, decline, and nothing twice', async () => {
  const w = await withLibrary(); await yes(w, '41%'); let c = await w.add({ id: 's1', title: 'Oakridge Library Survey 2026', text: w.text.replace('41%', '53%'), addedOn: '2026-12-31' });
  const e = draft(c).effects; assert.deepEqual(e.filter((x) => x.action === 'change').map((x) => [x.from, x.to]), [['41%', '53%'], ['below', 'above']]); assert.match(e[0]!.reason, /newer version of your source/); assert.equal(draft(c).updates!.at(-1)!.type, 'own-source');
  const a = acceptChange(c, e[0]!); assert.ok(a.ok); await w.vault.saveText('l', c.revision, a.change); c = await w.get('l'); assert.ok(textOf(c.documents).startsWith('The Oakridge survey says 53% of adult'));
  assert.equal(draft(c).rows[0]!.status, 'confirmed'); assert.equal(draft(c).effects[0]!.action, 'keep');
  const d = declineChange(c, draft(c).effects.find((x) => x.to === 'above')!)!; assert.ok((await w.vault.declineEdit('l', c.revision, d.edit, d.change)).ok); c = await w.get('l'); assert.equal(draft(c).effects.filter((x) => x.action === 'change').length, 0);
  const hand = editText(c, `${textOf(c.documents)}\n\nMore.`); assert.ok(hand.ok); await w.vault.saveText('l', c.revision, hand.change); assert.equal(draft(await w.get('l')).rows[0]!.status, 'confirmed');
});
test('a sentence that the newer version drops, or a removed source, marks what rested on it', async () => {
  const w = await withLibrary(); await yes(w, '41%'); let c = await w.add({ id: 's1', title: 'O', text: w.text.replace(/In March 2026, 41%[^.]*\. /, ''), addedOn: DAY });
  assert.deepEqual(draft(c).effects.filter((x) => x.action === 'unsupported').map((x) => /no longer says this/.test(x.reason)), [true, true]);
  const v = await withLibrary(); await yes(v, '34 minutes'); c = await v.add({ id: 's1', remove: true }); assert.match(draft(c).effects.find((x) => x.action === 'unsupported')!.reason, /You removed this source/); assert.deepEqual(offers(c), []);
  assert.equal(changeSource(c, { id: 's1', remove: true }), null); assert.equal(textOf(c.documents), LIBRARY);
});
test('an added source changes nothing about the reviewed ones', async () => {
  const w = await world(), text = 'The ONS says supervisors rated 62% of staff management time as very important. Harrow Council found 62% of its librarians enjoyed their work.'; await w.vault.createCase(newTextCase('n', 'text', 'check', 'N', 'x', text));
  const c = await w.get('n'), before = draft(c).rows, made = changeSource(c, { id: 's', title: 'Mine', text: 'A list of prices. 62% of supervisors like tea.', addedOn: DAY })!, rows = (made.evaluation.result as DraftView).rows;
  assert.deepEqual(rows.map((x) => [x.status, x.linked, x.offer?.own ?? null]), before.map((x) => [x.status, x.linked, null]));
});

/** A small Excel file: a hidden row, a percentage, a formula and a money format. */
function sheet(): Buffer {
  const O = 'http://schemas.openxmlformats.org', H = '<?xml version="1.0" encoding="UTF-8"?>', M = `xmlns="${O}/spreadsheetml/2006/main"`, R = `${O}/officeDocument/2006/relationships`;
  const f: Record<string, string> = {
    '[Content_Types].xml': `<Types xmlns="${O}/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>`,
    '_rels/.rels': `<Relationships xmlns="${O}/package/2006/relationships"><Relationship Id="r1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<workbook ${M} xmlns:r="${R}"><sheets><sheet name="Costs" sheetId="1" r:id="r1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships xmlns="${O}/package/2006/relationships"><Relationship Id="r1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Type="${R}/styles" Target="styles.xml"/><Relationship Id="r3" Type="${R}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`,
    'xl/styles.xml': `<styleSheet ${M}><cellXfs><xf numFmtId="0"/><xf numFmtId="9"/><xf numFmtId="4"/></cellXfs></styleSheet>`,
    'xl/sharedStrings.xml': `<sst ${M}><si><t>Group</t></si><si><r><t>Sha</t></r><r><t>re</t></r></si><si><t>Supervisors</t></si></sst>`,
    'xl/worksheets/sheet1.xml': `<worksheet ${M}><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2" s="1"><v>0.62</v></c></row><row r="3" hidden="1"><c r="A3" t="inlineStr"><is><t>Secret</t></is></c></row><row r="4"><c r="A4" t="inlineStr"><is><t>Total</t></is></c><c r="B4" s="2"><f>SUM(B1:B2)</f><v>1234.5</v></c></row></sheetData></worksheet>`,
  };
  return zip(new Map(Object.entries(f).map(([n, x]) => [n, Buffer.from(H + x)])));
}
void ({} as OfficePackage);
test('a vault written by the Phase 4 code opens as it was, and takes in a source', async () => {
  const { vault, db } = await upgraded('phase-04.json', 2), get = async (id: string) => (await vault.openCase(id))!;
  assert.equal((await db.all<{ user_version: number }>('PRAGMA user_version'))[0]!.user_version, 3);
  const own = await get('own'), small = await get('small'); assert.deepEqual([own.kind, own.pinned, own.revision, own.edits.length, own.files, own.supplied, own.pair], ['text', true, 3, 1, [], [], null]);
  assert.deepEqual([draft(own).effects[0]!.action, small.links[0]!.status, (await vault.history('own')).length, (await get('du')).kind], ['keep', 'confirmed', 3, 'du']);
  const back = undoChange(own, own.edits[0]!.seq); assert.ok(back.ok); assert.ok((await vault.saveText('own', 3, back.change)).ok); assert.match(textOf((await get('own')).documents), /Supervisors rated 62%/);
  const s = await source(), made = changeSource(await get('small'), { id: 's', title: 'L', text: s.text, addedOn: DAY, fileId: s.from.file.id }, [s.from.file])!; assert.ok((await vault.saveRevision('small', small.revision, made)).ok); assert.equal((await get('small')).links[0]!.status, 'confirmed');
});

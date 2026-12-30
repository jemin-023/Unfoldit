import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIG, BOLD, RED, deleted, field, footnotes, inserted, link, note, officeFile, par, r, t, table, textBox, toPackage, unzip, wordFile, type WordParts } from '../../fixtures/src/office.ts';
import { changeDocx, readDocx, readDraft, type OfficePackage, type WordText } from '../src/index.ts';

const WHEN = '2026-12-30T10:00:00Z', MAIN = 'word/document.xml';
const open = (file: OfficePackage): WordText => { const d = readDocx(file); if (d.kind !== 'read') throw new Error(d.reason); return d; };
const make = (p: WordParts | string) => { const file = toPackage(wordFile(typeof p === 'string' ? { body: p } : p)); return { file, d: open(file) }; };
function change(p: WordParts | string, old: string, now: string, nth = 0) {
  const { file, d } = make(p); let at = -1; for (let i = 0; i <= nth; i++) at = d.text.indexOf(old, at + 1);
  assert.ok(at >= 0, old);
  return { file, d, w: changeDocx(file, d, [{ start: at, end: at + old.length, text: now }], WHEN) };
}
/** What Word would keep: with all changes of UnfoldIt taken in, or all of them turned down. */
const accepted = (xml: string) => xml.replace(/<w:del [^>]*w:author="UnfoldIt"[^>]*>.*?<\/w:del>/g, '').replace(/<w:ins [^>]*w:author="UnfoldIt"[^>]*>(.*?)<\/w:ins>/g, '$1');
const rejected = (xml: string) => xml.replace(/<w:ins [^>]*w:author="UnfoldIt"[^>]*>.*?<\/w:ins>/g, '').replace(/<w:del [^>]*w:author="UnfoldIt"[^>]*>(.*?)<\/w:del>/g, (_, x: string) => x.replaceAll('w:delText', 'w:t'));
const textOf = (file: OfficePackage, xml: string, part = MAIN) => open({ ...file, xml: { ...file.xml, [part]: xml } }).text;
/** Every character with its look, however it is cut into pieces. */
const looks = (xml: string) => [...xml.matchAll(/<w:r[ >].*?<\/w:r>/g)].flatMap(([run]) => { const look = /<w:rPr>.*?<\/w:rPr>/.exec(run)?.[0] ?? ''; return [...run.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].flatMap((m) => [...m[1]!].map((c) => `${c} ${look}`)); });

test('paragraphs, tables, footnotes and headers are read, in that order, and deleted words are not', () => {
  const { d } = make({ header: par(r('Draft 3')), footnotes: footnotes(r('ONS, 2024.')), body: par(r('Supervisors gave 62%'), note(1), r('.')) + table([r('Group'), r('Share')], [r('Men'), r('41%')]) + par(r('Nine'), deleted(' old'), inserted(' new'), r(' words.')) });
  assert.equal(d.text, 'Supervisors gave 62%[1].\n\nGroup | Share\n\nMen | 41%\n\nNine new words.\n\n[1] ONS, 2024.\n\nDraft 3');
  assert.deepEqual(d.paragraphs.map((p) => [p.where, p.row, p.cell]), [['body', undefined, undefined], ['table', 1, 1], ['table', 2, 1], ['body', undefined, undefined], ['footnote', undefined, undefined], ['header', undefined, undefined]]);
  const draft = readDraft(d.text, 'r'); assert.ok(draft.kind === 'read'); assert.deepEqual(draft.references.map((x) => [x.marker, x.text]), [['1', 'ONS, 2024.']]);
});
test('a text with its own [1] keeps only its own', () => {
  assert.equal(make({ footnotes: footnotes(r('A note.')), body: par(r('It is 62% [1].'), note(1)) + par(r('[1] ONS.')) }).d.text, 'It is 62% [1].\n\n[1] ONS.\n\nA note.');
});
test('a text box is read once, hidden words and field codes are left out, and what was not read is named', () => {
  const { d } = make(par(r('Before '), textBox('In the box'), r('after.'), field('PAGE', '7')) + par(`<w:r><w:rPr><w:vanish/></w:rPr>${t('secret 99%')}</w:r>`, r('Shown'), '<m:oMath><m:r><m:t>5</m:t></m:r></m:oMath>'));
  assert.equal(d.text, 'Before after.7\n\nIn the box\n\nShown□');
  assert.deepEqual(d.unread, ['equations', 'hidden']);
});
test('white space at the ends of a piece counts only when the file says so', () => { assert.equal(make(par('<w:r><w:t>  one </w:t></w:r>', '<w:r><w:tab/><w:t>two</w:t></w:r>', r(' three'))).d.text, 'one\ttwo three'); });
test('a deleted end of paragraph joins the lines', () => { assert.equal(make(`<w:p><w:pPr><w:rPr><w:del w:id="9" w:author="A"/></w:rPr></w:pPr>${r('One ')}</w:p>${par(r('line.'))}${par(r('Two.'))}`).d.text, 'One line.\n\nTwo.'); });

test('a figure split over several pieces with different looks is changed, and every other look stays', () => {
  const body = par(r('Rated ', BOLD), r('6', RED), '<w:bookmarkStart w:id="4" w:name="x"/>', r('2', BIG), '<w:proofErr w:type="spellEnd"/>', r('% of time', BOLD), '<w:bookmarkEnd w:id="4"/>');
  const { file, d, w } = change(body, '62%', '65%'), xml = w.xml[MAIN]!, old = file.xml[MAIN]!;
  assert.deepEqual(Object.keys(w.xml), [MAIN]); assert.equal(w.refused.length, 0);
  assert.equal(textOf(file, xml), d.text.replace('62%', '65%')); assert.equal(textOf(file, accepted(xml)), d.text.replace('62%', '65%')); assert.equal(textOf(file, rejected(xml)), d.text);
  assert.deepEqual(looks(rejected(xml)), looks(old));
  // The new words look like the first of the old ones.
  assert.ok(accepted(xml).includes(`<w:r><w:rPr>${RED}</w:rPr><w:t xml:space="preserve">65%</w:t></w:r>`));
  // Outside the changed runs nothing moved: the bookmark, the spelling mark and all the rest.
  assert.equal(xml.slice(0, xml.indexOf('<w:del')), old.slice(0, xml.indexOf('<w:del'))); assert.equal(xml.split('</w:p>').slice(1).join('</w:p>'), old.split('</w:p>').slice(1).join('</w:p>'));
  for (const mark of ['<w:bookmarkStart w:id="4" w:name="x"/>', '<w:proofErr w:type="spellEnd"/>', '<w:bookmarkEnd w:id="4"/>']) assert.ok(xml.includes(mark));
});
test('one of two equal figures is changed, in a table cell and in a footnote', () => {
  const body = table([r('62%'), r('62%')]), cell = change(body, '62%', '65%', 1);
  assert.equal(textOf(cell.file, cell.w.xml[MAIN]!), '62% | 65%');
  const foot = change({ footnotes: footnotes(r(' It was 62%.')), body: par(r('See'), note(1)) }, '62%', '65%');
  assert.deepEqual(Object.keys(foot.w.xml), ['word/footnotes.xml']); assert.equal(textOf(foot.file, foot.w.xml['word/footnotes.xml']!, 'word/footnotes.xml'), 'See[1]\n\n[1]  It was 65%.');
});
test('what else a run holds stays in its place', () => {
  const { file, w } = change(par(`<w:r w:rsidR="00AB"><w:rPr><w:i/></w:rPr><w:tab/><w:t>was 62% then</w:t><w:br/><w:t>next</w:t></w:r>`), '62%', '65%');
  assert.equal(textOf(file, w.xml[MAIN]!), '\twas 65% then\nnext');
  assert.equal((w.xml[MAIN]!.match(/<w:tab\/>/g) ?? []).length, 1); assert.equal((w.xml[MAIN]!.match(/w:rsidR="00AB"/g) ?? []).length, 4);
});
test('written characters are kept, and new ones are written safely', () => {
  const { file, w } = change(par(r('A &amp; B &#8212; 5 &lt; 62%')), '62%', '<65% & "more">');
  assert.equal(textOf(file, w.xml[MAIN]!), 'A & B — 5 < <65% & "more">'); assert.ok(w.xml[MAIN]!.includes('A &amp; B &#8212; 5 &lt; '));
  const amp = change(par(r('A &amp; B')), '&', 'and'); assert.equal(textOf(amp.file, amp.w.xml[MAIN]!), 'A and B');
});
test('several changes in one run, new words and removed words', () => {
  const { file, d } = make(par(r('One two three four.'))), w = changeDocx(file, d, [{ start: 4, end: 7, text: '2' }, { start: 14, end: 18, text: '4' }, { start: 0, end: 0, text: 'Now: ' }, { start: 13, end: 13, text: ' and' }, { start: 7, end: 8, text: '' }], WHEN);
  assert.equal(w.refused.length, 0); assert.equal(textOf(file, w.xml[MAIN]!), 'Now: One 2three and 4.'); assert.equal(textOf(file, rejected(w.xml[MAIN]!)), d.text);
  const ids = [...w.xml[MAIN]!.matchAll(/w:id="(\d+)" w:author="UnfoldIt"/g)].map((m) => m[1]); assert.equal(new Set(ids).size, ids.length);
});
test('existing tracked changes and references stay, and their numbers are never used again', () => {
  const body = par(r('It is 62% now, '), deleted('nine', 9000), inserted('eleven', 9001), r(' said.'), note(1)), { file, w } = change({ body, footnotes: footnotes(r('N')) }, '62%', '65%'), xml = w.xml[MAIN]!;
  for (const x of [deleted('nine', 9000), inserted('eleven', 9001), note(1)]) assert.ok(xml.includes(x));
  assert.ok(!/w:id="900[01]" w:author="UnfoldIt"/.test(xml)); assert.equal(file.xml['word/footnotes.xml'], open(file) && file.xml['word/footnotes.xml']);
});
test('a change that crosses something is refused, and the file is not touched', () => {
  const cases: [string, string, string][] = [
    ['tracked', par(r('It is 6'), deleted('1'), r('2% now')), '62%'], ['tracked', par(r('It is '), inserted('62%')), '62%'], ['tracked', par(`<w:r><w:rPr><w:b/><w:rPrChange w:id="3" w:author="A"><w:rPr/></w:rPrChange></w:rPr>${t('62%')}</w:r>`), '62%'],
    ['field', par(field('REF x', '62%')), '62%'], ['field', par('<w:fldSimple w:instr="REF x">', r('62%'), '</w:fldSimple>'), '62%'], ['link', par(link('62%')), '62%'], ['text-box', par(textBox('62%')), '62%'],
    ['field', `<w:sdt><w:sdtPr><w:dataBinding w:xpath="/a"/></w:sdtPr><w:sdtContent>${par(r('62%'))}</w:sdtContent></w:sdt>`, '62%'],
    ['field', par(`<w:sdt><w:sdtPr><w:showingPlcHdr/></w:sdtPr><w:sdtContent>${r('62%')}</w:sdtContent></w:sdt>`), '62%'],
    ['twice', par(`<mc:AlternateContent><mc:Choice Requires="wps">${r('62%')}</mc:Choice><mc:Fallback>${r('62%')}</mc:Fallback></mc:AlternateContent>`), '62%'],
    ['layout', par(r('62%')) + par(r('next')), '62%\n\nnext'], ['layout', par(r('a'), '<w:r><w:tab/></w:r>', r('b')), 'a\tb'],
  ];
  for (const [reason, body, words] of cases) { const { w } = change(body, words, '65%'); assert.deepEqual([w.refused.map((x) => x.reason), w.xml, w.done], [[reason], {}, []], `${reason}: ${body}`); }
  const line = change(par(r('62%')), '62%', '65%\nmore'); assert.equal(line.w.refused[0]?.reason, 'layout');
});
test('one refused change takes nothing from the others', () => {
  const { file, d } = make(par(r('62% and '), link('51%'))), w = changeDocx(file, d, [{ start: 0, end: 3, text: '65%' }, { start: 8, end: 11, text: '50%' }], WHEN);
  assert.deepEqual([w.done.length, w.refused.map((x) => x.reason)], [1, ['link']]); assert.equal(textOf(file, w.xml[MAIN]!), '65% and 51%');
});
test('a signed or protected file is read, and never changed', () => {
  assert.equal(change({ body: par(r('62%')), settings: '<w:documentProtection w:edit="readOnly" w:enforcement="1"/>' }, '62%', '65%').w.refused[0]?.reason, 'protected');
  assert.equal(change({ body: par(r('62%')), extra: { '_xmlsignatures/sig1.xml': '<a/>' } }, '62%', '65%').w.refused[0]?.reason, 'signed');
  assert.equal(change({ body: par(r('62%')), settings: '<w:documentProtection w:edit="trackedChanges" w:enforcement="1"/>' }, '62%', '65%').w.done.length, 1);
});
test('wrong, damaged, oversized and macro files are refused', () => {
  const why = (file: OfficePackage) => { const d = readDocx(file); return d.kind === 'refused' ? d.reason : 'read'; }, good = toPackage(wordFile({ body: par(r('62%')) })), main = (xml: string) => ({ ...good, xml: { ...good.xml, [MAIN]: xml } });
  assert.equal(why(good), 'read');
  assert.equal(why({ names: ['a.txt'], xml: {} }), 'wrong-kind'); assert.equal(why({ names: [], xml: {} }), 'damaged');
  assert.equal(why(toPackage(wordFile({ body: par(r('x')), main: 'application/vnd.ms-word.document.macroEnabled.main+xml' }))), 'macros');
  assert.equal(why({ ...good, names: [...good.names, 'word/vbaProject.bin'] }), 'macros');
  assert.equal(why(toPackage(wordFile({ body: par(r('x')), main: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml' }))), 'wrong-kind');
  const xml = good.xml[MAIN]!;
  for (const bad of [xml.slice(0, -20), xml.replace('</w:r>', ''), xml.replace('62%', '62&bad;'), xml.replace('62%', '62% < 5'), `<!DOCTYPE x [<!ENTITY a "b">]>${xml.slice(xml.indexOf('<w:document'))}`, '']) assert.equal(why(main(bad)), 'damaged', bad.slice(0, 40));
  assert.equal(why(main(xml.replace('62%', 'x'.repeat(24_000_001)))), 'too-large');
  assert.equal(why(toPackage(wordFile({ body: par(r(' ')) }))), 'empty');
});
test('a file that uses other short names is read and changed in the same way', () => {
  const { file } = make(par(r('It is 62%.'))), other = { ...file, xml: { ...file.xml, [MAIN]: file.xml[MAIN]!.replaceAll('w:', 'q:').replace('xmlns:w=', 'xmlns:q=') } }, d = open(other), w = changeDocx(other, d, [{ start: 6, end: 9, text: '65%' }], WHEN);
  assert.ok(w.xml[MAIN]!.includes('<q:delText xml:space="preserve">62%</q:delText>')); assert.equal(textOf(other, w.xml[MAIN]!), 'It is 65%.');
});
test('the made-up report: every figure stands where the text says it does', () => {
  const file = toPackage(unzip(officeFile('staff-report.docx'))), d = open(file);
  const at = d.text.indexOf('62%'), w = changeDocx(file, d, [{ start: at, end: at + 3, text: '65%' }, { start: d.text.indexOf('below'), end: d.text.indexOf('below') + 5, text: 'above' }], WHEN);
  assert.equal(w.refused.length, 0); assert.equal(textOf(file, w.xml[MAIN]!), d.text.replace('62%', '65%').replace('below', 'above')); assert.equal(textOf(file, rejected(w.xml[MAIN]!)), d.text);
  assert.deepEqual(d.unread, ['comments']);
});

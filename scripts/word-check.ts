/**
 * Proves in the real Microsoft Word that a changed copy opens, that our changes can be accepted and rejected there, and that nothing else moved.
 * Run: node scripts/word-check.ts [more .docx files]. Works only on copies in the temp folder on drive D. Needs Word on this PC.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { BIG, BOLD, RED, deleted, footnotes, inserted, link, note, officeFile, par, r, t, table, textBox, toPackage, unzip, withParts, wordFile, zip } from '../packages/fixtures/src/office.ts';
import { changeDocx, readDocx, type WordChange } from '../packages/core/src/index.ts';

const root = join(process.env['UNFOLDIT_TOOLS'] ?? 'D:/UnfoldIt-tools', 'temp', 'word-check').replaceAll('/', '\\');
interface Case { name: string; file: Buffer; change: [old: string, now: string, nth?: number][] }
const awkward = wordFile({
  footnotes: footnotes(r(' Then it was ') + r('62%', BOLD) + r(' so.')), header: par(r('Head 62%')),
  body: par(r('A &amp; B gave '), r('6', RED), '<w:bookmarkStart w:id="4" w:name="x"/>', r('2', BIG), r('%', '<w:u w:val="single"/>'), '<w:bookmarkEnd w:id="4"/>', r(' here'), note(1), r('.'))
    + table([r('Group', BOLD), r('Share', BOLD)], [r('Men'), r('41%', '<w:i/>')]) + par(r('Now '), deleted('nine'), inserted('eleven'), r(' people, see '), link('notes'), r(' at 30%.'))
    + par(`<w:r><w:rPr><w:i/></w:rPr><w:tab/>${t('was 12% then')}<w:br/>${t('next line')}</w:r>`) + par(textBox('62%')) + par(r('Last ₹1,200 &lt; ₹1,350.')) + par(r('Form: '), `<w:sdt><w:sdtPr><w:id w:val="4711"/><w:text/></w:sdtPr><w:sdtContent>${r('box 15% here')}</w:sdtContent></w:sdt>`),
});
const more = process.argv.slice(2), cases: Case[] = more.length ? more.map((path) => ({ name: basename(path, '.docx'), file: readFileSync(path), change: [] })) : [
  { name: 'report', file: officeFile('staff-report.docx'), change: [['62%', '65%'], ['below', 'above']] },
  { name: 'awkward', file: zip(awkward), change: [['62%', '65%'], ['41%', '43.5%'], ['30%', ''], ['12%', '13%'], ['₹1,200', '₹1,350 & "more"'], ['A & B', 'C'], ['15%', '16%'], ['Head 62%', 'Head 65%'], ['it was 62%', 'it was 65%']] },
  { name: 'contract', file: officeFile('contract.docx'), change: [['₹1,350', '₹1,200']] },
];
const list = cases.map((c) => {
  const out = join(root, c.name), files = unzip(c.file), pack = toPackage(files), d = readDocx(pack);
  if (d.kind !== 'read') throw new Error(`${c.name}: ${d.reason}`);
  // A file without a list of its own gets three figures changed, spread over the text.
  const free = [...d.text.matchAll(/\d+(?:\.\d+)?%|(?<=\s)\d{2,}(?=\s)|(?<=\s)[a-z]{6,}(?=\s)/g)].map((m) => ({ start: m.index, end: m.index + m[0].length, text: /\d/.test(m[0]) ? m[0].replace(/\d/, '7') : `${m[0]}x` })).filter((x) => changeDocx(pack, d, [x], '').done.length);
  const changes: WordChange[] = c.change.length ? c.change.map(([old, now, nth = 0]) => { let at = -1; for (let i = 0; i <= nth; i++) at = d.text.indexOf(old, at + 1); if (at < 0) throw new Error(`${c.name}: ${old}`); return { start: at, end: at + old.length, text: now }; }) : [0.1, 0.5, 0.9].flatMap((k) => free[Math.floor(free.length * k)] ?? []);
  const w = changeDocx(pack, d, changes, '2026-12-30T10:00:00Z');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'given.docx'), c.file); writeFileSync(join(out, 'copy.docx'), zip(withParts(files, w.xml)));
  for (const x of w.refused) console.log(`${c.name}: not written, ${x.reason}: ${JSON.stringify(d.text.slice(x.change.start, x.change.end))}`);
  return { name: c.name, original: join(out, 'given.docx'), copy: join(out, 'copy.docx'), out, done: w.done.map((x) => ({ old: d.text.slice(x.start, x.end), now: x.text })), refused: w.refused.length };
});
const file = join(root, 'list.json');
writeFileSync(file, JSON.stringify(list));
execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(import.meta.dirname, 'word-check.ps1'), '-List', file], { stdio: 'inherit', timeout: 300_000 });

interface Saved { chars: { c: string; look: string }[]; marks: string[] }
/** A saved part as single characters with their looks, and every other mark in order. How Word cuts a line into pieces does not count, nor do numbers that Word makes up anew on every save. */
function saved(xml: string): Saved {
  const clean = xml.replace(/ (?:w:rsid\w*|w14:paraId|w14:textId|w14:anchorId|o:gfxdata|wp14:anchorId|wp14:editId|w16du:dateUtc)="[^"]*"/g, '').replace(/<w:(?:proofErr|lastRenderedPageBreak)\b[^>]*>/g, '').replace(/<w:rsids>.*?<\/w:rsids>/g, ''), out: Saved = { chars: [], marks: [] };
  let look = '';
  for (const m of clean.matchAll(/<w:rPr>.*?<\/w:rPr>|<w:r>|<\/w:r>|<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<[^>]+>/g)) {
    if (m[0] === '<w:r>' || m[0] === '</w:r>') look = ''; else if (m[0].startsWith('<w:rPr>')) look = m[0];
    else if (m[1] !== undefined) out.chars.push(...(m[1].match(/&[^;]+;|./gsu) ?? []).map((c) => ({ c: ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' })[c] ?? c, look })));
    else out.marks.push(`${m[0]} ${look}`);
  }
  return out;
}
const key = (x: { c: string; look: string } | undefined) => (x ? `${x.c}${x.look}` : ''), at = (s: Saved, i: number) => s.chars.slice(Math.max(0, i - 30), i).map((x) => x.c).join('');
/** Puts the expected new words into the original, looking like the first of the old ones, until it is the same as what Word saved. */
function unexpected(a: Saved, b: Saved, left: { old: string; now: string }[]): string | null {
  const now = [...a.chars];
  for (;;) {
    let i = 0; while (i < Math.max(now.length, b.chars.length) && key(now[i]) === key(b.chars[i])) i++;
    if (i >= now.length && i >= b.chars.length) break;
    let hit: { from: number; c: { old: string; now: string } } | null = null;
    for (const c of left) { const old = [...c.old]; for (let from = Math.max(0, i - old.length); from <= i && !hit; from++) if (old.every((x, k) => now[from + k]?.c === x)) hit = { from, c }; if (hit) break; }
    if (!hit) return `after "${at(a, i)}": ${key(now[i])} became ${key(b.chars[i])}`;
    now.splice(hit.from, [...hit.c.old].length, ...[...hit.c.now].map((c) => ({ c, look: now[hit!.from]!.look })));
    left.splice(left.indexOf(hit.c), 1);
  }
  const lost = a.marks.map((m) => m.split(' <w:rPr>')[0]), kept = b.marks.map((m) => m.split(' <w:rPr>')[0]), k = lost.findIndex((m, i) => m !== kept[i]);
  return k >= 0 || lost.length !== kept.length ? `mark ${lost[k]} became ${kept[k]}` : null;
}
let bad = 0;
const results = JSON.parse(readFileSync(`${file}.result.json`, 'utf8').replace(/^\uFEFF/, '')) as { name: string; version: string; error: string | null; ours: { type: number; text: string }[]; others: number }[];
for (const [n, row] of results.entries()) {
  const c = list[n]!, problems: string[] = [];
  if (row.error) problems.push(row.error);
  else {
    const get = (what: string) => toPackage(unzip(readFileSync(join(c.out, `${what}.docx`)))).xml, original = get('original'), accepted = get('accepted'), rejected = get('rejected');
    const parts = Object.keys(original).filter((x) => /^word\/(?:document|footnotes|endnotes|header\d*|footer\d*|styles|numbering|comments)\.xml$/.test(x)), rest: typeof c.done = [...c.done];
    for (const p of parts) {
      const a = saved(original[p]!), back = saved(rejected[p] ?? ''), wrong = a.chars.findIndex((x, i) => key(x) !== key(back.chars[i])), mark = a.marks.findIndex((x, i) => x !== back.marks[i]);
      if (wrong >= 0 || mark >= 0 || a.chars.length !== back.chars.length || a.marks.length !== back.marks.length) problems.push(`rejected, ${p}: ${wrong >= 0 ? `after "${at(a, wrong)}": ${key(a.chars[wrong])} became ${key(back.chars[wrong])}` : `${a.marks[mark]} became ${back.marks[mark]}`}`);
      const d = unexpected(a, saved(accepted[p] ?? ''), rest);
      if (d) problems.push(`accepted, ${p}: ${d}`);
    }
    if (rest.length) problems.push(`never seen: ${rest.map((x) => x.old).join(', ')}`);
    if (c.done.length && !row.ours.length) problems.push('Word shows no tracked change of UnfoldIt');
  }
  console.log(`${problems.length ? 'FAILED' : c.done.length ? 'passed' : 'opened, nothing to change'}  ${c.name}: ${c.done.length} changes, ${row.ours.length} revisions by UnfoldIt, ${row.others} by others, Word ${row.version}`);
  for (const p of problems) console.log(`        ${p.length > 400 ? `${p.slice(0, 200)} ... ${p.slice(-200)}` : p}`);
  bad += problems.length;
}
process.exitCode = bad ? 1 : 0;

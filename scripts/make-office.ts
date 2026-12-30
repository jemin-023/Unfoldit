/** Writes the made-up Office files in packages/fixtures/office. They hold nothing of the user's. Run: node scripts/make-office.ts */
import { readFileSync, writeFileSync } from 'node:fs';
import { readDocx } from '../packages/core/src/index.ts';
import { BOLD, RED, BIG, deleted, field, footnotes, inserted, link, note, par, r, table, textBox, toPackage, unzip, wordFile, zip, type Files } from '../packages/fixtures/src/office.ts';

const ONS = 'Office for National Statistics, Time use in the public sector, Great Britain: further analysis, February 2024.';
const save = (name: string, f: Files) => { writeFileSync(new URL(`../packages/fixtures/office/${name}`, import.meta.url), zip(f)); console.log(name); };

/** The report of the phone check: a split figure, a table, a footnote and an unrelated 62%. */
save('staff-report.docx', wordFile({
  header: par(r('Staff report, draft 3')),
  footnotes: footnotes(r(` ${ONS}`), r(` ${ONS}`)),
  comments: `<w:comment w:id="40" w:author="Asha" w:date="2026-11-02T09:00:00Z" w:initials="A">${par(r('Is this the latest figure?'))}</w:comment>`,
  body: [
    `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>${r('How important is managing staff?')}</w:p>`,
    // The figure stands in three pieces with two looks, a bookmark and the end of a comment between them.
    par(r('The Office for National Statistics asked public sector workers how they spent their time. '), '<w:commentRangeStart w:id="40"/>', r('Supervisors', BOLD), r(' rated '), r('6', RED), '<w:bookmarkStart w:id="41" w:name="figure"/>', r('2', RED), '<w:proofErr w:type="spellStart"/>', r('%', BIG), '<w:bookmarkEnd w:id="41"/><w:commentRangeEnd w:id="40"/><w:r><w:commentReference w:id="40"/></w:r>', r(' of staff management time as very important'), note(1), r('. That is '), r('below', '<w:i/>'), r(' our 64% cutoff. It is still a majority. Overall, 62% of staff management time was rated very important'), note(2), r('.')),
    table([r('Group', BOLD), r('Staff management time rated very important', BOLD)], [r('Supervisors, February 2024, ONS'), r('62%')], [r('Non-supervisors, February 2024, ONS'), r('51%')]),
    par(r('A separate staff survey by Harrow Council found that 62% of its librarians enjoyed their work.')),
    par(r('The report was read by '), deleted('nine'), inserted('eleven'), r(' people. See '), link('the notes'), r(' and page '), field('PAGE', '1'), r(' &amp; its annex.')),
    par(textBox('Draft for discussion')),
  ].join(''),
}));
/** The user's own source: figures that none of the built-in sources has. */
save('library-survey.docx', wordFile({ body: [
  `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>${r('Oakridge Library Survey 2026')}</w:p>`,
  par(r('In March 2026, 41% of adult visitors borrowed an audiobook. Among teenagers the share was 58%.')),
  par(r('Visitors spent 34 minutes in the reading room on average.')),
  par(r('In 2023, 29% of adult visitors borrowed an audiobook.')),
].join('') }));
save('promise.docx', wordFile({ body: [par(r('Offer of 3 March 2026')), par(r('The monthly fee is ₹1,200.')), par(r('You can cancel at any time without a fee.')), par(r('Delivery is included.')), par(r('The first month is free of charge.'))].join('') }));
save('contract.docx', wordFile({ body: [par(r('Agreement')), par(r('1. The monthly fee is ₹1,350.')), par(r('2. The customer may cancel at any time without a fee, except in the first three months.')), par(r('3. Delivery is included.')), par(r('4. The agreement starts on 1 April 2026.'))].join('') }));

/** The same files for the self-test app, with the text that the PC reads from them. */
const names = ['staff-report.docx', 'library-survey.docx', 'promise.docx', 'contract.docx'], from = (n: string) => readFileSync(new URL(`../packages/fixtures/office/${n}`, import.meta.url));
const textIn = (n: string) => { const d = readDocx(toPackage(unzip(from(n)))); if (d.kind !== 'read') throw new Error(d.reason); return d.text; };
writeFileSync(new URL('../apps/mobile/src/selftest/office-samples.json', import.meta.url), `${JSON.stringify({ files: Object.fromEntries(names.map((n) => [n, from(n).toString('base64')])), texts: Object.fromEntries(names.map((n) => [n, textIn(n)])) }, null, 1)}\n`);

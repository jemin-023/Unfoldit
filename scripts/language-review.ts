/**
 * The sheet a speaker reads before a language is offered: every sentence beside the English one, and the number of exactly these words.
 * node scripts/language-review.ts gu [--print]      writes build-output/review-gu.md, or prints it
 * After the whole sheet is read and corrected, the person's name, the day and the number go into packages/fixtures/records/language-reviews.json. No program may do that.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gu } from '../apps/mobile/src/i18n/gu.ts';
import { tables, type Key } from '../apps/mobile/src/i18n/index.ts';
import { wordsDigest } from '../apps/mobile/src/i18n/languages.ts';

if (process.argv[2] !== 'gu') { console.error('usage: language-review.ts gu [--print]'); process.exit(2); }
const keys = Object.keys(tables.en) as Key[], done = keys.filter((k) => k in gu), left = keys.filter((k) => !(k in gu)), cell = (s: string) => s.replaceAll('|', '\\|');
const sheet = `# Gujarati words to check

No speaker has checked these words. They were written with a computer.

Number of these words: \`${wordsDigest(gu)}\`. It changes with every change of a word.
${done.length} sentences are here. ${left.length} sentences are not translated yet, and the language stays off until they are.

For each line check: the meaning, every "not", "only" and "if", the values in {braces}, the numbers, and whether a person would really say it like this.

| Name | English | Gujarati | Right? | Better |
|---|---|---|---|---|
${done.map((k) => `| ${k} | ${cell(tables.en[k])} | ${cell(gu[k as keyof typeof gu])} | | |`).join('\n')}

## Not translated yet

| Name | English | Gujarati |
|---|---|---|
${left.map((k) => `| ${k} | ${cell(tables.en[k])} | |`).join('\n')}
`;
if (process.argv.includes('--print')) process.stdout.write(sheet);
else { const folder = join(import.meta.dirname, '../build-output'); mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, 'review-gu.md'), sheet); console.log(`build-output/review-gu.md: ${done.length} to check, ${left.length} not translated yet`); }

// Lets an AI outside this project write an unseen set. It gets only the sources and the brief. A draft is never printed here.
//   node scripts/drafts-by-ai.ts export <file to hand over>
//   node scripts/drafts-by-ai.ts import <round> <saved reply> "<which AI>"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { numbersInMark } from '../packages/core/src/score.ts';
import { readText, repo, setFolder } from './unseen.ts';

const records = ['ons-claims', 'source-pool'].map((f) => JSON.parse(readFileSync(join(repo, `packages/fixtures/records/${f}.json`), 'utf8')));
const pairs: string[][] = records[1].pairs, sources = records.flatMap((r) => r.sources);
const stop = (list: string[]): never => { console.error(list.join('\n')); process.exit(1); };

/**
 * The brief says that a comparison with the writer's own limit is highlighted whole. Where only its number is, the highlight is widened:
 * "above our [[₹500]] benchmark" becomes "[[above our ₹500 benchmark]]". It looks at these words only, before anyone marks the draft.
 */
const COMPARED = /((?:(?:well|just|far|comfortably) )?\b(?:above|below|over|under|within|beyond|past|exceed(?:s|ed|ing)?|beats?|misses|missed|short of|ahead of) (?:our|my)(?: own)?(?: [a-z'’-]+){0,2} )\[\[([^\[\]]*\d[^\[\]]*)\]\]((?: (?!and |but |or |for |in |on |to |as |at |a |the |by |with |set |of |when |if |while )[a-z-]+){0,2})/gi;
const wholeComparisons = (text: string) => text.replace(COMPARED, (_, before: string, number: string, after: string) => `[[${before}${number}${after}]]`);

/** Splits one reply into drafts. The highlights are written in the text as [[62%]]. */
export function parseReply(reply: string): { drafts: { pair: string[]; text: string; highlights: { text: string; occurrence: number }[] }[]; problems: string[] } {
  const problems: string[] = [], parts = [...reply.replaceAll('\r\n', '\n').matchAll(/^[ \t*#]*=== ?draft (\d+) ?[|,] ?pair (\d) ?===[ \t*]*$/gim)];
  const drafts = parts.map((m, i) => {
    const raw = wholeComparisons(reply.replaceAll('\r\n', '\n').slice(m.index + m[0].length, parts[i + 1]?.index).replace(/^[ \t]*=== ?end ?===[\s\S]*$/im, '').replace(/^\s*```\w*\s*$/gm, '').trim()), name = `draft ${m[1]}`;
    let text = '', last = 0;
    const highlights: { text: string; occurrence: number }[] = [], starts: number[] = [];
    for (const h of raw.matchAll(/\[\[([^\[\]]+)\]\]/g)) { text += raw.slice(last, h.index); starts.push(text.length); highlights.push({ text: h[1]!, occurrence: 0 }); text += h[1]; last = h.index + h[0].length; }
    text += raw.slice(last);
    highlights.forEach((h, k) => { for (let at = text.indexOf(h.text); at >= 0 && at <= starts[k]!; at = text.indexOf(h.text, at + 1)) h.occurrence += 1; if (numbersInMark(h.text).length > 1) problems.push(`${name}: highlight ${k + 1} holds two numbers`); });
    if (/\[\[|\]\]/.test(text)) problems.push(`${name}: a bracket is not closed`);
    if (!highlights.length) problems.push(`${name}: no highlights`);
    const pair = pairs[Number(m[2]) - 1];
    if (!pair) problems.push(`${name}: unknown pair`);
    return { pair: pair ?? [], text: `${text}\n`, highlights };
  });
  if (drafts.length !== 8) problems.push(`found ${drafts.length} drafts, 8 are needed`);
  return { drafts, problems };
}

const [mode, a = '', b = '', who = ''] = process.argv.slice(2);
if (mode === 'export') {
  const text = pairs.map((p, i) => `################ PAIR ${i + 1} ################\n\n${p.map((id) => { const s = sources.find((x) => x.id === id); return `${s.title}\nPublisher: ${s.publisher}. Period: ${s.period.label}. Published: ${s.published}. Place: ${s.geography}. How it was done: ${s.method}.\n${s.excerpt.join('\n')}`; }).join('\n\n')}`).join('\n\n');
  writeFileSync(a, `Write eight short drafts based on the sources at the end of this file. Use only this file. Do not open any other file, project, website or tool.

Each draft is 120 to 220 words of plain English text, the kind of thing a student, journalist, analyst or council officer might write.
- Each draft uses one pair of sources. Use every pair for two drafts.
- Write as eight different people would. Vary the tone, the sentence shapes, the way sources are mentioned, and the kind of document.
- Everything must read naturally. Do not add notes about what a passage is testing.

Across all eight drafts together, include at least:
- 30 places that clearly rely on one exact figure in the sources. A few of these can be a comparison with the writer's own limit, or a statement such as "a majority".
- 16 numbers that do not come from the two sources of that draft: the writer's own numbers, other places, other groups, other studies.
- 12 places where a careful reader could not be sure which figure is meant. In at least 7 of them the reason is that the text does not say which group the number is about.
Spread them over the drafts. Some of the numbers that do not come from the sources should happen to equal a number in the sources.

Put double square brackets around every place of these three kinds, like [[62%]] or [[31 minutes]] or [[a majority]]. For a number, bracket just the number with its unit. When a source figure is compared with the writer's own limit, bracket the whole comparison, like [[below our 15% limit]]. One bracket holds at most one number. Do not bracket years, dates, ages, reference numbers or sample sizes. Do not say which kind a place is.

Reply with the drafts only, in exactly this form, as plain text without bold or bullets around the headings:

=== draft 1 | pair 1 ===
(the text)

=== draft 2 | pair 3 ===
(the text)

and so on to draft 8, then a last line:
=== end ===

${text}
`);
  console.log(`Written: ${a}`);
} else if (mode === 'import') {
  if (!who.trim()) stop(['say which AI wrote them']);
  const folder = setFolder(a);
  if (existsSync(folder)) stop(['this round already has drafts']);
  if (!existsSync(join(repo, `packages/fixtures/drafts/freeze-${a}.json`))) stop(['freeze this round first']);
  const { drafts, problems } = parseReply(readText(b));
  if (problems.length) stop(problems);
  mkdirSync(folder);
  drafts.forEach((d, i) => { writeFileSync(join(folder, `draft-${i + 1}.txt`), d.text); writeFileSync(join(folder, `draft-${i + 1}.highlights.json`), `${JSON.stringify({ pair: d.pair, highlights: d.highlights })}\n`); });
  writeFileSync(join(folder, 'WRITTEN_BY.md'), `Written by an AI outside this project (${who.trim()}), from the file made by scripts/drafts-by-ai.ts.\n`);
  console.log(`Saved ${drafts.length} drafts with ${drafts.map((d) => d.highlights.length).join(', ')} highlights.`);
}

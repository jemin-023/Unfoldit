// A large practice batch with answers from its own writer. Practice only: it is never an unseen round.
//   node scripts/practice-batch.ts export <file to hand over> [like-round]     (like-round: written to the same brief as a real round)
//   node scripts/practice-batch.ts import <name> <saved reply>
//   node scripts/practice-batch.ts score learn|hidden [--show]     (--show works for "learn" only)
// Every second draft goes to "hidden". Its text is never shown, only its totals, so practice results stay honest.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { linkDraft, readDraft, readSources, report, scoreDraft, type Label, type Mark, type SourceEntry } from '../packages/core/src/index.ts';
import { numbersInMark } from '../packages/core/src/score.ts';
import { readText, repo } from './unseen.ts';

const records = ['ons-claims', 'source-pool'].map((f) => JSON.parse(readFileSync(join(repo, `packages/fixtures/records/${f}.json`), 'utf8')) as { sources: SourceEntry[]; pairs: string[][] });
const pairs = records[1]!.pairs, sources = records.flatMap((r) => r.sources), base = join(repo, 'packages/fixtures/drafts/practice');
const sign: Record<string, (v: string) => string> = { percent: (v) => `${v}%`, minutes: (v) => `${v} minutes`, pounds: (v) => `£${v}`, rupees: (v) => `₹${v}` };
const figures = (pair: string[]) => pair.flatMap((id, i) => { const s = sources.find((x) => x.id === id)!; return s.claims.map((c, k) => ({ code: `${'AB'[i]}${k + 1}`, id: `${id}/${c.metric}/${c.group}`, words: `${sign[s.metrics[c.metric]!.unit]!(c.value)}: ${s.groups[c.group]!.label}. ${s.metrics[c.metric]!.label}` })); });
interface Item { name: string; pair: string[]; text: string; marks: Mark[] }

/** Marks are written in the text as [[62%|A5]]. */
export function parseBatch(reply: string): { items: Omit<Item, 'name'>[]; problems: string[] } {
  const clean = reply.replaceAll('\r\n', '\n').replace(/&#x20;/g, ' ').replace(/^\\(?==|$)/gm, '').replace(/\\$/gm, '').replace(/\\([\[\]|_*])/g, '$1'), heads = [...clean.matchAll(/^[ \t*#]*=== ?draft (\d+) ?[|,] ?pair (\d) ?===[ \t*]*$/gim)], problems: string[] = [];
  const items = heads.flatMap((h, i) => {
    const raw = clean.slice(h.index + h[0].length, heads[i + 1]?.index).replace(/^[ \t]*=== ?end ?===[\s\S]*$/im, '').replace(/^\s*```\w*\s*$/gm, '').trim(), pair = pairs[Number(h[2]) - 1];
    if (!pair) { problems.push(`draft ${h[1]}: unknown pair`); return []; }
    let text = '', last = 0, bad = '';
    const marks: Mark[] = [];
    for (const m of raw.matchAll(/\[\[([^\[\]|]+)\|([^\[\]]+)\]\]/g)) {
      text += raw.slice(last, m.index); const start = text.length, words = m[1]!, code = m[2]!.trim().toUpperCase(); text += words; last = m.index + m[0].length;
      const label = ({ N: 'no-link', G: 'group-missing', U: 'unclear' } as Record<string, Label>)[code];
      const sets = label ? [] : code.split('|').map((s) => s.split('+').map((x) => figures(pair).find((f) => f.code === x.trim())?.id ?? ''));
      if (sets.some((s) => s.includes(''))) bad = `unknown code ${code.slice(0, 12)}`; else if (numbersInMark(words).length > 1) bad = 'a mark holds two numbers';
      marks.push({ start, end: start + words.length, text: words, label: label ?? 'clear', supportSets: sets });
    }
    text += raw.slice(last);
    if (/\[\[|\]\]/.test(text)) bad ||= 'a bracket is not closed';
    if (bad || !marks.length) { problems.push(`draft ${h[1]}: ${bad || 'no marks'}, left out`); return []; }
    return [{ pair, text: `${text}\n`, marks }];
  });
  return { items, problems };
}

const [mode, a = '', b = ''] = process.argv.slice(2);
if (mode === 'export') {
  const list = pairs.map((p, i) => `################ PAIR ${i + 1} ################\n\n${p.map((id, k) => { const s = sources.find((x) => x.id === id)!; return `Source ${'AB'[k]}: ${s.title}\nPublisher: ${s.publisher}. Period: ${s.period.label}. Place: ${s.geography}. How it was done: ${s.method}.\n${s.excerpt.join('\n')}\nCodes:\n${figures(p).filter((f) => f.code[0] === 'AB'[k]).map((f) => `  ${f.code} = ${f.words}`).join('\n')}`; }).join('\n\n')}`).join('\n\n');
  writeFileSync(a, `Write sixteen short drafts based on the sources at the end of this file, and mark them. Use only this file. Do not open any other file, project, website or tool.

${b === 'like-round' ? 'Each draft is 120 to 220 words of plain English text, the kind of thing a student, journalist, analyst or council officer might write. Use every pair for four drafts. Write as sixteen different people would. Vary the tone, the sentence shapes, the way sources are mentioned, and the kind of document. Everything must read naturally. Do not add notes about what a passage is testing.' : 'Each draft is 80 to 180 words of plain English text. Use every pair for four drafts. Write as sixteen different people would: students, journalists, analysts, council officers, charity workers, bloggers. Vary the tone, the sentence shapes, the length of paragraphs, and the way sources are mentioned. Some name a source once and carry on for paragraphs. Some use headings or lists. Do not add notes about what a passage is testing, and do not write sentences about figures being unclear.'}

Mark every place that states or relies on a figure, with a code after an upright bar, like [[62%|A5]]:
- the code of the source figure (such as A5), when the draft names that source somewhere, says which group the number is about, and everything matches: measure, group, period and value;
- N, when it comes from somewhere else or is the writer's own number;
- G, when the text does not say which group the number is about, even if you could guess it;
- U, when it is unclear for another reason.
Mark comparisons with the writer's own limit as a whole, like [[below our 15% limit|B6]], and statements such as [[a majority|A5]], with the figure they rest on. One mark holds at most one number. Do not mark years, dates, ages or sample sizes.

In each draft, about half of the marks should be source figures, a quarter N, and a quarter G or U. Some N numbers should happen to equal a source figure.

Reply with the drafts only, as plain text, in exactly this form:

=== draft 1 | pair 1 ===
(the text with its marks)

=== draft 2 | pair 2 ===
(the text with its marks)

and so on to draft 16, then a last line:
=== end ===

${list}
`);
  console.log(`Written: ${a}`);
} else if (mode === 'import') {
  if (!/^[a-z0-9-]+$/.test(a)) throw new Error('give a short name, such as gemini-1');
  const { items, problems } = parseBatch(readText(b));
  for (const half of ['learn', 'hidden']) {
    mkdirSync(join(base, half), { recursive: true });
    const out = join(base, half, `${a}.json`);
    if (existsSync(out)) throw new Error('this name is already used');
    writeFileSync(out, `${JSON.stringify(items.map((x, i) => ({ name: `${a}-${i + 1}`, ...x })).filter((_, i) => (i % 2 === 0) === (half === 'learn')), null, 1)}\n`);
  }
  console.log(`Saved ${items.length} drafts with ${items.reduce((n, x) => n + x.marks.length, 0)} marks.${problems.length ? `\n${problems.join('\n')}` : ''}`);
} else if (mode === 'score') {
  const { claims, evidence } = readSources(sources), show = b === '--show' && a === 'learn';
  const only = process.argv.find((x) => x.startsWith('--only='))?.slice(7) ?? '';
  const items = readdirSync(join(base, a)).filter((f) => f.endsWith('.json') && f.includes(only)).flatMap((f) => JSON.parse(readFileSync(join(base, a, f), 'utf8')) as Item[]), why = new Map<string, number>();
  const scores = items.map((d) => {
    const draft = readDraft(d.text, d.name), links = draft.kind === 'read' ? linkDraft(draft, claims, evidence, []) : [], s = scoreDraft(draft, links, d.marks);
    for (const m of s.marked) {
      const l = m.mark.label, bad = l === 'clear' ? m.verdict !== 'correct' : l === 'no-link' ? m.verdict === 'wrong' : m.verdict !== 'not-sure';
      if (!bad) continue;
      const reason = links.find((x) => x.useId === m.useId)?.reasons.join(' ') ?? 'not found', short = reason.replace(/“[^”]*”/g, '“…”').replace(/\d[\d.,]*/g, 'n');
      why.set(`${l} -> ${m.verdict}: ${short}`, (why.get(`${l} -> ${m.verdict}: ${short}`) ?? 0) + 1);
      if (show) console.log(`${d.name} | ${d.text.slice(Math.max(0, m.mark.start - 60), m.mark.start).replaceAll('\n', ' ')}[${m.mark.text}]${d.text.slice(m.mark.end, m.mark.end + 40).replaceAll('\n', ' ')} | ${l} ${m.mark.supportSets.join(' or ')} -> ${m.verdict} ${m.said.join()} | ${reason}`);
    }
    if (show) for (const e of s.extra) console.log(`${d.name} | EXTRA ${e.text} ${e.reason}`);
    return s;
  });
  // For a wrong link, the marked figure and the linked figure are named, never the text around them.
  for (const s of scores) for (const m of s.marked) if (m.verdict === 'wrong') console.log(`WRONG LINK "${m.mark.text}": marked ${m.mark.label} ${m.mark.supportSets.join(' or ')}, linked ${m.said.join()}`);
  console.log([...why].sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, n]) => `${n} x ${k}`).join('\n'));
  console.log(report(scores).checks.map((c) => `${c.name}: ${c.value}`).join('\n'));
}

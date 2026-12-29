// Scores a marked round as practice, with today's linker. Rounds that were already run only.
import { join } from 'node:path';
import { linkDraft, readDraft, readSources, report, scoreDraft, type SourceEntry } from '../packages/core/src/index.ts';
import { readJson } from '../packages/fixtures/src/index.ts';
import { readSet, readText, setFolder, toMarks, type Marks } from './unseen.ts';
const files = ['ons-claims', 'source-pool'].map((f) => readJson(`records/${f}.json`) as { sources: SourceEntry[]; pairs: string[][] }), { claims, evidence } = readSources(files.flatMap((f) => f.sources));
for (const round of process.argv.slice(2)) {
  const folder = setFolder(round), marks = JSON.parse(readText(join(folder, 'marks.json'))) as Marks;
  const scores = readSet(folder, files[1]!.pairs).drafts.map((d) => {
    const draft = readDraft(d.text, d.name), links = draft.kind === 'read' ? linkDraft(draft, claims, evidence, []) : [], s = scoreDraft(draft, links, toMarks(marks, d.name));
    for (const m of s.marked) { const l = m.mark.label; if (l === 'clear' ? m.verdict !== 'correct' : l === 'no-link' ? m.verdict === 'wrong' : m.verdict !== 'not-sure') console.log(`${d.name} | ${m.mark.text} | ${l} ${m.mark.supportSets.join(' or ')} -> ${m.verdict} ${m.said.join()} | ${links.find((x) => x.useId === m.useId)?.reasons.join(' ') ?? ''}`); }
    for (const e of s.extra) console.log(`${d.name} | EXTRA ${e.text} | ${e.reason} ${links.find((l) => l.useId === e.useId)?.supportSets[0]?.[0]?.claimId}`);
    return s;
  });
  console.log(`Round ${round}, practice: ${report(scores).checks.slice(5).map((c) => `${c.name}: ${c.value}`).join('; ')}`);
}

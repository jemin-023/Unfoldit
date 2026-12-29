// Scores the linker on the development drafts. For practice only; says nothing about unseen drafts.
import { evidenceAsOf, linkDraft, parseDate, readDraft, readSources, report, scoreDraft, type SourceEntry } from '../packages/core/src/index.ts';
import { developmentDrafts, readJson } from '../packages/fixtures/src/index.ts';

const all = ['records/ons-claims.json', 'records/source-pool.json'].flatMap((f) => (readJson(f) as { sources: SourceEntry[] }).sources);
const { claims, evidence } = readSources(all);
const scores = developmentDrafts().map((d) => {
  const draft = readDraft(d.text, d.name);
  const links = draft.kind === 'read' ? linkDraft(draft, claims, d.asOf ? evidenceAsOf(evidence, parseDate(d.asOf)!) : evidence, []) : [];
  const s = scoreDraft(draft, links, d.marks);
  for (const m of s.marked) {
    const good = m.mark.label === 'clear' ? m.verdict === 'correct' : m.mark.label === 'no-link' ? m.verdict === 'no-link' : m.verdict === 'not-sure';
    if (!good || process.argv.includes('--all')) console.log(`${good ? '  ' : '✕ '}${d.name} "${m.mark.text}" @${m.mark.start} ${m.mark.label} -> ${m.verdict} ${m.said.join(' / ')} ${links.find((l) => l.useId === m.useId)?.reasons.join(' ') ?? ''}`);
  }
  for (const e of s.extra) console.log(`✕ ${d.name} extra ${e.reason} "${e.text}" @${e.start}`);
  return s;
});
const r = report(scores);
console.table(r.table);
console.table(r.checks);

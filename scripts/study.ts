// Studies which clues tell a true link from a false one, on marked practice drafts only.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { linkDraft, readDraft, readSources, scoreDraft, type Mark, type SourceEntry, type Trace } from '../packages/core/src/index.ts';
import { readSet, readText, repo, setFolder, toMarks, type Marks } from './unseen.ts';

const records = ['ons-claims', 'source-pool'].map((f) => JSON.parse(readFileSync(join(repo, `packages/fixtures/records/${f}.json`), 'utf8')) as { sources: SourceEntry[]; pairs: string[][] });
export const { claims, evidence } = readSources(records.flatMap((r) => r.sources));
export interface Row { set: string; draft: string; use: string; text: string; around: string; clear: boolean; label: string; right: boolean; auto: boolean; claimId: string; clues: Trace['clues'] }
export interface Study { rows: Row[]; clear: Record<string, number>; linked: Record<string, number> }
export function study(sets: string[]): Study {
  const rows: Row[] = [], clear: Record<string, number> = {}, linked: Record<string, number> = {};
  for (const set of sets) {
    const items: { name: string; text: string; marks: Mark[] }[] = /^\d+$/.test(set)
      ? (() => { const marks = JSON.parse(readText(join(setFolder(set), 'marks.json'))) as Marks; return readSet(setFolder(set), records[1]!.pairs).drafts.map((d) => ({ name: d.name, text: d.text, marks: toMarks(marks, d.name) })); })()
      : readdirSync(join(repo, 'packages/fixtures/drafts/practice', set)).flatMap((f) => JSON.parse(readFileSync(join(repo, 'packages/fixtures/drafts/practice', set, f), 'utf8')));
    clear[set] = 0; linked[set] = 0;
    for (const d of items) {
      const draft = readDraft(d.text, d.name); if (draft.kind !== 'read') continue;
      const trace: Trace[] = [], links = linkDraft(draft, claims, evidence, [], (r) => trace.push(r)), s = scoreDraft(draft, links, d.marks);
      for (const m of s.marked) {
        if (m.mark.label === 'clear') { clear[set] += 1; if (m.verdict === 'correct') linked[set] += 1; }
        const use = draft.uses.find((u) => u.id === m.useId); if (!use) continue;
        for (const t of trace.filter((x) => x.useId === use.id)) rows.push({ set, draft: `${set}/${d.name}`, use: use.id, text: use.expectedText, around: `${d.text.slice(Math.max(0, use.start - 70), use.start)}[${use.expectedText}]${d.text.slice(use.end, use.end + 50)}`.replaceAll('\n', ' '), clear: m.mark.label === 'clear', label: m.mark.label, right: m.mark.label === 'clear' && m.mark.supportSets.some((x) => x.length === 1 && x[0] === t.claimId), auto: links.find((l) => l.useId === use.id)?.status === 'automatic', claimId: t.claimId, clues: t.clues });
      }
    }
  }
  return { rows, clear, linked };
}

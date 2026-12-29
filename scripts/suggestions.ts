// How often the linker linked, or offered first, the right figure. Reads the saved reports of the real rounds; runs nothing again.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DraftScore, Link } from '../packages/core/src/index.ts';

const all = { marks: 0, wrong: 0, clear: 0, linked: 0, first: 0 };
for (let round = 1; round < 30; round++) {
  const file = join(import.meta.dirname, `../docs/signoff/phase-01-unseen-${round}.json`);
  if (!existsSync(file)) continue;
  const { drafts } = JSON.parse(readFileSync(file, 'utf8')) as { drafts: (DraftScore & { links: Link[] })[] }, r = { marks: 0, wrong: 0, clear: 0, linked: 0, first: 0 };
  for (const d of drafts) {
    r.wrong += d.extra.length;
    for (const m of d.marked) {
      r.marks += 1;
      if (m.verdict === 'wrong') r.wrong += 1;
      if (m.mark.label !== 'clear') continue;
      r.clear += 1;
      if (m.verdict === 'correct') r.linked += 1;
      else if (m.mark.supportSets.flat().includes(d.links.find((l) => l.useId === m.useId)?.candidates[0] ?? '')) r.first += 1;
    }
  }
  const p = (n: number) => `${Math.floor((n * 100) / r.clear)}%`;
  console.log(`| ${round} | ${r.wrong} of ${r.marks} | ${r.linked} of ${r.clear} (${p(r.linked)}) | ${r.linked + r.first} of ${r.clear} (${p(r.linked + r.first)}) |`);
  for (const k of Object.keys(all) as (keyof typeof all)[]) all[k] += r[k];
}
console.log(`| All | ${all.wrong} of ${all.marks} | ${all.linked} of ${all.clear} (${Math.floor((all.linked * 100) / all.clear)}%) | ${all.linked + all.first} of ${all.clear} (${Math.floor(((all.linked + all.first) * 100) / all.clear)}%) |`);

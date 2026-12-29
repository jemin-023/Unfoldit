// Shows how one text is read and linked. node scripts/try.ts "text"
import { linkDraft, readDraft, readSources, type SourceEntry } from '../packages/core/src/index.ts';
import { readJson } from '../packages/fixtures/src/index.ts';
const { claims, evidence } = readSources(['records/ons-claims.json', 'records/source-pool.json'].flatMap((f) => (readJson(f) as { sources: SourceEntry[] }).sources));
for (const text of process.argv.slice(2)) {
  const d = readDraft(text.replaceAll('\\n', '\n'), 't');
  if (d.kind === 'refused') { console.log(d.reason); continue; }
  const links = linkDraft(d, claims, evidence, []);
  console.log(`\n${text}`);
  for (const [i, u] of d.uses.entries()) console.log(`  [${u.expectedText}] ${u.operation} -> ${links[i]!.status} ${links[i]!.supportSets.map((s) => s.map((x) => x.claimId).join('+')).join(' | ')}  ${links[i]!.reasons.join(' ')}`);
}

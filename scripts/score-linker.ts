// Freezes everything that affects the unseen result, then scores a marked set once.
//   node scripts/score-linker.ts freeze 1
//   node scripts/score-linker.ts run 1
//   node scripts/score-linker.ts practice <folder>   (prints only, proves nothing)
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { linkDraft, readDraft, readSources, report, scoreDraft, type DraftScore, type Label, type Report, type SourceEntry, type Verdict } from '../packages/core/src/index.ts';
import { openMarks, readSet, readText, repo, setFolder, toMarks, type Marks } from './unseen.ts';

const FROZEN = [
  ...['values', 'model', 'draft', 'words', 'linker', 'score'].map((f) => `packages/core/src/${f}.ts`),
  'packages/fixtures/records/ons-claims.json', 'packages/fixtures/records/source-pool.json', 'scripts/unseen.ts', 'scripts/score-linker.ts',
];
const [mode, which = ''] = process.argv.slice(2);
const git = (...a: string[]) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' }).trim();
const digest = (path: string) => createHash('sha256').update(readText(path)).digest('hex'); // line endings do not count
const stop = (why: string): never => { console.error(`Stopped: ${why}`); process.exit(1); };
const dirty = (...paths: string[]) => git('status', '--porcelain', '--', ...paths);
const freezeFile = join(repo, `packages/fixtures/drafts/freeze-${which}.json`);

if (mode === 'freeze') {
  if (!/^\d+$/.test(which)) stop('give the number of the round');
  if (existsSync(freezeFile)) stop('this round is already frozen');
  if (existsSync(setFolder(which))) stop('unseen drafts for this round already exist');
  if (dirty(...FROZEN)) stop('commit these files first');
  writeFileSync(freezeFile, `${JSON.stringify({ round: Number(which), commit: git('rev-parse', 'HEAD'), frozenAt: new Date().toISOString(), files: Object.fromEntries(FROZEN.map((f) => [f, digest(join(repo, f))])) }, null, 2)}\n`);
  console.log(`Frozen ${FROZEN.length} files at ${git('rev-parse', '--short=10', 'HEAD')}.`);
} else if (mode === 'run' || mode === 'practice') {
  const real = mode === 'run', folder = real ? setFolder(which) : which;
  const out = join(repo, `docs/signoff/phase-01-unseen-${which}`);
  const frozen = real ? (JSON.parse(readFileSync(freezeFile, 'utf8')) as { commit: string; files: Record<string, string> }) : null;
  if (real) {
    if (existsSync(`${out}.json`)) stop('this round was already run. One run only.');
    const changed = FROZEN.filter((f) => digest(join(repo, f)) !== frozen!.files[f]);
    if (changed.length) stop(`frozen files changed: ${changed.join(', ')}`);
    if (dirty(folder)) stop('commit the drafts and the marks first');
  }
  const files = ['ons-claims', 'source-pool'].map((f) => JSON.parse(readFileSync(join(repo, `packages/fixtures/records/${f}.json`), 'utf8')) as { sources: SourceEntry[]; pairs?: string[][] });
  const { drafts, problems } = readSet(folder, files[1]!.pairs!);
  const marks = JSON.parse(readText(join(folder, 'marks.json'))) as Marks;
  if (!marks.finished) problems.push('the marking is not finished');
  problems.push(...openMarks(marks, drafts));
  if (problems.length) stop(problems.join('; '));

  const { claims, evidence } = readSources(files.flatMap((f) => f.sources));
  // The linker gets the raw text, the source records and an empty decision history. Nothing from the marks.
  const predictions = drafts.map((d) => { const draft = readDraft(d.text, d.name); return { draft, links: draft.kind === 'read' ? linkDraft(draft, claims, evidence, []) : [] }; });
  const scores = drafts.map((d, i) => scoreDraft(predictions[i]!.draft, predictions[i]!.links, toMarks(marks, d.name)));
  const result = report(scores);
  const text = write(result, scores);
  console.log(text);
  if (real) {
    writeFileSync(`${out}.md`, text);
    writeFileSync(`${out}.json`, `${JSON.stringify({ result, drafts: drafts.map((d, i) => ({ name: d.name, ...scores[i]!, links: predictions[i]!.links })) }, null, 2)}\n`);
  }

  function write(r: Report, all: DraftScore[]): string {
    const names: Record<Label, string> = { clear: 'Clear', 'no-link': 'No link', 'group-missing': 'Unclear, group missing', unclear: 'Unclear, other' }, columns: Verdict[] = ['correct', 'wrong', 'not-sure', 'no-link', 'missing'];
    const lines = drafts.flatMap((d, i) => [
      ...all[i]!.marked.filter((m) => m.verdict === 'wrong' || (m.mark.label === 'clear' && m.verdict !== 'correct') || (m.mark.label !== 'clear' && m.mark.label !== 'no-link' && m.verdict !== 'not-sure')).map((m) => `| ${d.name} | ${m.mark.text.replaceAll('|', '/').replaceAll('\n', ' ')} | ${names[m.mark.label]}${m.mark.supportSets.length ? `: ${m.mark.supportSets.map((s) => s.join(' + ')).join(' or ')}` : ''} | ${m.verdict}${m.said.length ? `: ${m.said.map((s) => s.join(' + ')).join(' or ')}` : ''} | ${predictions[i]!.links.find((l) => l.useId === m.useId)?.reasons.join(' ') ?? 'Not found in the text by the reader.'} |`),
      ...all[i]!.extra.map((e) => `| ${d.name} | ${e.text} | not marked | wrong: ${e.reason} | |`),
    ]);
    return [
      `# Phase 1, unseen drafts, round ${real ? which : 'practice'}`, '',
      `**Result: ${!r.enough ? 'not enough marked uses' : r.passed ? 'passed' : 'failed'}.**`, '',
      ...(real ? [`- Attempt: \`${randomUUID()}\`, ${new Date().toISOString()}`, `- Code commit: \`${git('rev-parse', 'HEAD')}\`, frozen at \`${frozen!.commit}\``, `- Drafts: ${drafts.map((d) => `${d.name} \`${digest(join(folder, `${d.name}.txt`)).slice(0, 12)}\``).join(', ')}`, `- Marks: \`${digest(join(folder, 'marks.json'))}\``, `- Source records: ${Object.entries(frozen!.files).filter(([f]) => f.endsWith('.json')).map(([f, h]) => `${f.split('/').at(-1)} \`${h.slice(0, 12)}\``).join(', ')}`, ''] : []),
      '| Your mark | Correct automatic | Wrong automatic | Not sure | No link | Missing output |', '|---|---|---|---|---|---|',
      ...(Object.keys(names) as Label[]).map((l) => `| ${names[l]} | ${columns.map((c) => (c === 'correct' && l !== 'clear' ? '-' : r.table[l][c])).join(' | ')} |`), '',
      `Automatic links on text nobody marked, or twice on one mark: ${r.extra}. Drafts the reader refused: ${r.refused}.`, '',
      '| Check | Result | Bar | |', '|---|---|---|---|', ...r.checks.map((c) => `| ${c.name} | ${c.value} | ${c.bar} | ${c.ok ? 'met' : '**not met**'} |`), '',
      '## Uses that were not handled as marked', '', ...(lines.length ? ['| Draft | Text | Your mark | Linker | Its reason |', '|---|---|---|---|---|', ...lines] : ['None.']), '',
      'This is a small early test. The sources are typed in by hand, seven of the eight are made up, and the linker\'s author wrote them. It covers unseen drafts, not unseen sources, and does not prove general accuracy.', '',
    ].join('\n');
  }
} else stop('use freeze, run or practice');

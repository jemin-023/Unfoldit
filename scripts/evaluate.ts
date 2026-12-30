/**
 * The studies of Phase 14. The answers of people stay in a folder outside this repository; only codes and counts are ever printed.
 *   node scripts/evaluate.ts status
 *   node scripts/evaluate.ts split <folder>                          reads families.json, writes split.json beside it
 *   node scripts/evaluate.ts sheets <study> <folder> [--domain-tool]  reads items.json, writes the empty sheets
 *   node scripts/evaluate.ts score <study> <folder> [--write]         reads every .jsonl there
 *   node scripts/evaluate.ts seal <folder> --keeper=<code>            writes only the digests of the holdout into the register
 *   node scripts/evaluate.ts lock                                     once, before any data
 *   node scripts/evaluate.ts amend <study,study> <reason>
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, isAbsolute, sep } from 'node:path';
import { PROTOCOL, STUDIES, STUDY_IDS, amend, digestOf, isStudy, lockId, lockProblems, readRecords, registerProblems, resultProblems, sayVerdict, score, sheets, split, write, type Family, type Item, type Lock, type Outcome, type Register, type StudyId } from '../packages/evaluation/src/index.ts';

export const repo = realpathSync(join(import.meta.dirname, '..'));
const base = join(repo, 'packages/evaluation'), LOCK = join(base, 'lock.json'), REGISTER = join(base, 'register.json');
export interface Result { study: StudyId; on: string; lock: string; data: Record<string, string>; outcome: Outcome }
class Stop extends Error {}
const json = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T, put = (path: string, x: unknown) => writeFileSync(path, `${JSON.stringify(x, null, 2)}\n`);
const today = () => new Date().toISOString().slice(0, 10);

/** Everything the lock covers: the definitions, the guides and the scoring. */
export const lockedFiles = (root = repo): string[] => ['packages/evaluation/protocol', 'packages/evaluation/src'].flatMap((p) => readdirSync(join(root, p), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(root, join(f.parentPath, f.name)).replaceAll(sep, '/'))).sort();
const text = (p: string) => (existsSync(join(repo, p)) ? readFileSync(join(repo, p), 'utf8') : null), digests = () => Object.fromEntries(lockedFiles().map((p) => [p, digestOf(text(p)!)]));
export const results = (): Result[] => readdirSync(join(base, 'results')).filter((f) => f.endsWith('.json')).map((f) => json<Result>(join(base, 'results', f)));

/** The real place of a folder, links followed. Private answers never lie in the repository, and no CI log may see them. */
export function outside(folder: string | undefined, env: NodeJS.ProcessEnv = process.env): string {
  if (env['CI'] || env['GITHUB_ACTIONS']) throw new Stop('this never runs in CI, because its log would be public');
  if (!folder || !existsSync(folder)) throw new Stop('give a folder that exists');
  const real = realpathSync(folder), way = relative(repo, real), back = relative(real, repo);
  if (way === '' || (!way.startsWith('..') && !isAbsolute(way))) throw new Stop('this folder is inside the repository. Answers and unseen cases stay outside');
  if (!back.startsWith('..') && !isAbsolute(back)) throw new Stop('the repository lies inside this folder. Use one of its own');
  return real;
}
function locked(): Lock {
  if (!existsSync(LOCK)) throw new Stop('the rules are not locked yet');
  const lock = json<Lock>(LOCK), bad = [...lockProblems(lock, lockedFiles(), text), ...resultProblems(lock, results()), ...registerProblems(json<Register>(REGISTER))];
  if (bad.length) throw new Stop(`the rules do not hold:\n  ${bad.join('\n  ')}`);
  return lock;
}
const study = (name: string | undefined): StudyId => { if (!name || !isStudy(name)) throw new Stop(`which study? ${STUDY_IDS.join(', ')}`); return name; };

const commands: Record<string, (args: string[], flags: string[]) => string> = {
  status() {
    const lock = locked(), done = new Map(results().map((r) => [r.study, r])), register = json<Register>(REGISTER);
    return [`Rules locked on ${lock.lockedOn}, ${lock.amendments.length} amendments, ${lockId(lock.files).slice(0, 16)}.`, `Holdout: ${register.holdout ? `${register.holdout.files.length} files sealed on ${register.holdout.on}, kept by ${register.holdout.keeper}` : 'none sealed'}.`, '',
      ...STUDY_IDS.map((id) => { const r = done.get(id), s = STUDIES[id]; return `${id}: ${r ? `${sayVerdict(r.outcome.verdict)}, ${r.on}` : 'not run'}\n    ${s.bars.length ? s.bars.map((b) => b.text).join('; ') : 'no threshold is set'}${r || !s.needs.length ? '' : `\n    needs: ${s.needs.join('; ')}`}`; }), ...Object.entries(PROTOCOL.deferred).map(([k, why]) => `${k}: deferred\n    ${why}`)].join('\n');
  },
  split([folder]) {
    locked(); const at = outside(folder), s = split(json<Family[]>(join(at, 'families.json')));
    if (!s) throw new Stop('no split of 40 and 80 exists that keeps relatives together, with 10 and 20 of each type. Look for families from more issuers');
    put(join(at, 'split.json'), s); return `split.json written: ${s.development.length} for development, ${s.unseen.length} unseen.`;
  },
  sheets([name, folder], flags) {
    locked(); const id = study(name), at = outside(folder), items = json<Item[]>(join(at, 'items.json')), made = sheets(id, items, PROTOCOL.seed, flags.includes('--domain-tool') ? PROTOCOL.studies['whole-case'].configurations : undefined);
    for (const f of Object.keys(made)) if (existsSync(join(at, `${f}.jsonl`))) throw new Stop(`${f}.jsonl is already there, and may hold answers`);
    for (const [f, rows] of Object.entries(made)) writeFileSync(join(at, `${f}.jsonl`), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`);
    return Object.entries(made).map(([f, rows]) => `${f}.jsonl: ${rows.length} lines to fill in`).join('\n');
  },
  score([name, folder], flags) {
    const lock = locked(), id = study(name), at = outside(folder), names = readdirSync(at).filter((f) => f.endsWith('.jsonl')).sort(), files = names.map((f) => ({ name: f, text: readFileSync(join(at, f), 'utf8') }));
    const { records, problems } = readRecords(id, files), madeUp = existsSync(join(at, 'MADE-UP'));
    if (problems.length) throw new Stop(`${problems.length} lines cannot be used:\n  ${problems.slice(0, 20).join('\n  ')}${problems.length > 20 ? '\n  ...' : ''}`);
    const outcome = score(id, records), on = today(), page = write(outcome, { madeUp, lock: lockId(lock.files), on });
    if (!flags.includes('--write')) return page;
    if (madeUp) throw new Stop('made-up data is never kept as a result');
    return `${page}\n${keep({ study: id, on, lock: lockId(lock.files), data: Object.fromEntries(files.map((f) => [f.name, createHash('sha256').update(f.text).digest('hex')])), outcome })}`;
  },
  seal([folder], flags) {
    locked(); const at = outside(folder), keeper = flags.find((f) => f.startsWith('--keeper='))?.slice(9) ?? '', register = json<Register>(REGISTER);
    if (!/^[A-Za-z0-9._-]{1,40}$/.test(keeper)) throw new Stop('name the keeper by a code: --keeper=k1');
    if (register.holdout) throw new Stop('a holdout is sealed already');
    const all = readdirSync(at, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => readFileSync(join(f.parentPath, f.name)));
    if (!all.length || all.some((b) => b.length < 64)) throw new Stop('the folder is empty, or a file is so short that its digest could be guessed');
    put(REGISTER, { ...register, holdout: { on: today(), keeper, files: [...new Set(all.flatMap(digestsOfFile))].sort() } }); return `${all.length} files sealed. Only their digests are in the register.`;
  },
  lock() {
    if (existsSync(LOCK)) throw new Stop('the rules are locked already. A change needs "amend" with its reason');
    if (results().length) throw new Stop('there is a result already');
    put(LOCK, { schema: 1, lockedOn: today(), files: digests(), amendments: [] } satisfies Lock); return `${lockedFiles().length} files locked.`;
  },
  amend([names, ...why]) {
    const old = json<Lock>(LOCK), next = amend(old, digests(), { on: today(), why: why.join(' '), studies: (names ?? '').split(',').filter(Boolean).map(study) }, results());
    put(LOCK, next); return `Amendment ${next.amendments.length} written down.`;
  },
};
/** The file as it is, and as Git would keep it with other line endings. */
export const digestsOfFile = (b: Buffer): string[] => { const sha = (x: Buffer) => createHash('sha256').update(x).digest('hex'); return b.includes(0) || !b.includes('\r\n') ? [sha(b)] : [sha(b), sha(Buffer.from(b.toString('latin1').replaceAll('\r\n', '\n'), 'latin1'))]; };
/** One result for each study, and only a complete one. */
export function keep(r: Result): string {
  if (r.outcome.verdict === 'not-run' || r.outcome.verdict === 'incomplete') throw new Stop('only a complete study is kept');
  const to = join(base, 'results', `${r.study}.json`); if (existsSync(to)) throw new Stop('this study has a result already. It is run once');
  put(to, r); writeFileSync(join(base, 'results', `${r.study}.md`), write(r.outcome, { madeUp: false, lock: r.lock, on: r.on })); return `Kept in packages/evaluation/results/${r.study}.json and .md.`;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(import.meta.filename)) {
  const [command = '', ...rest] = process.argv.slice(2), run = Object.hasOwn(commands, command) ? commands[command] : undefined;
  try { if (!run) throw new Stop(`use one of: ${Object.keys(commands).join(', ')}`); console.log(run(rest.filter((a) => !a.startsWith('--')), rest.filter((a) => a.startsWith('--')))); }
  catch (e) { console.error(`Stopped: ${e instanceof Stop || e instanceof Error ? e.message : 'unknown'}`); process.exitCode = 1; }
}

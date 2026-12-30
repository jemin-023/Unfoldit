// Writes the public script: every public line that may be recorded, in both languages. node scripts/make-script.ts [--check]
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spoken, type ScriptEntry } from '../packages/core/src/index.ts';

const SCRIPT_VERSION = 1, folder = join(import.meta.dirname, '../packages/fixtures'), out = join(folder, 'speech/public-script.json');
const read = <T,>(p: string) => JSON.parse(readFileSync(join(folder, p), 'utf8')) as T;
type Meaning = { lines: number[]; en: string; hi: string };
const explained = read<{ pages: Record<string, Meaning[]>; covered: Record<string, Meaning[]> }>('records/du-explained.json');
const notices = read<{ notices: { id: string; file: { sha256: string } }[] }>('records/du-notices.json').notices;
const feed = read<{ bundles: Record<string, { release: string; digest: string; source: string }[]>; releases: Record<string, string> }>('feed/feed.json');

const entries: ScriptEntry[] = [];
const add = (e: Omit<ScriptEntry, 'spoken' | 'scriptVersion' | 'scriptDigest'>) => {
  const said = spoken(e.language, e.shown);
  if (said === null) throw new Error(`${e.id} cannot be said`);
  const full = { ...e, scriptVersion: SCRIPT_VERSION, spoken: said };
  entries.push({ ...full, scriptDigest: createHash('sha256').update(JSON.stringify([full.id, full.source, full.release, full.version, full.covered, full.lines, full.language, full.scriptVersion, full.shown, full.spoken])).digest('hex') });
};
const page = (id: string, covered: boolean, list: Meaning[]) => {
  const version = `${notices.find((n) => n.id === id)!.file.sha256}${covered ? '+cover' : ''}`, release = covered ? `${id}.covered` : id;
  for (const m of list) for (const language of ['en', 'hi'] as const) add({ id: `${release}.${m.lines[0]}.${language}`, kind: 'page', source: id, release, version, covered, lines: m.lines, language, shown: m[language] });
};
for (const n of notices) page(n.id, false, explained.pages[n.id]!);
for (const [id, list] of Object.entries(explained.covered)) page(id, true, list);
for (const [id, text] of Object.entries(feed.releases)) {
  const event = Object.values(feed.bundles).flat().find((e) => e.release === id)!, note = (JSON.parse(text) as { note: { en: string; hi: string } }).note;
  for (const language of ['en', 'hi'] as const) add({ id: `${id}.note.${language}`, kind: 'release', source: event.source, release: id, version: event.digest, covered: false, lines: [], language, shown: note[language] });
}
const made = `${JSON.stringify({ note: 'Made by scripts/make-script.ts. A changed word gives a new script digest, and that needs a new recording and a new approval.', entries }, null, 1)}\n`;
if (process.argv.includes('--check')) { if (!existsSync(out) || readFileSync(out, 'utf8').replaceAll('\r\n', '\n') !== made) { console.error('public-script.json is out of date'); process.exit(1); } } else writeFileSync(out, made);
console.log(`${entries.length} entries, ${new Set(entries.map((e) => e.language + e.spoken)).size} different, ${entries.reduce((n, e) => n + e.spoken.length, 0)} characters`);

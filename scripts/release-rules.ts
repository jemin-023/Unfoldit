/** What stands between this code and a release. A program can check some of it. The rest needs a person, and stays open until that person's proof fits exactly this build. */
export type State = 'met' | 'open' | 'failed';
export interface Line { name: string; state: State; why: string }
/** `for`: what a proof is about. A review of other code, or a test of another file, proves nothing here. */
export interface OpenItem { id: string; stage: '14a' | '14b'; what: string; who: string; for: 'commit' | 'apk' | 'decision'; independent?: true; proof: null | { by: string; on: string; commit?: string; apkSha256?: string; result: 'passed' | 'failed'; note: string } }
/** What scripts/check-apk.mjs says about a finished APK. */
export interface ApkFacts { ok: boolean; problems: string[]; appId: string; versionCode: number; buildId: string; apkSha256: string; certSha256: string; feedHost: string; proofScreens: boolean }
export interface Released { versionCode: number; certSha256: string; on: string }
export interface Facts {
  today: string; commit: string; clean: boolean; onMain: boolean; team: readonly string[];
  /** True if this commit is behind the current one and only written pages changed since. Otherwise writing down a proof would make it worthless. */
  sameCode: (commit: string) => boolean;
  apk: ApkFacts | null;
  /** The certificate of the apps that are already on phones. With another one nobody could update. */
  certSha256: string; released: Released | null;
  /** Kept studies by verdict, and those that were not run. */
  studies: { id: string; verdict: string }[];
  items: readonly OpenItem[];
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
function itemLine(i: OpenItem, f: Facts): Line {
  const line = (state: State, why: string): Line => ({ name: i.what, state, why }), p = i.proof;
  if (!p) return line('open', `needs ${i.who}`);
  if (!p.by.trim() || !DAY.test(p.on) || p.on > f.today || p.note.trim().length < 10) return line('open', 'the proof lacks a name, a day or what was done');
  if (i.independent && f.team.some((t) => p.by.toLowerCase().includes(t.toLowerCase()))) return line('open', `${p.by} works on this code. It needs somebody who does not`);
  if (i.for === 'commit' && !(p.commit && f.sameCode(p.commit))) return line('open', 'the proof is about other code than this');
  if (i.for === 'apk' && (!f.apk || p.apkSha256 !== f.apk.apkSha256)) return line('open', f.apk ? 'the proof is about another APK' : 'there is no APK to compare it with');
  return p.result === 'passed' ? line('met', `${p.by}, ${p.on}`) : line('failed', `${p.by}, ${p.on}: ${p.note}`);
}

export function releaseLines(f: Facts, stage: '14a' | '14b'): Line[] {
  const out: Line[] = [], add = (name: string, ok: boolean, good: string, bad: string) => out.push({ name, state: ok ? 'met' : 'failed', why: ok ? good : bad }), a = f.apk;
  add('The code is the one on main, with nothing changed', f.clean && f.onMain, f.commit.slice(0, 10), f.clean ? 'this commit is not on main' : 'files are changed and not committed');
  if (!a) out.push({ name: 'A signed release build', state: 'open', why: 'needs the PC with the signing file: UNFOLDIT_PUBLIC=1 scripts/build-apk.sh pilot --clean' });
  else {
    add('The APK itself', a.ok, a.apkSha256.slice(0, 16), a.problems.join('; '));
    add('Built from this code', /^[0-9a-f]{10,40}-\d{12}$/.test(a.buildId) && f.sameCode(a.buildId.split('-')[0]!), a.buildId, `the build says ${a.buildId || 'nothing'}`);
    add('The app is the one for people', a.appId === 'com.unfoldit.app.pilot' && !a.proofScreens, a.appId, a.proofScreens ? 'it still has the proof screens. Build with UNFOLDIT_PUBLIC=1' : a.appId);
    add('Signed as before, so phones can update', a.certSha256 === f.certSha256, 'same certificate', 'another certificate: nobody could update');
    add('The version number has gone up', !f.released || a.versionCode > f.released.versionCode, String(a.versionCode), `${a.versionCode} is not more than ${f.released?.versionCode}, so Android would refuse the update`);
    // For a release candidate the cable is enough. A stranger's phone has no cable.
    if (stage === '14b') add('It asks a public server for updates', a.feedHost.startsWith('https://'), a.feedHost, 'it asks this phone itself, for the USB cable. Outside this desk it would never get an update');
  }
  const safety = f.studies.filter((s) => s.verdict === 'stopped');
  add('No study was ended by a safety stop', !safety.length, 'none', safety.map((s) => s.id).join(', '));
  if (stage === '14b') {
    const missing = f.studies.filter((s) => s.verdict === 'not-run').map((s) => s.id), gate = f.studies.find((s) => s.id === 'whole-case')?.verdict;
    out.push(missing.length ? { name: 'The studies', state: 'open', why: `not run: ${missing.join(', ')}` } : { name: 'The studies', state: gate === 'passed' ? 'met' : 'failed', why: gate === 'passed' ? 'all run, and the gate was passed' : 'the gate was not passed. The result is published, and a claim to be better is not made' });
  }
  return [...out, ...f.items.filter((i) => i.stage === '14a' || stage === '14b').map((i) => itemLine(i, f))];
}
export const ready = (lines: readonly Line[]): boolean => lines.length > 0 && lines.every((l) => l.state === 'met');

/** The value of one of our entries in the manifest, as aapt2 prints it. */
export const manifestValue = (tree: string, name: string): string => new RegExp(`${name.replaceAll('.', '\\.')}"[^\\n]*\\n[^\\n]*android:value\\([^)]*\\)="([^"]+)"`).exec(tree)?.[1] ?? '';

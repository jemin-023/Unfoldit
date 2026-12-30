/** What is said about a case or a public page, line by line, in the order result, reason, what is unsettled, next step. */
import type { DraftView, DuView } from './case-view.ts';
import { spoken, spokenDate, writtenIn, type SpeechLanguage } from './spoken.ts';

export type SpeechOrigin = 'public' | 'private';
/** `spoken` is null when the line cannot be said safely. It is then shown, and named as not spoken. */
export interface SpeechLine { id: string; shown: string; spoken: string | null; language: SpeechLanguage; origin: SpeechOrigin }
/** The sentences of the app in one language. */
export interface Wording { language: SpeechLanguage; t: (key: string, values?: Readonly<Record<string, string | number>>) => string; date: (iso: string) => string }

type Value = string | number | { dates: readonly string[] } | { percents: readonly string[] };
/** Both forms are filled from the same fields. The spoken one never reads the screen. */
function maker(w: Wording) {
  const or = ` ${w.t('common.or')} `;
  const fill = (v: Value, say: boolean): string | number => (typeof v !== 'object' ? v : 'percents' in v ? v.percents.map((p) => `${p}%`).join(or) : v.dates.map((d) => (say ? spokenDate(w.language, d) ?? '#' : w.date(d))).join(or));
  return (id: string, key: string, values: Readonly<Record<string, Value>> = {}): SpeechLine => {
    const of = (say: boolean) => w.t(key, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, fill(v, say)])));
    return { id, shown: of(false), spoken: spoken(w.language, of(true)), language: w.language, origin: 'private' };
  };
}

export function duAnswerLines(v: DuView, w: Wording): SpeechLine[] {
  const line = maker(w), out: SpeechLine[] = [];
  if (v.unread.length) {
    // With a covered date nothing is said that could stand in for it: no date at all, and no percentage.
    return [line('result', 'du.needsEvidence'), line('unread', 'say.unread'), line('warning', `du.warning.${v.warning}`), line('action', `du.action.${v.action}`)];
  }
  if (v.percents.length) out.push(line('result', 'say.result', { date: { dates: [v.withdrawalDate] }, result: { percents: v.percents } }));
  else out.push(line('result', ({ 'needs-evidence': 'du.needsEvidence', conflict: 'du.conflict', refused: 'du.refused' } as Partial<Record<string, string>>)[v.status] ?? 'du.notResolved'));
  for (const r of v.reasons) out.push(line(`reason-${r.when}`, r.when === 'covered' ? 'du.whenCovered' : r.when === 'not-covered' ? 'du.whenNotCovered' : r.dates.length > 1 ? 'du.whenEveryoneBoth' : 'du.whenEveryone', { percent: r.percent, dates: { dates: r.dates } }));
  if (v.hypothetical) out.push(line('hypothetical', 'du.hypothetical'));
  if (v.status === 'split') out.push(line('coverage', 'say.coverageUnknown'));
  if (v.percents.length || v.warning !== 'assumed-steps') out.push(line('warning', `du.warning.${v.warning}`));
  if (v.percents.length) out.push(line('national', 'du.nationalText'));
  // An example of a written date is for reading, not for listening.
  out.push(v.action === 'fix-date' ? line('action', 'say.fixDate') : line('action', `du.action.${v.action}`));
  return out;
}
/** `madeUp`: notices of a demo update. Each one says so first. */
export function duEvidenceLines(v: DuView, w: Wording, madeUp: ReadonlySet<string>): SpeechLine[] {
  const line = maker(w);
  if (v.unread.length) return [line('unread', 'say.unread'), line('warning', `du.warning.${v.warning}`)];
  return v.notices.map((n) => {
    const parts = [...(madeUp.has(n.id) ? [line('', 'say.madeUp')] : []), line('', 'say.notice', { date: { dates: [n.issued] } }), ...(n.date ? [line('', 'say.lastDate', { date: { dates: [n.date] } })] : []), line('', `du.role.${n.role}`)];
    return { ...parts[0]!, id: `notice-${n.id}`, shown: parts.map((p) => p.shown).join(' '), spoken: parts.some((p) => p.spoken === null) ? null : parts.map((p) => p.spoken).join(' ') };
  });
}

export function draftAnswerLines(v: DraftView, w: Wording): SpeechLine[] {
  const line = maker(w), out = [v.rows.length ? line('result', 'draft.summary', { linked: v.linked, open: v.open, none: v.none }) : line('result', 'draft.noFigures')];
  for (const e of v.effects) if (e.action === 'change' && e.from !== null && e.to !== null) out.push(line(`change-${e.useId}`, 'say.becomes', { from: e.from, to: e.to }));
  const asks = v.effects.filter((e) => ['ask', 'unsupported', 'blocked', 'flag-current'].includes(e.action)).length;
  if (asks) out.push(line('ask', 'say.toCheck', { count: asks }));
  out.push(line('warning', `draft.warning.${v.warning}`), line('action', `draft.action.${v.action}`));
  return out;
}
/** The user's own words, sentence by sentence, in the language they were written in. */
export function textLines(text: string, fallback: SpeechLanguage): SpeechLine[] {
  const out: SpeechLine[] = [];
  for (const row of text.split('\n')) for (const part of row.split(/(?<=[.?!।]["”’)]?)\s+(?=["“‘(]?[\p{Lu}\p{Script=Devanagari}\d])/u)) {
    const shown = part.trim();
    if (!shown) continue;
    const language = writtenIn(shown) ?? fallback;
    out.push({ id: `text-${out.length + 1}`, shown, spoken: shown.length > 1500 ? null : spoken(language, shown), language, origin: 'private' });
  }
  return out;
}

// Public lines. Only what is in the approved script is public, and only for the exact page or release it was written for.

export interface ScriptEntry {
  id: string; kind: 'page' | 'release'; source: string; release: string;
  /** Clear or covered copies of one page have different versions. For a release it is its own digest. */
  version: string; covered: boolean; lines: number[]; language: SpeechLanguage; scriptVersion: number; shown: string; spoken: string;
  scriptDigest: string;
}
export interface Recording { id: string; scriptDigest: string; file: string; soundDigest: string; seconds: number; approvedOn: string; model: string; speaker: string; pace: number; words: string }
export interface PublicLine extends SpeechLine { entry: ScriptEntry; recording: Recording | null }

export interface PageAsked { source: string; version: string; covered: boolean; meanings: readonly { lines: readonly number[]; en: string; hi: string }[] }
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const heard = (e: ScriptEntry, recordings: readonly Recording[]): PublicLine => ({ id: e.id, shown: e.shown, spoken: e.spoken, language: e.language, origin: 'public', entry: e, recording: recordings.find((r) => r.id === e.id && r.scriptDigest === e.scriptDigest) ?? null });
/** On the covered page this is the one explanation of the covered lines, and nothing from the clear page. */
export function pageLines(p: PageAsked, language: SpeechLanguage, script: readonly ScriptEntry[], recordings: readonly Recording[]): PublicLine[] {
  return script.filter((e) => e.kind === 'page' && e.source === p.source && e.version === p.version && e.covered === p.covered && e.language === language && p.meanings.some((m) => same(m.lines, e.lines) && m[language] === e.shown)).map((e) => heard(e, recordings));
}
export function releaseLine(r: { id: string; digest: string; note: Record<SpeechLanguage, string> }, language: SpeechLanguage, script: readonly ScriptEntry[], recordings: readonly Recording[]): PublicLine | null {
  const e = script.find((x) => x.kind === 'release' && x.release === r.id && x.version === r.digest && x.language === language && x.shown === r.note[language]);
  return e ? heard(e, recordings) : null;
}
/** A page stops when its source is withdrawn. The note about a withdrawal stops only when that very release is. */
export const stillPublic = (e: ScriptEntry, withdrawn: { sources: ReadonlySet<string>; releases: ReadonlySet<string> }): boolean => !withdrawn.releases.has(e.release) && !(e.kind === 'page' && withdrawn.sources.has(e.source));

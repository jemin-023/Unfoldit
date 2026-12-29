// Shared by the marking page and the scoring script: where a set of drafts lives and what it must look like. Knows nothing of the linker.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { numbersInMark, type Label, type Mark } from '../packages/core/src/score.ts';

export const repo = join(import.meta.dirname, '..');
export const setFolder = (n: string) => join(repo, 'packages/fixtures/drafts', `unseen-${n}`);
export interface Highlight { start: number; end: number; text: string }
export interface Draft { name: string; text: string; pair: string[]; highlights: Highlight[] }
export type Choice = { label: Label; supportSets: string[][] } | null;
export interface Marks { finished: boolean; drafts: Record<string, (Highlight & { choice: Choice; added?: boolean })[]> }

export const readText = (path: string) => readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');

/** Returns the drafts, and what is wrong with them. Problems never repeat the text of a draft. */
export function readSet(folder: string, pairs: string[][]): { drafts: Draft[]; problems: string[] } {
  const problems: string[] = [], drafts: Draft[] = [];
  for (const file of readdirSync(folder).filter((f) => /^draft-\d+\.txt$/.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
    const name = file.slice(0, -4), text = readText(join(folder, file)), side = join(folder, `${name}.highlights.json`);
    if (!existsSync(side)) { problems.push(`${name}: no highlights file`); continue; }
    let raw: { pair?: string[]; highlights?: { text: string; occurrence: number }[] };
    try { raw = JSON.parse(readText(side)); } catch { problems.push(`${name}: highlights file is not valid JSON`); continue; }
    if (!pairs.some((p) => JSON.stringify([...p].sort()) === JSON.stringify([...(raw.pair ?? [])].sort()))) problems.push(`${name}: unknown pair of sources`);
    const highlights = (raw.highlights ?? []).flatMap((h, i): Highlight[] => {
      let start = -1;
      for (let k = 0; k < (h.occurrence ?? 1); k++) { start = text.indexOf(h.text, start + 1); if (start < 0) break; }
      if (start < 0 || !h.text) { problems.push(`${name}: highlight ${i + 1} is not in the text`); return []; }
      return [{ start, end: start + h.text.length, text: h.text }];
    }).sort((a, b) => a.start - b.start);
    highlights.forEach((h, i) => { const last = highlights[i - 1]; if (last && h.start < last.end) problems.push(`${name}: highlights ${i} and ${i + 1} overlap`); });
    drafts.push({ name, text, pair: raw.pair ?? [], highlights });
  }
  return { drafts, problems };
}

/** What still has to be done before the marks can be used. */
export function openMarks(marks: Marks, drafts: Draft[]): string[] {
  const out: string[] = [];
  for (const d of drafts) {
    const list = marks.drafts[d.name];
    if (!list) { out.push(`${d.name}: not marked`); continue; }
    list.forEach((m, i) => {
      if (d.text.slice(m.start, m.end) !== m.text) out.push(`${d.name}: mark ${i + 1} does not match the text`);
      if (!m.choice) out.push(`${d.name}: highlight ${i + 1} has no answer`);
      else if (m.choice.label === 'clear' && (!m.choice.supportSets.length || m.choice.supportSets.some((s) => !s.length))) out.push(`${d.name}: highlight ${i + 1} has no figure`);
      if (numbersInMark(m.text).length > 1) out.push(`${d.name}: highlight ${i + 1} holds two numbers, split it`);
    });
  }
  return out;
}
export const toMarks = (marks: Marks, name: string): Mark[] => marks.drafts[name]!.map((m) => ({ start: m.start, end: m.end, text: m.text, label: m.choice!.label, supportSets: m.choice!.supportSets }));

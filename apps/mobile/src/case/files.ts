/** Word, Excel and PowerPoint files: what is read from them, where each line stands, and the copy with the accepted changes. Nothing here touches the phone. */
import { changeDocx, difference, formatOf, readDocx, readPptx, readXlsx, readable, type FileRefusal, type Lock, type OfficeFormat, type OfficePackage, type Paragraph, type Splice, type Spot, type WordText } from '@unfoldit/core';
import type { SavedDocument, StoredFile } from '@unfoldit/store';
import { plainText } from './text.ts';

export type FileProblem = FileRefusal | 'password' | 'old-format' | 'unreadable';
export type Unpacked = { ok: true; value: OfficePackage } | { ok: false; failure: FileProblem };
export type Unpack = (bytes: Uint8Array) => Promise<Unpacked>;
/** Where one line stands in its file. Kept with the line, so a figure can be found there again. */
export type LinePlace = Pick<Paragraph, 'where' | 'number' | 'row'> | { spots: Spot[] };
export interface ReadFile { name: string; format: OfficeFormat; text: string; boxes: (string | null)[]; unread: string[]; /** The first words of what was too long to read, and how much it is. */ rest: { words: string; length: number } | null }

export async function readFile(name: string, bytes: Uint8Array, unpack: Unpack): Promise<{ ok: true; file: ReadFile } | { ok: false; problem: FileProblem }> {
  const p = await unpack(bytes);
  if (!p.ok) return { ok: false, problem: p.failure };
  const format = formatOf(p.value);
  if (typeof format !== 'string') return { ok: false, problem: format.refused };
  const d = format === 'docx' ? readDocx(p.value) : format === 'xlsx' ? readXlsx(p.value) : readPptx(p.value);
  if (d.kind === 'refused') return { ok: false, problem: d.reason };
  const end = readable(d.text), text = d.text.slice(0, end).replace(/\s+$/, ''), left = d.text.slice(end).trim();
  let at = 0;
  const boxes = text.split('\n').map((line): string | null => {
    const start = at; at += line.length + 1;
    if (!line.trim()) return null;
    let place: LinePlace | null = null;
    if ('paragraphs' in d) { const g = d.paragraphs.find((x) => start < x.end && start + line.length > x.start); place = g ? { where: g.where, number: g.number, ...(g.row === undefined ? {} : { row: g.row }) } : null; } else place = { spots: d.spots.filter((x) => x.start >= start && x.start < start + line.length).map((x) => ({ ...x, start: x.start - start, end: x.end - start })) };
    return place && JSON.stringify(place);
  });
  const rest = left ? { words: left.slice(0, 60).replace(/\s+/g, ' '), length: left.length } : null;
  return { ok: true, file: { name, format, text, boxes, unread: [...d.unread, ...(rest ? [`rest:${rest.length}:${rest.words}`] : [])], rest } };
}

/** The place of one figure, for a person. Null for a text that did not come from a file. */
export function placeIn(d: SavedDocument | undefined, at: number): (Partial<Pick<Paragraph, 'where' | 'number' | 'row'>> & Partial<Spot>) | null {
  let from = 0;
  for (const l of d?.lines ?? []) {
    const end = from + (l.text ?? '').length;
    if (at <= end) { if (!l.box) return null; const p = JSON.parse(l.box) as LinePlace; return 'spots' in p ? p.spots.findLast((s) => s.start <= at - from) ?? null : p; }
    from = end + 1;
  }
  return null;
}

export interface FileChange { start: number; end: number; old: string; text: string; reason: Lock | 'signed' | 'no-writer' | null }
export interface Copy { /** The parts of the file that change. Null when no file can be written. */ xml: Record<string, string> | null; done: FileChange[]; left: FileChange[]; /** The text that the copy must have when it is read again. */ text: string | null }

/** What was changed since the file was read. Lines are compared one by one as long as none was added or taken away. */
export function changesSince(first: string, now: string): Splice[] {
  const a = first.split('\n'), b = now.split('\n');
  if (a.length !== b.length) return difference(first, now);
  let at = 0; return a.flatMap((line, i) => { const start = at; at += line.length + 1; return line === b[i] ? [] : difference(line, b[i]!).map((s) => ({ ...s, start: s.start + start, end: s.end + start })); });
}
/** Every change either goes into the copy exactly, or onto the list. None is left out quietly. */
export function planCopy(format: OfficeFormat, file: OfficePackage | null, first: string, now: string, when: string): Copy {
  const changes = changesSince(first, now), as = (s: Splice, reason: FileChange['reason']): FileChange => ({ start: s.start, end: s.end, old: first.slice(s.start, s.end), text: s.text, reason });
  if (format !== 'docx') return { xml: null, done: [], left: changes.map((s) => as(s, 'no-writer')), text: null };
  const d = file && readDocx(file);
  // Read again by a newer reader, the file may give other text. Then the places are not the same, and nothing is written.
  if (!d || d.kind !== 'read' || !plainText(d.text).startsWith(first) || d.text.length < first.length) return { xml: null, done: [], left: changes.map((s) => as(s, 'moved')), text: null };
  const w = changeDocx(file, d, changes, when), done = w.done.map((c) => as(c, null));
  return { xml: done.length ? w.xml : null, done, left: w.refused.map((r) => as(r.change, r.reason)), text: done.length ? expected(d, done) : null };
}
const expected = (d: WordText, done: readonly FileChange[]) => [...done].sort((a, b) => b.start - a.start || b.end - a.end).reduce((t, c) => t.slice(0, c.start) + c.text + t.slice(c.end), d.text);
/** The copy is read again before it leaves the app. It has to say exactly what was meant. */
export const isAsMeant = (file: OfficePackage, copy: Copy): boolean => { const d = readDocx(file); return d.kind === 'read' && d.text === copy.text; };
export const copyName = (f: Pick<StoredFile, 'name'>): string => `${f.name.replace(/\.[^.]*$/, '').slice(0, 80) || 'Copy'} - UnfoldIt.docx`;

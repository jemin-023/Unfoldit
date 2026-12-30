/** Reads a text that is longer than one draft may be: part by part, cut only between paragraphs, and put together again as one draft. */
import { MAX_DRAFT, readDraft, type Draft, type DraftResult, type Reference, type UseNote } from './draft.ts';
import type { Statement, Use } from './model.ts';

/** Beyond this, a phone takes too long. What comes after is named, never dropped quietly. */
export const MAX_FILE_TEXT = 60_000;

/** The places where one part ends and the next begins. A paragraph is cut only when it is longer than a whole part. */
export function partsOf(text: string, size = MAX_DRAFT): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  for (let at = 0; at < text.length;) {
    let end = text.length;
    if (end - at > size) { const cut = text.lastIndexOf('\n\n', at + size - 2), space = text.lastIndexOf(' ', at + size - 1); end = cut > at ? cut + 2 : space > at ? space + 1 : at + size; }
    out.push({ start: at, end }); at = end;
  }
  return out;
}
/** How much of a text is read: all of it, or as many whole paragraphs as fit. */
export const readable = (text: string): number => (text.length <= MAX_FILE_TEXT ? text.length : partsOf(text, MAX_FILE_TEXT)[0]!.end);

export function readLong(text: string, revision: string): DraftResult {
  if (text.length <= MAX_DRAFT) return readDraft(text, revision);
  if (text.length > MAX_FILE_TEXT) return { kind: 'refused', reason: 'too-long' };
  const statements: Statement[] = [], uses: Use[] = [], references: Reference[] = [], notes: UseNote[] = [];
  for (const [i, p] of partsOf(text).entries()) {
    const d = readDraft(text.slice(p.start, p.end), revision);
    if (d.kind !== 'read') return d;
    const name = (id: string) => `${id}p${i + 1}`, on = p.start;
    statements.push(...d.statements.map((s) => ({ id: name(s.id), start: s.start + on, end: s.end + on })));
    uses.push(...d.uses.map((u) => ({ ...u, id: name(u.id), statementId: name(u.statementId), start: u.start + on, end: u.end + on, upstream: u.upstream.map(name), numberAt: u.numberAt === null ? null : u.numberAt + on, comparator: u.comparator && { ...u.comparator, start: u.comparator.start + on, end: u.comparator.end + on } })));
    references.push(...d.references.map((r) => ({ ...r, start: r.start + on, end: r.end + on }))); notes.push(...d.notes.map((n) => ({ ...n, useId: name(n.useId) })));
  }
  return { kind: 'read', revision, text, statements, uses, references, notes } satisfies Draft;
}

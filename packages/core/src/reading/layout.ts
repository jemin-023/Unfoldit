/**
 * Turns read pages into reading-order blocks: columns, tables, footnotes, page furniture, lists, headings and paragraphs.
 * Order never depends on page.lines input order; uncertain lines keep their words, and unread lines or gaps show as "▨".
 */
import { mergeAll, xOverlap, yOverlap } from './box.ts';
import type { Gap, LineRef, PageBox, RawWord, ReadLine, ReadPage } from './page.ts';

export type BlockKind = 'heading' | 'paragraph' | 'list-item' | 'table' | 'footnote' | 'page-furniture';
export interface Cell { row: number; column: number; lines: number[]; text: string | null }
export interface Table { rows: number; columns: number; cells: Cell[]; header: string[] | null; state: 'read' | 'misaligned' }
export interface Block { id: string; kind: BlockKind; lines: LineRef[]; text: string; mark: string | null; table: Table | null }

const GAP_MARK = '▨';
const CLOSING_RE = /[.!?:।॥]["'”’)\]]?[*†‡§¹²³⁴⁵⁶⁷⁸⁹⁰]*$/;
const LIST_RE = /^(?:[-•●▪◦]\s+|\d+[.)]\s+|\([a-zA-Z0-9]+\)\s+|[a-zA-Z][.)]\s+)/;
const HEADING_PREFIX_RE = /^(?:section|annex|annexure|appendix|schedule|notice|public notice|circular|chapter|अधिसूचना|सूचना)\b/i;
const NOTE_SYMBOL_RE = /^([*†‡§]+)\s*(.*)$/;
const NOTE_PREFIX_RE = /^(?:\((\w+)\)|(\d+)[.)])\s+(.+)$/;
const SUPER_MAP: Record<string, string> = { '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁰': '0' };
const DIGIT_RE = /[\d\u0966-\u096F]/;
const LATIN_LETTER_RE = /[A-Za-z]/;

const centerY = (b: PageBox): number => b[1] + b[3] / 2;
const lineText = (l: ReadLine): string => (l.text !== null ? l.text.trim() : GAP_MARK);
const normFurniture = (text: string): string =>
  text.toLowerCase().replace(/[\d\u0966-\u096F]+/g, '#').replace(/\s+/g, ' ').trim();

const median = (xs: readonly number[]): number => {
  if (xs.length === 0) return 0.03;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
};

const sameVisualRow = (a: PageBox, b: PageBox): boolean => {
  const minH = Math.min(Math.max(0.001, a[3]), Math.max(0.001, b[3]));
  return yOverlap(a, b) >= 0.4 || Math.abs(centerY(a) - centerY(b)) <= 0.5 * minH;
};

/** Groups lines into visual rows using a tolerance relative to line height, independent of input order. */
export function groupRows(lines: readonly ReadLine[]): ReadLine[][] {
  const sorted = [...lines].sort((a, b) => centerY(a.box) - centerY(b.box) || a.box[0] - b.box[0]);
  const rows: ReadLine[][] = [];
  for (const line of sorted) {
    let best: ReadLine[] | null = null;
    let bestDist = Infinity;
    for (const row of rows) {
      const ref = row[0]!.box;
      if (sameVisualRow(ref, line.box)) {
        const d = Math.abs(centerY(ref) - centerY(line.box));
        if (d < bestDist) { bestDist = d; best = row; }
      }
    }
    if (best) best.push(line);
    else rows.push([line]);
  }
  for (const row of rows) row.sort((a, b) => a.box[0] - b.box[0]);
  rows.sort((a, b) => Math.min(...a.map((l) => l.box[1])) - Math.min(...b.map((l) => l.box[1])));
  return rows;
}

/** Finds short edge text repeated at roughly the same place on at least 3 pages and more than half the document. */
function findFurniture(pages: readonly ReadPage[]): Set<LineRef> {
  const out = new Set<LineRef>();
  if (pages.length < 3) return out;
  const need = Math.max(3, Math.floor(pages.length / 2) + 1);
  const buckets: { norm: string; y: number; hits: { pageIdx: number; id: LineRef }[] }[] = [];

  for (let pi = 0; pi < pages.length; pi += 1) {
    for (const line of pages[pi]!.lines) {
      if (line.text === null) continue;
      // Only short lines inside the top or bottom 12% can be page furniture.
      const inEdgeBand = line.box[1] <= 0.12 || line.box[1] + line.box[3] >= 0.88;
      if (!inEdgeBand || wordCount(line.text) > 12) continue;
      const norm = normFurniture(line.text);
      if (!norm) continue;
      let bucket = buckets.find((b) => b.norm === norm && Math.abs(b.y - line.box[1]) <= 0.05);
      if (!bucket) {
        bucket = { norm, y: line.box[1], hits: [] };
        buckets.push(bucket);
      }
      bucket.hits.push({ pageIdx: pi, id: line.id });
    }
  }
  for (const b of buckets) {
    const uniquePages = new Set(b.hits.map((h) => h.pageIdx));
    if (uniquePages.size >= need) for (const h of b.hits) out.add(h.id);
  }
  return out;
}

interface Segment { line: ReadLine; text: string; box: PageBox }

/** Splits a single OCR line into horizontal segments when word boxes contain a wide gap. */
function splitLineSegments(line: ReadLine, gapThreshold: number): Segment[] {
  if (line.text === null || line.words.length < 2) {
    return [{ line, text: lineText(line), box: line.box }];
  }
  const words = [...line.words].sort((a, b) => a.box[0] - b.box[0]);
  const groups: RawWord[][] = [[words[0]!]];
  for (let i = 1; i < words.length; i += 1) {
    const prev = words[i - 1]!, cur = words[i]!;
    if (cur.box[0] - (prev.box[0] + prev.box[2]) >= gapThreshold) groups.push([cur]);
    else groups.at(-1)!.push(cur);
  }
  if (groups.length === 1) return [{ line, text: lineText(line), box: line.box }];
  return groups.map((g) => ({
    line,
    text: g.map((w) => w.text).join(' '),
    box: mergeAll(g.map((w) => w.box)) ?? line.box,
  }));
}

function rowSegments(row: readonly ReadLine[], gapThreshold: number): Segment[] {
  const segs: Segment[] = [];
  for (const l of row) segs.push(...splitLineSegments(l, gapThreshold));
  segs.sort((a, b) => a.box[0] - b.box[0]);
  return segs;
}

const wordCount = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;

/** Distinguishes a genuine multi-row table from two-column prose. */
function looksLikeTable(segRows: readonly Segment[][]): boolean {
  const multi = segRows.filter((r) => r.length >= 2);
  if (multi.length < 2) return false;
  const maxCols = Math.max(...multi.map((r) => r.length));
  if (maxCols >= 3) return true;
  // Two-column rows split out of a single OCR line via word boxes are usually tables.
  const sameLineSplit = multi.filter((r) => new Set(r.map((s) => s.line.id)).size < r.length).length;
  if (sameLineSplit >= 2) return true;
  // Check numeric/value content or short cells typical of tables rather than wrapping prose columns.
  const allCells = multi.flat();
  const hasDigits = allCells.some((c) => DIGIT_RE.test(c.text));
  const avgWords = allCells.reduce((sum, c) => sum + wordCount(c.text), 0) / allCells.length;
  if (hasDigits && avgWords <= 4) return true;
  return avgWords <= 2.2;
}

interface ColInterval { left: number; right: number; center: number }

function clusterColumns(segRows: readonly Segment[][]): ColInterval[] {
  // Build candidate intervals from the modal multi-column row count so one shifted row doesn't merge columns.
  const counts = new Map<number, number>();
  for (const r of segRows) if (r.length >= 2) counts.set(r.length, (counts.get(r.length) ?? 0) + 1);
  let targetCols = 2, bestCount = -1;
  for (const [cols, cnt] of counts) {
    if (cnt > bestCount || (cnt === bestCount && cols > targetCols)) { bestCount = cnt; targetCols = cols; }
  }
  const refRows = segRows.filter((r) => r.length === targetCols);
  if (refRows.length === 0) return [];
  const cols: ColInterval[] = [];
  for (let c = 0; c < targetCols; c += 1) {
    const boxes = refRows.map((r) => r[c]!.box);
    const left = median(boxes.map((b) => b[0]));
    const right = median(boxes.map((b) => b[0] + b[2]));
    cols.push({ left, right, center: (left + right) / 2 });
  }
  cols.sort((a, b) => a.left - b.left);
  return cols;
}

function buildTableBlock(rows: readonly ReadLine[][], segRows: readonly Segment[][]): Block {
  const uniqueLines: ReadLine[] = [];
  const seen = new Set<LineRef>();
  for (const row of rows) {
    for (const l of row) {
      if (!seen.has(l.id)) { seen.add(l.id); uniqueLines.push(l); }
    }
  }
  const lineIndex = new Map(uniqueLines.map((l, i) => [l.id, i]));
  const cols = clusterColumns(segRows);
  const numCols = Math.max(2, cols.length);
  let misaligned = cols.length < 2;

  const rowCells: { col: number; segs: Segment[] }[][] = [];
  for (const segs of segRows) {
    const mapped: { col: number; segs: Segment[] }[] = [];
    const usedCols = new Set<number>();
    for (const seg of segs) {
      const segLeft = seg.box[0], segRight = seg.box[0] + seg.box[2];
      const segCenter = (segLeft + segRight) / 2;
      const overlaps: number[] = [];
      for (let c = 0; c < cols.length; c += 1) {
        const col = cols[c]!;
        const colBox: PageBox = [col.left, seg.box[1], Math.max(0.001, col.right - col.left), seg.box[3]];
        if (xOverlap(seg.box, colBox) >= 0.25 || (segCenter >= col.left - 0.02 && segCenter <= col.right + 0.02)) {
          overlaps.push(c);
        }
      }
      if (overlaps.length !== 1) {
        misaligned = true;
        break;
      }
      const c = overlaps[0]!;
      const col = cols[c]!;
      const colW = Math.max(0.02, col.right - col.left);
      if (Math.abs(segLeft - col.left) > Math.max(0.06, colW * 0.6)) {
        misaligned = true;
        break;
      }
      if (usedCols.has(c)) {
        const existing = mapped.find((m) => m.col === c);
        if (existing) existing.segs.push(seg);
      } else {
        usedCols.add(c);
        mapped.push({ col: c, segs: [seg] });
      }
    }
    if (misaligned) break;
    rowCells.push(mapped);
  }

  // On a misaligned table, offer no cell values and no header.
  const cells: Cell[] = [];
  if (misaligned) {
    for (let r = 0; r < rows.length; r += 1) {
      for (let c = 0; c < numCols; c += 1) {
        cells.push({ row: r, column: c, lines: [], text: null });
      }
    }
    const text = rows.map((row) => row.map(lineText).join(' ')).join('\n');
    const id = `${uniqueLines[0]!.id}#table`;
    return {
      id,
      kind: 'table',
      lines: uniqueLines.map((l) => l.id),
      text,
      mark: null,
      table: { rows: rows.length, columns: numCols, cells, header: null, state: 'misaligned' },
    };
  }

  for (let r = 0; r < rowCells.length; r += 1) {
    const mapped = rowCells[r]!;
    for (let c = 0; c < numCols; c += 1) {
      const hit = mapped.find((m) => m.col === c);
      if (hit) {
        const lineIdxs = [...new Set(hit.segs.map((s) => lineIndex.get(s.line.id)!))];
        const txt = hit.segs.map((s) => s.text).join(' ').trim();
        cells.push({ row: r, column: c, lines: lineIdxs, text: txt || null });
      } else {
        cells.push({ row: r, column: c, lines: [], text: null });
      }
    }
  }

  const row0 = cells.filter((c) => c.row === 0).map((c) => c.text ?? '');
  const bodyHasDigits = cells.some((c) => c.row > 0 && c.text !== null && DIGIT_RE.test(c.text));
  const row0NoDigits = row0.every((t) => t.length > 0 && !DIGIT_RE.test(t));
  // A header is short words only: a long first row is data or prose, and a wrong header would put wrong names on every figure below it.
  const header = rowCells.length >= 2 && row0NoDigits && row0.every((t) => wordCount(t) <= 4) && (bodyHasDigits || row0.every((t) => wordCount(t) <= 3))
    ? row0
    : null;

  const text = rows.map((row) => row.map(lineText).join(' ')).join('\n');
  const id = `${uniqueLines[0]!.id}#table`;
  return {
    id,
    kind: 'table',
    lines: uniqueLines.map((l) => l.id),
    text,
    mark: null,
    table: { rows: rowCells.length, columns: numCols, cells, header, state: 'read' },
  };
}

/** Finds a shared vertical gutter across at least three rows to order multi-column prose column by column. */
function findColumnSplit(rows: readonly ReadLine[][]): number | null {
  const multiRows = rows.filter((r) => r.length >= 2);
  if (multiRows.length < 3) return null;
  const gaps: [number, number][] = [];
  for (const row of multiRows) {
    for (let i = 0; i < row.length - 1; i += 1) {
      const leftEnd = row[i]!.box[0] + row[i]!.box[2];
      const rightStart = row[i + 1]!.box[0];
      if (rightStart - leftEnd >= 0.03) gaps.push([leftEnd, rightStart]);
    }
  }
  let bestSplit: number | null = null, bestCount = 0;
  for (const [l, r] of gaps) {
    const mid = (l + r) / 2;
    const count = multiRows.filter((row) => row.some((line) => line.box[0] + line.box[2] <= mid + 0.01) && row.some((line) => line.box[0] >= mid - 0.01)).length;
    if (count >= 3 && count > bestCount) { bestCount = count; bestSplit = mid; }
  }
  return bestSplit;
}

const isHeading = (line: ReadLine, medianH: number): boolean => {
  if (line.text === null) return false;
  const t = line.text.trim();
  if (!t || CLOSING_RE.test(t)) return false;
  if (line.box[3] >= medianH * 1.25) return true;
  if (HEADING_PREFIX_RE.test(t) && wordCount(t) <= 8) return true;
  const letters = t.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 3 && LATIN_LETTER_RE.test(letters) && letters === letters.toUpperCase() && wordCount(t) <= 8) return true;
  return false;
};

const extractRefs = (text: string): Set<string> => {
  const refs = new Set<string>();
  for (const m of text.matchAll(/([*†‡§]+)/g)) refs.add(m[1]!);
  for (const m of text.matchAll(/([¹²³⁴⁵⁶⁷⁸⁹⁰]+)/g)) {
    const mapped = [...m[1]!].map((c) => SUPER_MAP[c] ?? '').join('');
    if (mapped) refs.add(mapped);
  }
  for (const m of text.matchAll(/\[(\d{1,2})\]/g)) refs.add(m[1]!);
  for (const m of text.matchAll(/\(([a-zA-Z0-9]{1,2})\)/g)) refs.add(`(${m[1]!})`);
  for (const m of text.matchAll(/[a-zA-Z](\d{1,2})(?=[\s.,;:!?)]|$)/g)) refs.add(m[1]!);
  return refs;
};

const parseFootnoteMark = (text: string, seenRefs: ReadonlySet<string>): string | null => {
  const t = text.trim();
  const sym = NOTE_SYMBOL_RE.exec(t);
  if (sym && sym[1] && sym[2]) return sym[1];
  const pref = NOTE_PREFIX_RE.exec(t);
  if (pref) {
    if (pref[1] && seenRefs.has(`(${pref[1]})`)) return `(${pref[1]})`;
    if (pref[2] && seenRefs.has(pref[2])) return pref[2];
  }
  return null;
};

const isCoveredGap = (g: Gap): boolean => g.why === 'covered';

function joinLinesWithGaps(lines: readonly ReadLine[], gaps: readonly Gap[]): string {
  const parts: string[] = [];
  const usedGaps = new Set<Gap>();
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (i > 0) {
      const prev = lines[i - 1]!;
      const bandTop = prev.box[1] + prev.box[3];
      const bandBot = line.box[1];
      const colBox: PageBox = [Math.min(prev.box[0], line.box[0]), bandTop, Math.max(prev.box[0] + prev.box[2], line.box[0] + line.box[2]) - Math.min(prev.box[0], line.box[0]), Math.max(0.001, bandBot - bandTop)];
      for (const g of gaps) {
        if (usedGaps.has(g) || !isCoveredGap(g)) continue;
        if (g.box[1] < bandBot + 0.01 && g.box[1] + g.box[3] > bandTop - 0.01 && xOverlap(g.box, colBox) > 0.1) {
          parts.push(GAP_MARK);
          usedGaps.add(g);
        }
      }
    }
    parts.push(lineText(line));
    // Also mark a covered gap inside the line's own vertical span (e.g. a hole flanked left and right).
    for (const g of gaps) {
      if (usedGaps.has(g) || !isCoveredGap(g)) continue;
      if (yOverlap(g.box, line.box) >= 0.4 && xOverlap(g.box, line.box) > 0.05) {
        parts.push(GAP_MARK);
        usedGaps.add(g);
      }
    }
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

interface TaggedBlock { block: Block; pageIdx: number; colIdx: number }

function layoutSinglePage(page: ReadPage, pageIdx: number, furniture: ReadonlySet<LineRef>, medianH: number, seenRefs: Set<string>): TaggedBlock[] {
  const furnLines = page.lines.filter((l) => furniture.has(l.id));
  const bodyLines = page.lines.filter((l) => !furniture.has(l.id));
  const rows = groupRows(bodyLines);
  const gapThreshold = Math.max(0.04, medianH * 2.2);
  const segRows = rows.map((r) => rowSegments(r, gapThreshold));

  const tagged: TaggedBlock[] = [];
  const lineBoxById = new Map(page.lines.map((l) => [l.id, l.box]));

  const pushFurn = () => {
    for (const fl of [...furnLines].sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0])) {
      tagged.push({
        block: { id: `${fl.id}#page-furniture`, kind: 'page-furniture', lines: [fl.id], text: lineText(fl), mark: null, table: null },
        pageIdx,
        colIdx: -1,
      });
    }
  };

  // Detect contiguous table runs first; any remaining multi-column prose run is ordered column by column.
  const isTableRow = new Array<boolean>(rows.length).fill(false);
  for (let i = 0; i < rows.length;) {
    if (segRows[i]!.length >= 2) {
      let end = i + 1;
      while (end < rows.length && segRows[end]!.length >= 2) end += 1;
      if (looksLikeTable(segRows.slice(i, end))) {
        for (let k = i; k < end; k += 1) isTableRow[k] = true;
      }
      i = end;
    } else {
      i += 1;
    }
  }

  const emitColumnLines = (ordered: ReadLine[], colIdx: number) => {
    let i = 0;
    const edge = Math.max(0, ...ordered.map((l) => l.box[0] + l.box[2])), widest = Math.max(0, ...ordered.map((l) => l.box[2]));
    /** A title, or the last line of a paragraph: it stops well before the edge, and what follows starts like something new. A limit is never cut off from its rule. */
    const endsShort = (a: ReadLine, b: ReadLine) => widest > 0.4 && a.box[0] + a.box[2] < edge - 0.12 && a.box[2] < widest * 0.75 && b.text !== null && /^[\p{Lu}\p{Script=Devanagari}]/u.test(b.text.trim())
      && !/^(?:except|unless|provided|if|subject|but|however|and|or|only|सिवाय|यदि|अगर|जब तक|बशर्ते|लेकिन|परंतु|किंतु|और|या|केवल|नहीं)/iu.test(b.text.trim());
    while (i < ordered.length) {
      const line = ordered[i]!;
      const txt = lineText(line);
      const noteMark = line.text !== null ? parseFootnoteMark(line.text, seenRefs) : null;
      if (noteMark) {
        tagged.push({ block: { id: `${line.id}#footnote`, kind: 'footnote', lines: [line.id], text: txt, mark: noteMark, table: null }, pageIdx, colIdx });
        i += 1;
        continue;
      }
      if (isHeading(line, medianH)) {
        if (line.text !== null) for (const r of extractRefs(line.text)) seenRefs.add(r);
        tagged.push({ block: { id: `${line.id}#heading`, kind: 'heading', lines: [line.id], text: txt, mark: null, table: null }, pageIdx, colIdx });
        i += 1;
        continue;
      }
      if (line.text !== null && LIST_RE.test(line.text.trim())) {
        for (const r of extractRefs(line.text)) seenRefs.add(r);
        tagged.push({ block: { id: `${line.id}#list-item`, kind: 'list-item', lines: [line.id], text: txt, mark: null, table: null }, pageIdx, colIdx });
        i += 1;
        continue;
      }
      // Group consecutive body/unread lines into one paragraph unless separated by a large gap or closing sentence break.
      const para: ReadLine[] = [line];
      if (line.text !== null) for (const r of extractRefs(line.text)) seenRefs.add(r);
      i += 1;
      while (i < ordered.length) {
        const next = ordered[i]!;
        const prev = para.at(-1)!;
        const vGap = next.box[1] - (prev.box[1] + prev.box[3]);
        if (vGap > medianH * 1.8 || endsShort(prev, next)) break;
        if (next.text !== null && (parseFootnoteMark(next.text, seenRefs) || isHeading(next, medianH) || LIST_RE.test(next.text.trim()))) break;
        if (prev.text !== null && CLOSING_RE.test(prev.text.trim()) && vGap > medianH * 0.9) break;
        para.push(next);
        if (next.text !== null) for (const r of extractRefs(next.text)) seenRefs.add(r);
        i += 1;
      }
      const id = `${para[0]!.id}#paragraph`;
      const relevantGaps = page.gaps.filter((g) => {
        if (!isCoveredGap(g)) return false;
        const pBox = mergeAll(para.map((l) => lineBoxById.get(l.id)!))!;
        return g.box[1] < pBox[1] + pBox[3] + 0.01 && g.box[1] + g.box[3] > pBox[1] - 0.01 && xOverlap(g.box, pBox) > 0.05;
      });
      tagged.push({
        block: { id, kind: 'paragraph', lines: para.map((l) => l.id), text: joinLinesWithGaps(para, relevantGaps), mark: null, table: null },
        pageIdx,
        colIdx,
      });
    }
  };

  pushFurn();
  let r = 0;
  let nextCol = 0;
  while (r < rows.length) {
    if (isTableRow[r]) {
      let end = r + 1;
      while (end < rows.length && isTableRow[end]) end += 1;
      tagged.push({ block: buildTableBlock(rows.slice(r, end), segRows.slice(r, end)), pageIdx, colIdx: nextCol });
      nextCol += 1;
      r = end;
      continue;
    }
    let end = r + 1;
    while (end < rows.length && !isTableRow[end]) end += 1;
    const region = rows.slice(r, end);
    const split = findColumnSplit(region);
    const inOrder = (a: ReadLine, b: ReadLine) => a.box[1] - b.box[1] || a.box[0] - b.box[0];
    // A line that runs across the gutter belongs to neither column. The columns above it end there, as below a letterhead.
    const crosses = (row: readonly ReadLine[]) => split === null || row.some((l) => l.box[0] < split - 0.03 && l.box[0] + l.box[2] > split + 0.03);
    // Short lines go with the full-width text around them, unless there really is something on both sides.
    const wide = region.map(crosses);
    let k = 0;
    while (k < region.length) {
      let stop = k + 1;
      if (wide[k]) {
        while (stop < region.length && (wide[stop] || !region.slice(stop, region.length).some((row, n) => row.length > 1 && !region.slice(stop, stop + n).some(crosses)))) stop += 1;
        emitColumnLines(region.slice(k, stop).flat().sort(inOrder), nextCol);
        nextCol += 1;
      } else {
        while (stop < region.length && !wide[stop]) stop += 1;
        const part = region.slice(k, stop).flat(), at = split ?? 1;
        emitColumnLines(part.filter((l) => l.box[0] + l.box[2] / 2 < at).sort(inOrder), nextCol);
        emitColumnLines(part.filter((l) => l.box[0] + l.box[2] / 2 >= at).sort(inOrder), nextCol + 1);
        nextCol += 2;
      }
      k = stop;
    }
    r = end;
  }

  return tagged;
}

function taggedLayout(pages: readonly ReadPage[]): TaggedBlock[] {
  const furniture = findFurniture(pages);
  const allHeights = pages.flatMap((p) => p.lines.map((l) => l.box[3]).filter((h) => h > 0));
  const medianH = median(allHeights);
  const seenRefs = new Set<string>();
  const raw: TaggedBlock[] = [];
  for (let pi = 0; pi < pages.length; pi += 1) {
    raw.push(...layoutSinglePage(pages[pi]!, pi, furniture, medianH, seenRefs));
  }
  return raw;
}

/** Keeps the page and column boundaries used by the layout pass. */
export function layoutSections(pages: readonly ReadPage[]): { page: number; blocks: Block[] }[] {
  const sections: { page: number; column: number; blocks: Block[] }[] = [];
  for (const { block, pageIdx, colIdx } of taggedLayout(pages)) {
    const last = sections.at(-1);
    if (last?.page === pageIdx + 1 && last.column === colIdx) last.blocks.push(block);
    else sections.push({ page: pageIdx + 1, column: colIdx, blocks: [block] });
  }
  return sections.map(({ page, blocks }) => ({ page, blocks }));
}

/** Lays out pages in the user's page order and joins paragraphs only across a column or page break. */
export function layout(pages: readonly ReadPage[]): Block[] {
  // Merge a paragraph without closing punctuation only into the next column or next page, skipping furniture and footnotes.
  const out: TaggedBlock[] = [];
  for (const item of taggedLayout(pages)) {
    if (item.block.kind === 'paragraph') {
      let prevIdx = out.length - 1;
      while (prevIdx >= 0 && (out[prevIdx]!.block.kind === 'page-furniture' || out[prevIdx]!.block.kind === 'footnote')) {
        prevIdx -= 1;
      }
      const prev = prevIdx >= 0 ? out[prevIdx]! : null;
      const crossBreak = prev !== null && (prev.pageIdx !== item.pageIdx || prev.colIdx !== item.colIdx);
      if (prev && crossBreak && prev.block.kind === 'paragraph' && !CLOSING_RE.test(prev.block.text.trim()) && !prev.block.text.endsWith(GAP_MARK)) {
        out[prevIdx] = {
          ...prev,
          block: {
            ...prev.block,
            lines: [...prev.block.lines, ...item.block.lines],
            text: `${prev.block.text} ${item.block.text}`.replace(/\s+/g, ' ').trim(),
          },
        };
        continue;
      }
    }
    out.push(item);
  }
  return out.map((t) => t.block);
}

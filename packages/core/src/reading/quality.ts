/**
 * Judges whether a drawn page is good enough to trust, marks words cut by an edge, and records areas that look covered.
 * Provisional limits live in PAGE_LIMITS and are frozen in Task 16.
 */
import type { Doubt, Gap, PageBox, PageMeasures, ReadLine, ReadPage } from './page.ts';

/** Provisional page quality limits; tuned on development papers and frozen in Task 16. */
export const PAGE_LIMITS = {
  minSharpness: 0.35,   // below this the page is blurred
  maxGlare: 0.08,       // share of blown-out page area above which glare hides text
  maxDark: 0.25,        // share of too-dark page area above which text is lost
  minTextHeight: 16,    // drawn pixels; ML Kit needs at least 16 px letters
  edgeMargin: 0.005,    // fraction of page width/height counted as touching an edge
  edgeStrip: 0.02,      // thickness of the Gap box added along a touched edge
  coverMaxLight: 0.45,  // tile brightness below this is not paper-coloured
  coverMinTiles: 2,     // minimum connected dark tiles to count as a covered block
  coverMinWidth: 0.08,  // minimum interior empty width inside a paragraph
  coverMinHeight: 0.04, // minimum interior empty height inside a paragraph
} as const;

export type PageProblem = 'blurred' | 'glare' | 'too-dark' | 'text-too-small' | 'cut-off' | 'covered' | 'no-text';
export interface PageVerdict { problems: PageProblem[]; where: PageBox | null }

type Side = 'left' | 'top' | 'right' | 'bottom';

const DIGIT_RE = /\d/;
const hasDigit = (s: string): boolean => DIGIT_RE.test(s.replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966)));

const touchedSides = (b: PageBox): Side[] => {
  const eps = PAGE_LIMITS.edgeMargin;
  const sides: Side[] = [];
  if (b[0] <= eps) sides.push('left');
  if (b[1] <= eps) sides.push('top');
  if (b[0] + b[2] >= 1 - eps) sides.push('right');
  if (b[1] + b[3] >= 1 - eps) sides.push('bottom');
  return sides;
};

const edgeStripBox = (side: Side): PageBox => {
  const t = PAGE_LIMITS.edgeStrip;
  if (side === 'left') return [0, 0, t, 1];
  if (side === 'top') return [0, 0, 1, t];
  if (side === 'right') return [1 - t, 0, t, 1];
  return [0, 1 - t, 1, t];
};

const boxesOverlap = (a: PageBox, b: PageBox): boolean =>
  a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

const sameBox = (a: PageBox | null, b: PageBox | null): boolean =>
  a === b || (a !== null && b !== null && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]);

const unionBox = (a: PageBox, b: PageBox): PageBox => {
  const left = Math.min(a[0], b[0]), top = Math.min(a[1], b[1]);
  return [left, top, Math.max(a[0] + a[2], b[0] + b[2]) - left, Math.max(a[1] + a[3], b[1] + b[3]) - top];
};

const mergeAll = (boxes: readonly PageBox[]): PageBox | null => {
  let out: PageBox | null = null;
  for (const b of boxes) out = out ? unionBox(out, b) : b;
  return out;
};

const pushDoubt = (doubts: { kind: Doubt; at: PageBox | null }[], kind: Doubt, at: PageBox): void => {
  if (!doubts.some((d) => d.kind === kind && sameBox(d.at, at))) doubts.push({ kind, at });
};

const hasGap = (gaps: readonly Gap[], why: Gap['why'], box: PageBox): boolean =>
  gaps.some((g) => g.why === why && sameBox(g.box, box));

const overlapArea = (a: PageBox, b: PageBox): number =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));

const area = (b: PageBox): number => Math.max(0, b[2]) * Math.max(0, b[3]);

/** Connected dark tiles with no OCR text over them become one covered gap each. */
function darkTileGaps(page: ReadPage, m: PageMeasures): Gap[] {
  const { columns, rows, light } = m.tiles;
  if (columns <= 0 || rows <= 0 || light.length < columns * rows) return [];
  const tw = 1 / columns, th = 1 / rows;
  const textBoxes: PageBox[] = [];
  for (const l of page.lines) {
    if (l.words.length > 0) for (const w of l.words) textBoxes.push(w.box);
    else if (l.text !== null && l.text.trim().length > 0) textBoxes.push(l.box);
  }
  const tileBox = (r: number, c: number): PageBox => [c * tw, r * th, tw, th];
  const isCandidate = (r: number, c: number): boolean => {
    const val = light[r * columns + c];
    if (val === undefined || val >= PAGE_LIMITS.coverMaxLight) return false;
    const box = tileBox(r, c);
    return !textBoxes.some((tb) => boxesOverlap(tb, box));
  };

  const visited = new Uint8Array(columns * rows);
  const gaps: Gap[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < columns; c += 1) {
      const start = r * columns + c;
      if (visited[start] || !isCandidate(r, c)) continue;
      const queue: [number, number][] = [[r, c]];
      visited[start] = 1;
      let count = 0;
      let box: PageBox = tileBox(r, c);
      while (queue.length > 0) {
        const [cr, cc] = queue.pop()!;
        count += 1;
        box = unionBox(box, tileBox(cr, cc));
        for (const [nr, nc] of [[cr - 1, cc], [cr + 1, cc], [cr, cc - 1], [cr, cc + 1]] as const) {
          if (nr < 0 || nr >= rows || nc < 0 || nc >= columns) continue;
          const idx = nr * columns + nc;
          if (visited[idx] || !isCandidate(nr, nc)) continue;
          visited[idx] = 1;
          queue.push([nr, nc]);
        }
      }
      if (count >= PAGE_LIMITS.coverMinTiles) gaps.push({ box, why: 'covered' });
    }
  }
  return gaps;
}

/** An empty rectangle flanked left and right inside a paragraph, with full lines above and below, looks covered. */
function paragraphHoleGaps(page: ReadPage): Gap[] {
  const readable = page.lines.filter((l) => l.text !== null).sort((a, b) => a.box[1] - b.box[1]);
  const segs: { left: number; right: number; top: number; bottom: number }[] = [];
  for (const line of readable) {
    if (line.words.length < 2) continue;
    const words = [...line.words].sort((a, b) => a.box[0] - b.box[0]);
    for (let i = 0; i < words.length - 1; i += 1) {
      const a = words[i]!.box, b = words[i + 1]!.box;
      const left = a[0] + a[2], right = b[0];
      if (right - left >= PAGE_LIMITS.coverMinWidth) {
        segs.push({ left, right, top: line.box[1], bottom: line.box[1] + line.box[3] });
      }
    }
  }

  const merged: { left: number; right: number; top: number; bottom: number }[] = [];
  for (const s of segs) {
    const match = merged.find((m) => {
      const ov = Math.min(m.right, s.right) - Math.max(m.left, s.left);
      const minW = Math.min(m.right - m.left, s.right - s.left);
      return minW > 0 && ov / minW >= 0.5 && s.top - m.bottom <= 0.05 && s.bottom >= m.top;
    });
    if (match) {
      match.left = Math.max(match.left, s.left);
      match.right = Math.min(match.right, s.right);
      match.top = Math.min(match.top, s.top);
      match.bottom = Math.max(match.bottom, s.bottom);
    } else {
      merged.push({ ...s });
    }
  }

  const gaps: Gap[] = [];
  for (const h of merged) {
    const w = h.right - h.left, ht = h.bottom - h.top;
    if (w < PAGE_LIMITS.coverMinWidth || ht < PAGE_LIMITS.coverMinHeight) continue;
    const spansAbove = readable.some((l) => l.box[1] + l.box[3] <= h.top + 0.01 && l.box[0] < h.left && l.box[0] + l.box[2] > h.right);
    const spansBelow = readable.some((l) => l.box[1] >= h.bottom - 0.01 && l.box[0] < h.left && l.box[0] + l.box[2] > h.right);
    if (spansAbove && spansBelow) gaps.push({ box: [h.left, h.top, w, ht], why: 'covered' });
  }
  return gaps;
}

function findCoveredGaps(page: ReadPage, m: PageMeasures): Gap[] {
  const dark = darkTileGaps(page, m);
  const holes = paragraphHoleGaps(page).filter((h) => !dark.some((d) => {
    const a = area(h.box);
    return a > 0 && overlapArea(d.box, h.box) / a > 0.5;
  }));
  return [...dark, ...holes];
}

/** Marks what touches the edge, and adds a gap where something seems to be hidden. Never mutates input. */
export function markMissing(page: ReadPage, m: PageMeasures): ReadPage {
  const edgeSides = new Set<Side>();
  const lines: ReadLine[] = page.lines.map((line) => {
    const doubts = line.doubts.map((d) => ({ ...d }));
    const words = line.words.map((w) => ({ ...w }));
    const readings = line.readings.map((r) => ({ ...r }));
    let state = line.state;
    let text = line.text;

    const cutWords = words.filter((w) => touchedSides(w.box).length > 0);
    for (const w of cutWords) {
      for (const s of touchedSides(w.box)) edgeSides.add(s);
      pushDoubt(doubts, 'cut-off', w.box);
    }

    const lineSides = touchedSides(line.box);
    for (const s of lineSides) edgeSides.add(s);

    if (cutWords.length > 0) {
      if (state !== 'unread') {
        if (cutWords.some((w) => hasDigit(w.text))) {
          state = 'unread';
          text = null;
        } else {
          state = 'uncertain';
        }
      }
    } else if (lineSides.length > 0) {
      pushDoubt(doubts, 'cut-off', line.box);
      if (state !== 'unread') {
        if (words.length === 0 && text !== null && hasDigit(text)) {
          state = 'unread';
          text = null;
        } else {
          state = 'uncertain';
        }
      }
    }

    return { ...line, words, doubts, readings, state, text };
  });

  const gaps: Gap[] = page.gaps.map((g) => ({ ...g }));
  for (const side of edgeSides) {
    const box = edgeStripBox(side);
    if (!hasGap(gaps, 'edge', box)) gaps.push({ box, why: 'edge' });
  }
  const nextPage: ReadPage = { ...page, lines, gaps };
  for (const g of findCoveredGaps(nextPage, m)) {
    if (!hasGap(gaps, g.why, g.box)) gaps.push(g);
  }
  return nextPage;
}

export function judgePage(m: PageMeasures, page: ReadPage): PageVerdict {
  const problems: PageProblem[] = [];
  const whereBoxes: PageBox[] = [];

  if (m.sharpness < PAGE_LIMITS.minSharpness) problems.push('blurred');
  if (m.glare > PAGE_LIMITS.maxGlare) problems.push('glare');
  if (m.dark > PAGE_LIMITS.maxDark) problems.push('too-dark');
  if (m.textHeight !== null && m.textHeight < PAGE_LIMITS.minTextHeight) problems.push('text-too-small');

  const cutBoxes: PageBox[] = [];
  for (const l of page.lines) {
    for (const d of l.doubts) if (d.kind === 'cut-off' && d.at) cutBoxes.push(d.at);
    if (touchedSides(l.box).length > 0) cutBoxes.push(l.box);
    for (const w of l.words) if (touchedSides(w.box).length > 0) cutBoxes.push(w.box);
  }
  for (const g of page.gaps) if (g.why === 'edge') cutBoxes.push(g.box);
  if (cutBoxes.length > 0) {
    problems.push('cut-off');
    whereBoxes.push(...cutBoxes);
  }

  const coveredBoxes = [
    ...page.gaps.filter((g) => g.why === 'covered').map((g) => g.box),
    ...findCoveredGaps(page, m).map((g) => g.box),
  ];
  if (coveredBoxes.length > 0) {
    problems.push('covered');
    whereBoxes.push(...coveredBoxes);
  }

  if (page.lines.length === 0) problems.push('no-text');

  return { problems, where: mergeAll(whereBoxes) };
}

/** failed counts retakes of the same page. */
export function nextStep(v: PageVerdict, failed: number, from: 'camera' | 'file'): 'accept' | 'retake' | 'manual-entry' {
  if (v.problems.length === 0) return 'accept';
  if (from === 'file') return 'manual-entry';
  return failed < 2 ? 'retake' : 'manual-entry';
}

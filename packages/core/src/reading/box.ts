/** Shared box geometry helpers for reading modules (internal, not re-exported from index.ts). */
import type { PageBox } from './page.ts';

export const area = (b: PageBox): number => Math.max(0, b[2]) * Math.max(0, b[3]);

export const overlapArea = (a: PageBox, b: PageBox): number =>
  Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));

export const boxesOverlap = (a: PageBox, b: PageBox): boolean =>
  a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

export const sameBox = (a: PageBox | null, b: PageBox | null): boolean =>
  a === b || (a !== null && b !== null && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]);

export const iou = (a: PageBox, b: PageBox): number => {
  const o = overlapArea(a, b), u = area(a) + area(b) - o;
  return u > 0 ? o / u : 0;
};

export const yOverlap = (a: PageBox, b: PageBox): number => {
  const o = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const h = Math.min(Math.max(0, a[3]), Math.max(0, b[3]));
  return h > 0 ? o / h : 0;
};

export const xOverlap = (a: PageBox, b: PageBox): number => {
  const o = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]));
  const w = Math.min(Math.max(0, a[2]), Math.max(0, b[2]));
  return w > 0 ? o / w : 0;
};

export const unionBox = (a: PageBox, b: PageBox): PageBox => {
  const left = Math.min(a[0], b[0]), top = Math.min(a[1], b[1]);
  return [left, top, Math.max(a[0] + a[2], b[0] + b[2]) - left, Math.max(a[1] + a[3], b[1] + b[3]) - top];
};

export const mergeBoxes = (boxes: readonly (PageBox | null)[], fallback: PageBox | null): PageBox | null => {
  let out: PageBox | null = null;
  for (const b of boxes) if (b) out = out ? unionBox(out, b) : b;
  return out ?? fallback;
};

export const mergeAll = (boxes: readonly PageBox[]): PageBox | null => {
  let out: PageBox | null = null;
  for (const b of boxes) out = out ? unionBox(out, b) : b;
  return out;
};

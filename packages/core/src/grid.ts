/** Compares two pictures reduced to small grids of brightness values from 0 to 255. */

export interface GridRegion { name: string; x: number; y: number; w: number; h: number; cols: number; rows: number }

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

export function isBlank(grid: number[]): boolean {
  return grid.length === 0 || Math.max(...grid) - Math.min(...grid) < 12;
}

/** Correlation from -1 to 1. A flat picture never matches anything. */
export function similarity(a: number[], b: number[]): number {
  if (a.length !== b.length || isBlank(a) || isBlank(b)) return 0;
  const ma = mean(a), mb = mean(b);
  let ab = 0, aa = 0, bb = 0;
  a.forEach((v, i) => { const x = v - ma, y = (b[i] ?? 0) - mb; ab += x * y; aa += x * x; bb += y * y; });
  return ab / Math.sqrt(aa * bb);
}

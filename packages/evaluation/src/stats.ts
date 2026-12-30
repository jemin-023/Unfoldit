/** The few statistics that chapter 17 asks for. Exact where that is possible, and with a fixed seed where it is not. */

const LOG = [0, 0];
function logFactorial(n: number): number { for (let i = LOG.length; i <= n; i++) LOG[i] = LOG[i - 1]! + Math.log(i); return LOG[n]!; }
/** The chance of at most k events in n tries. */
export function atMost(k: number, n: number, p: number): number {
  if (k >= n) return 1;
  if (k < 0) return 0;
  if (p <= 0) return 1;
  if (p >= 1) return 0;
  let sum = 0;
  for (let i = 0; i <= k; i++) sum += Math.exp(logFactorial(n) - logFactorial(i) - logFactorial(n - i) + i * Math.log(p) + (n - i) * Math.log1p(-p));
  return Math.min(1, sum);
}
function solve(f: (p: number) => number): number { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }
const whole = (k: number, n: number) => { if (!Number.isInteger(k) || !Number.isInteger(n) || k < 0 || n < 1 || k > n) throw new RangeError(`not a count: ${k} of ${n}`); };

/** What the true share may still be after k events in n independent tries, one-sided 95%. Shared templates make it too low. */
export function upperBound(k: number, n: number, alpha = 0.05): number { whole(k, n); return k === n ? 1 : solve((p) => atMost(k, n, p) - alpha); }
/** The exact 95% interval of a share (Clopper and Pearson). */
export function interval(k: number, n: number, alpha = 0.05): [number, number] {
  whole(k, n);
  return [k === 0 ? 0 : solve((p) => alpha / 2 - (1 - atMost(k - 1, n, p))), k === n ? 1 : solve((p) => atMost(k, n, p) - alpha / 2)];
}
export function median(xs: readonly number[]): number {
  if (!xs.length) throw new RangeError('no values');
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}
/** The same numbers on every computer for the same seed (mulberry32). */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle<T>(xs: readonly T[], next: () => number): T[] { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; }

/** Draws whole families with replacement, and gives the 95% range of what `of` says about them. */
export function byFamily<T>(families: readonly T[], of: (drawn: readonly T[]) => number, seed: number, samples: number): [number, number] {
  if (!families.length) throw new RangeError('no families');
  const next = random(seed), values: number[] = [];
  for (let s = 0; s < samples; s++) values.push(of(families.map(() => families[Math.floor(next() * families.length)]!)));
  values.sort((a, b) => a - b);
  return [values[Math.floor(samples * 0.025)]!, values[Math.min(samples - 1, Math.ceil(samples * 0.975) - 1)]!];
}
/** Agreement of two graders beyond chance (Cohen). Null when chance alone already agrees on everything. */
export function kappa(pairs: readonly (readonly [boolean, boolean])[]): number | null {
  if (!pairs.length) return null;
  const n = pairs.length, same = pairs.filter(([a, b]) => a === b).length / n, a = pairs.filter(([x]) => x).length / n, b = pairs.filter(([, y]) => y).length / n;
  const chance = a * b + (1 - a) * (1 - b);
  return chance === 1 ? null : (same - chance) / (1 - chance);
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { atMost, byFamily, interval, kappa, median, random, shuffle, upperBound } from '../src/index.ts';

const near = (a: number, b: number, d = 5e-5) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
test('no failure in 300 and in 30 tries: the two numbers of chapter 17', () => {
  assert.equal((upperBound(0, 300) * 100).toFixed(3), '0.994');
  assert.equal((upperBound(0, 30) * 100).toFixed(2), '9.50');
  near(upperBound(0, 20), 1 - 0.05 ** (1 / 20), 1e-9); assert.equal(upperBound(4, 4), 1);
});
test('exact intervals, compared with published tables', () => {
  const [a, b] = interval(10, 20); near(a, 0.2720); near(b, 0.7280);
  const [c, d] = interval(0, 10); assert.equal(c, 0); near(d, 0.3085);
  const [e, f] = interval(20, 20); near(e, 0.8316); assert.equal(f, 1);
  near(atMost(2, 5, 0.5), 0.5, 1e-12); near(atMost(1, 3, 1 / 3), 20 / 27, 1e-12);
  for (const [k, n] of [[-1, 5], [6, 5], [0, 0], [1.5, 5]] as const) assert.throws(() => interval(k, n), RangeError);
});
test('median, and agreement beyond chance', () => {
  assert.deepEqual([median([3, 1, 2]), median([4, 1, 2, 3])], [2, 2.5]); assert.throws(() => median([]));
  const pairs = ([[true, true, 20], [true, false, 5], [false, true, 10], [false, false, 15]] as const).flatMap(([x, y, n]) => Array.from({ length: n }, () => [x, y] as const));
  near(kappa(pairs)!, 0.4, 1e-12);
  assert.equal(kappa([[true, true], [true, true]]), null); assert.equal(kappa([]), null);
});
test('the same seed draws the same, and the range is about right', () => {
  const a = random(7), b = random(7), c = random(8); assert.deepEqual([a(), a(), a()], [b(), b(), b()]); assert.notEqual(random(7)(), c());
  const xs = Array.from({ length: 100 }, (_, i) => (i < 30 ? 1 : 0)), mean = (l: readonly number[]) => l.reduce<number>((x, y) => x + y, 0) / l.length;
  const r = byFamily(xs, mean, 1, 4000); assert.deepEqual(r, byFamily(xs, mean, 1, 4000)); near(r[0], 0.21, 0.02); near(r[1], 0.39, 0.02);
  assert.deepEqual([...shuffle([1, 2, 3, 4, 5], random(1))].sort(), [1, 2, 3, 4, 5]);
});

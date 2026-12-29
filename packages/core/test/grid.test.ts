import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBlank, similarity } from '../src/index.ts';

test('identical and slightly brighter pictures match', () => {
  const a = [0, 50, 200, 255, 10, 90];
  assert.ok(similarity(a, a) > 0.999);
  assert.ok(similarity(a, a.map((v) => v * 0.9 + 5)) > 0.99);
});
test('blank, solid or differently sized pictures never match', () => {
  assert.equal(isBlank([240, 241, 240]), true);
  assert.equal(similarity([40, 40, 40], [40, 40, 40]), 0);
  assert.equal(similarity([1, 200], [1, 200, 3]), 0);
  assert.equal(isBlank([]), true);
});

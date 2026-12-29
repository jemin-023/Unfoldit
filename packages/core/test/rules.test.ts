import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budget, dec, evaluate, parseDate, type Expr, type Facts, type Value } from '../src/index.ts';

const num = (t: string): Expr => ({ op: 'constant', value: { type: 'number', value: dec(t) } });
const day = (t: string): Expr => ({ op: 'constant', value: { type: 'date', value: parseDate(t)! } });
const yes: Expr = { op: 'constant', value: { type: 'boolean', value: true } };
const no: Expr = { op: 'constant', value: { type: 'boolean', value: false } };
const word = (value: string): Expr => ({ op: 'constant', value: { type: 'text', value } });
const fact = (name: string): Expr => ({ op: 'fact', name });
const known = (value: Value): Facts[string] => ({ state: 'known', value, evidence: ['e'] });
const run = (e: Expr, facts: Facts = {}, steps?: number) => evaluate(e, facts, budget(steps));
const value = (e: Expr, facts?: Facts) => { const o = run(e, facts); assert.equal(o.kind, 'value', JSON.stringify(o)); return o.kind === 'value' ? o.value.value : null; };

test('each operation gives the exact answer', () => {
  assert.equal(value({ op: 'compare', is: 'at-most', a: num('15'), b: num('15.0') }), true);
  assert.equal(value({ op: 'compare', is: 'less', a: day('2026-12-10'), b: day('2026-12-11') }), true);
  assert.equal(value({ op: 'member', item: word('a'), list: [word('b'), word('a')] }), true);
  assert.equal(value({ op: 'days-between', from: day('2026-12-20'), to: day('2027-01-04') }), '15');
  assert.equal(value({ op: 'add-days', date: day('2026-12-20'), days: num('15') }), '2027-01-04');
  assert.equal(value({ op: 'sum', items: [num('0.1'), num('0.2')] }), '0.3');
  assert.equal(value({ op: 'if', when: { op: 'not', item: no }, then: num('1'), else: num('2') }), '1');
});
test('a broken rule gives a code, never a guess', () => {
  const code = (e: unknown, steps?: number) => { const o = run(e as Expr, {}, steps); return o.kind === 'error' ? o.code : o; };
  assert.equal(code({ op: 'eval', text: '1+1' }), 'unknown-operation');
  assert.equal(code({ op: 'compare', is: 'roughly', a: num('1'), b: num('1') }), 'unknown-operation');
  assert.equal(code({ op: 'compare', is: 'less', a: num('1'), b: day('2026-12-10') }), 'wrong-type');
  assert.equal(code({ op: 'any', items: [yes, num('1')] }), 'wrong-type');
  assert.equal(code({ op: 'sum' }), 'wrong-type');
  assert.equal(code(null), 'wrong-type');
  assert.equal(code({ op: 'constant', value: { type: 'date', value: '2026-02-31' } }), 'wrong-type');
  assert.equal(code({ op: 'add-days', date: day('9999-12-31'), days: num('1') }), 'out-of-range');
  assert.equal(code(yes, 0), 'budget-spent');
  assert.equal(code({ op: 'any', items: [yes, yes, yes] }, 3), 'budget-spent');
});
test('depth 16 works and depth 17 does not', () => {
  const nest = (n: number): Expr => (n === 1 ? yes : { op: 'not', item: nest(n - 1) });
  assert.equal(run(nest(16)).kind, 'value');
  assert.deepEqual(run(nest(17)), { kind: 'error', code: 'too-deep' });
});
test('unknown is kept, and named, unless it cannot matter', () => {
  assert.equal(value({ op: 'any', items: [yes, fact('x')] }), true);
  assert.equal(value({ op: 'all', items: [no, fact('x')] }), false);
  assert.deepEqual(run({ op: 'all', items: [yes, fact('x')] }), { kind: 'unknown', facts: ['x'] });
  assert.deepEqual(run({ op: 'sum', items: [num('1'), fact('x'), fact('y'), fact('x')] }), { kind: 'unknown', facts: ['x', 'y'] });
  for (const state of ['absent', 'unread', 'unavailable', 'disputed', 'inapplicable'] as const) assert.equal(run(fact('x'), { x: { state } }).kind, 'unknown');
  assert.equal(value({ op: 'member', item: word('a'), list: [fact('x'), word('a')] }), true);
  assert.equal(run({ op: 'member', item: word('a'), list: [fact('x'), word('b')] }).kind, 'unknown');
});
test('names that JavaScript objects already have are just unknown facts', () => {
  for (const name of ['constructor', '__proto__', 'toString']) assert.deepEqual(run(fact(name)), { kind: 'unknown', facts: [name] });
});
test('the allowance is shared between calls', () => {
  const shared = budget(3);
  assert.equal(evaluate({ op: 'not', item: yes }, {}, shared).kind, 'value');
  assert.deepEqual(evaluate({ op: 'not', item: yes }, {}, shared), { kind: 'error', code: 'budget-spent' });
  assert.equal(value(fact('n'), { n: known({ type: 'number', value: dec('2') }) }), '2');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budget, dec, pickQuestion, possibleOutcomes, type Domain, type Expr, type Facts } from '../src/index.ts';

const n = (t: string): Expr => ({ op: 'constant', value: { type: 'number', value: dec(t) } });
const fact = (name: string): Expr => ({ op: 'fact', name });
const either = (more: Partial<Domain> = {}): Domain => ({ values: [{ type: 'boolean', value: true }, { type: 'boolean', value: false }], settledBy: 'user', effort: 1, sensitivity: 0, ...more });
const iff = (when: Expr, a: Expr, b: Expr): Expr => ({ op: 'if', when, then: a, else: b });
const numbers = (r: { answers: { value: unknown }[] }) => r.answers.map((a) => a.value).sort();

test('agreement, difference, missing evidence and conflict are four results', () => {
  const rule = iff(fact('a'), n('1'), n('2'));
  assert.equal(possibleOutcomes(iff(fact('a'), n('1'), n('1.0')), {}, { a: either() }, budget()).status, 'settled');
  assert.deepEqual(numbers(possibleOutcomes(rule, {}, { a: either() }, budget())), ['1', '2']);
  assert.deepEqual(possibleOutcomes(rule, {}, {}, budget()), { status: 'needs-evidence', answers: [], missing: ['a'], open: [] });
  assert.equal(possibleOutcomes(rule, { a: { state: 'disputed' } }, {}, budget()).status, 'conflict');
  assert.equal(possibleOutcomes(rule, {}, { a: either({ values: [] }) }, budget()).status, 'conflict');
  // One branch lacks evidence: the other branch must not be shown as the answer.
  assert.equal(possibleOutcomes(iff(fact('a'), n('1'), fact('page 2')), {}, { a: either() }, budget()).status, 'needs-evidence');
});
test('running out part way is never agreement', () => {
  const same = iff(fact('a'), n('1'), iff(fact('b'), n('1'), n('2')));
  const domains = { a: either(), b: either() };
  assert.equal(possibleOutcomes(same, {}, domains, budget()).status, 'split');
  let sawPartAgreement = false;
  for (let steps = 1; steps < 12; steps++) {
    const r = possibleOutcomes(same, {}, domains, budget(steps));
    if (r.status === 'not-resolved' && r.answers.length === 1) sawPartAgreement = true;
    assert.notEqual(r.status, 'settled');
  }
  assert.ok(sawPartAgreement);
  assert.deepEqual(pickQuestion({ rule: same, facts: {}, domains }, [], budget(15)), { ask: [], reason: 'not-resolved' });
});
test('a rule that is broken in one world is not resolved', () => {
  assert.equal(possibleOutcomes(iff(fact('a'), n('1'), { op: 'not', item: n('1') }), {}, { a: either() }, budget()).status, 'not-resolved');
});
test('the question that leaves the fewest answers comes first, then effort, then sensitivity', () => {
  const pick = (domains: Record<string, Domain>, r: Expr) => pickQuestion({ rule: r, facts: {}, domains }, [], budget()).ask;
  // Five answers. The easy question "r" can leave four of them, "q" at most three.
  const five = iff(fact('p'), iff(fact('q'), n('1'), n('2')), iff(fact('q'), n('3'), iff(fact('r'), n('4'), n('5'))));
  assert.deepEqual(pick({ p: either({ effort: 9 }), q: either({ effort: 8 }), r: either({ effort: 0 }) }, five), ['q']);
  const xOrY: Expr = { op: 'all', items: [{ op: 'compare', is: 'equal', a: fact('x'), b: fact('y') }] };
  const known: Facts = { y: { state: 'known', value: { type: 'boolean', value: true }, evidence: [] } };
  assert.deepEqual(pickQuestion({ rule: xOrY, facts: known, domains: { x: either(), y: either() } }, [], budget()), { ask: ['x'] });
  const twice = iff(fact('p'), iff(fact('q'), n('1'), n('2')), iff(fact('q'), n('1'), n('2')));
  assert.deepEqual(pick({ p: either({ effort: 0 }), q: either({ effort: 5 }) }, twice), ['q'], 'an easy but useless question is skipped');
  const swap = (e1: number, s1: number, e2: number, s2: number) => pick({ m: either({ effort: e1, sensitivity: s1 }), k: either({ effort: e2, sensitivity: s2 }) }, iff(fact('m'), iff(fact('k'), n('1'), n('2')), iff(fact('k'), n('2'), n('3'))));
  assert.deepEqual(swap(2, 0, 1, 5), ['k']);
  assert.deepEqual(swap(1, 0, 1, 5), ['m']);
});
test('two questions that only help together are offered as a pair', () => {
  const rule = iff({ op: 'compare', is: 'equal', a: fact('a'), b: fact('b') }, n('1'), n('2'));
  assert.deepEqual(pickQuestion({ rule, facts: {}, domains: { a: either(), b: either() } }, [], budget()), { ask: ['a', 'b'] });
});
test('"I don\'t know" keeps both answers and stops after two tries', () => {
  const problem = { rule: iff(fact('a'), n('1'), n('2')), facts: { a: { state: 'unread' } } as Facts, domains: { a: either() } };
  const asked = { fact: 'a', reply: 'dont-know' } as const;
  assert.equal(possibleOutcomes(problem.rule, problem.facts, problem.domains, budget()).answers.length, 2);
  assert.deepEqual(pickQuestion(problem, [asked], budget()), { ask: ['a'] });
  assert.deepEqual(pickQuestion(problem, [asked, asked], budget()), { ask: [], reason: 'asked-enough' });
});
test('each reason for not asking is its own reason', () => {
  const rule = iff(fact('a'), n('1'), n('2'));
  assert.deepEqual(pickQuestion({ rule, facts: {}, domains: { a: either({ settledBy: 'issuer' }) } }, [], budget()), { ask: [], reason: 'only-issuer-knows' });
  assert.deepEqual(pickQuestion({ rule: n('1'), facts: {}, domains: {} }, [], budget()), { ask: [], reason: 'answers-agree' });
  assert.deepEqual(pickQuestion({ rule, facts: {}, domains: {} }, [], budget()), { ask: [], reason: 'nothing-helps' });
});

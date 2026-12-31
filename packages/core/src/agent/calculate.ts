import { budget, evaluate, type Expr, type RuleError, type Value } from '../rules.ts';
import { cmp, dec } from '../values.ts';
import type { Fact, FactId, FieldKind } from './types.ts';

const CONSTANTS = new Set(['0', '1', '2', '12', '100']);
const OPERATIONS = ['add', 'minus', 'times', 'divide', 'percent-of', 'round', 'compare', 'days-between', 'add-days', 'add-working-days'] as const;
export type CalcOp = typeof OPERATIONS[number];
type Failure = 'shape' | 'unknown-fact' | 'mixed-units' | 'number-without-source' | 'counted-twice' | RuleError;
type Item = { value: Extract<Value, { type: 'date' | 'number' }>; kind: FieldKind; unit: string | null };
type Argument = { item: Item; origin?: Fact };
const plain = (expression: Value): Expr => ({ op: 'constant', value: expression });
const number = (value: string): Item => ({ value: { type: 'number', value: dec(value) }, kind: 'number', unit: null });
const sameUnit = (a: Item, b: Item) => a.value.type === b.value.type && a.unit === b.unit;

function calculateStep(op: CalcOp, args: Item[], places: number, spend: ReturnType<typeof budget>): Item | Failure {
  const [a, b] = args;
  if (!a || (op === 'round' ? args.length !== 1 : op !== 'add' && op !== 'times' && args.length !== 2)) return 'shape';
  const expressions = args.map(({ value }) => plain(value));
  const first = expressions[0]!;
  const second = expressions[1]!;
  let expr: Expr;
  let output: Item = a;
  if (op === 'add-days' || op === 'add-working-days') {
    if (a.value.type !== 'date' || b?.value.type !== 'number' || ![null, 'days'].includes(b.unit)) return 'mixed-units';
    expr = { op, date: first, days: second };
  } else if (op === 'days-between') {
    if (a.value.type !== 'date' || b?.value.type !== 'date') return 'mixed-units';
    expr = { op, from: first, to: second };
    output = { ...number('0'), kind: 'duration', unit: 'days' };
  } else if (op === 'compare') {
    if (!b || !sameUnit(a, b)) return 'mixed-units';
    const order = a.value.type === 'number' && b.value.type === 'number' ? cmp(a.value.value, b.value.value)
      : a.value.value === b.value.value ? 0 : a.value.value < b.value.value ? -1 : 1;
    return number(String(order));
  } else {
    if (args.some(({ value }) => value.type !== 'number')) return 'mixed-units';
    switch (op) {
      case 'add': case 'minus':
        if (!args.every((arg) => sameUnit(a, arg))) return 'mixed-units';
        expr = op === 'add' ? { op: 'sum', items: expressions } : { op, a: first, b: second };
        break;
      case 'times': {
        const measured = args.filter((arg) => arg.unit !== null);
        if (measured.length > 1) return 'mixed-units';
        output = measured[0] ?? a;
        expr = { op: 'product', items: expressions };
        break;
      }
      case 'divide':
        if (!b || (b.unit !== null && !sameUnit(a, b))) return 'mixed-units';
        if (b.unit !== null) output = number('0');
        expr = { op, a: first, b: second, places };
        break;
      case 'percent-of':
        if (!b || a.unit !== 'percent') return 'mixed-units';
        output = b;
        expr = { op: 'divide', a: { op: 'product', items: expressions }, b: plain(number('100').value), places };
        break;
      case 'round':
        expr = { op, item: first, places };
        break;
    }
  }
  const result = evaluate(expr, {}, spend);
  if (result.kind === 'error') return result.code;
  if (result.kind !== 'value' || (result.value.type !== 'number' && result.value.type !== 'date')) return 'wrong-type';
  return { ...output, value: result.value };
}

export function calculate(input: unknown, facts: ReadonlyMap<FactId, Fact>, id: FactId, totals: ReadonlySet<FactId> = new Set()):
  { ok: true; fact: Fact } | { ok: false; why: Failure } {
  if (!input || typeof input !== 'object') return { ok: false, why: 'shape' };
  const { label, steps } = input as { label?: unknown; steps?: unknown };
  if (Object.keys(input).length !== 2 || typeof label !== 'string' || label.length > 160
      || !Array.isArray(steps) || steps.length < 1 || steps.length > 8) return { ok: false, why: 'shape' };
  const results: Item[] = [], trace: string[] = [];
  const aliases = new Set<string>(), doubts = new Set<string>();
  const spend = budget();
  let doubtful = false;

  const resolve = (arg: string): Argument | Failure => {
    if (CONSTANTS.has(arg)) return { item: number(arg) };
    if (/^#\d+$/.test(arg)) {
      const item = results[Number(arg.slice(1)) - 1];
      return item ? { item } : 'unknown-fact';
    }
    const origin = facts.get(arg);
    const value = origin?.value;
    if (!origin) return /[\p{Nd}]/u.test(arg[0] ?? '') || /^[+-]/.test(arg) ? 'number-without-source' : 'unknown-fact';
    if (value?.type !== 'date' && value?.type !== 'number') return 'unknown-fact';
    return { origin, item: { value, kind: origin.kind, unit: value.type === 'number' ? value.unit : null } };
  };

  for (const step of steps) {
    if (!step || typeof step !== 'object' || Object.keys(step).length !== 3
        || !OPERATIONS.includes(step.op) || !Array.isArray(step.args) || step.args.length > 32
        || !step.args.every((arg: unknown) => typeof arg === 'string' && arg.length <= 60)
        || !Number.isInteger(step.places) || step.places < 0 || step.places > 6) return { ok: false, why: 'shape' };
    const items: Item[] = [], added = new Set<string>();
    for (const name of step.args as string[]) {
      const column = /^(t[1-9]\d*)\.(c[1-9]\d*)$/.exec(name);
      if (column && step.op !== 'add') return { ok: false, why: 'shape' };
      const names = column ? [...facts.keys()].filter((key) =>
        key.startsWith(column[1] + '.r') && key.endsWith('.' + column[2]) && !totals.has(key)) : [name];
      if (!names.length) return { ok: false, why: 'unknown-fact' };
      for (const source of names) {
        if (step.op === 'add' && facts.has(source) && added.has(source)) return { ok: false, why: 'counted-twice' };
        added.add(source);
        const argument = resolve(source);
        if (typeof argument === 'string') return { ok: false, why: argument };
        const { item, origin } = argument;
        if (origin) {
          origin.at.forEach((alias) => aliases.add(alias));
          origin.doubts.forEach((doubt) => doubts.add(doubt));
          doubtful ||= origin.standing === 'doubtful';
        }
        items.push(item);
      }
    }
    const result = calculateStep(step.op, items, step.places, spend);
    if (typeof result === 'string') return { ok: false, why: result };
    results.push(result);
    if (step.op === 'add-working-days') doubts.add('holidays-unknown');
    const caveat = step.op === 'add-working-days' ? ' (weekends excluded; holidays unknown)' : '';
    trace.push(step.op + ' ' + step.args.join(', ') + ' = ' + result.value.value + caveat);
  }

  const result = results.at(-1)!;
  const value = result.value.type === 'date' ? result.value : { ...result.value, unit: result.unit };
  return { ok: true, fact: { id, label, kind: result.kind, value, raw: value.value, at: [...aliases],
    standing: doubtful ? 'doubtful' : 'checked', doubts: [...doubts], from: 'calculated', steps: trace } };
}

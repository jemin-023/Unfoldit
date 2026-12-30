/** Works out typed rules that are plain data. It never runs text as code, and depth and work are limited. */
import type { Field } from './model.ts';
import { addWorkingDays, WEEKENDS } from './dates.ts';
import { product, quotient } from './multiply.ts';
import { add, addDays, cmp, daysBetween, dec, parseDate, type CivilDate, type Decimal } from './values.ts';

export type Value =
  | { type: 'number'; value: Decimal }
  | { type: 'date'; value: CivilDate }
  | { type: 'boolean'; value: boolean }
  | { type: 'text'; value: string };

export type Expr =
  | { op: 'constant'; value: Value }
  | { op: 'fact'; name: string }
  | { op: 'compare'; is: 'less' | 'at-most' | 'equal' | 'at-least' | 'more'; a: Expr; b: Expr }
  | { op: 'member'; item: Expr; list: Expr[] }
  | { op: 'days-between'; from: Expr; to: Expr }
  | { op: 'add-days' | 'add-working-days'; date: Expr; days: Expr }
  | { op: 'sum' | 'product' | 'all' | 'any'; items: Expr[] }
  | { op: 'minus'; a: Expr; b: Expr }
  | { op: 'divide'; a: Expr; b: Expr; places: number }
  | { op: 'round'; item: Expr; places: number }
  | { op: 'not'; item: Expr }
  | { op: 'if'; when: Expr; then: Expr; else: Expr };

export type Facts = Readonly<Record<string, Field<Value>>>;
/** One allowance shared by a whole question, across every world and every pair of questions. */
export interface Budget { left: number }
export const budget = (steps = 10_000): Budget => ({ left: steps });
export const MAX_DEPTH = 16;

export type RuleError = 'unknown-operation' | 'wrong-type' | 'too-deep' | 'budget-spent' | 'out-of-range';
export type Outcome = { kind: 'value'; value: Value } | { kind: 'unknown'; facts: string[] } | { kind: 'error'; code: RuleError };

const error = (code: RuleError): Outcome => ({ kind: 'error', code });
const bool = (value: boolean): Outcome => ({ kind: 'value', value: { type: 'boolean', value } });
const number = (value: Decimal): Outcome => ({ kind: 'value', value: { type: 'number', value } });

function checked(v: unknown): Value | null {
  if (typeof v !== 'object' || v === null) return null;
  const { type, value } = v as { type?: unknown; value?: unknown };
  if (type === 'boolean') return typeof value === 'boolean' ? { type, value } : null;
  if (typeof value !== 'string') return null;
  if (type === 'text') return { type, value };
  if (type === 'date') { const d = parseDate(value); return d ? { type, value: d } : null; }
  if (type === 'number') { try { return { type, value: dec(value) }; } catch { return null; } }
  return null;
}
export const sameValue = (a: Value, b: Value) => a.type === b.type && a.value === b.value;

function compare(is: string, a: Value, b: Value): Outcome {
  if (a.type !== b.type) return error('wrong-type');
  if (a.type === 'boolean' || a.type === 'text') return is === 'equal' ? bool(a.value === b.value) : error('wrong-type');
  const order = a.type === 'number' ? cmp(a.value, b.value as Decimal) : a.value < (b.value as string) ? -1 : a.value > (b.value as string) ? 1 : 0;
  switch (is) {
    case 'less': return bool(order < 0);
    case 'at-most': return bool(order <= 0);
    case 'equal': return bool(order === 0);
    case 'at-least': return bool(order >= 0);
    case 'more': return bool(order > 0);
    default: return error('unknown-operation');
  }
}

export function evaluate(expr: Expr, facts: Facts, spend: Budget, depth = 1): Outcome {
  if (depth > MAX_DEPTH) return error('too-deep');
  if (spend.left <= 0) return error('budget-spent');
  spend.left -= 1;
  if (typeof expr !== 'object' || expr === null) return error('wrong-type');

  /** Every part is worked out, so a broken part is reported even where another part would decide. */
  const parts = (items: unknown): Outcome[] | null => (Array.isArray(items) ? items.map((x) => evaluate(x as Expr, facts, spend, depth + 1)) : null);
  const failed = (list: Outcome[]) => list.find((o) => o.kind === 'error');
  const missing = (list: Outcome[]): Outcome | null => {
    const names = [...new Set(list.flatMap((o) => (o.kind === 'unknown' ? o.facts : [])))];
    return names.length ? { kind: 'unknown', facts: names } : null;
  };
  const values = (list: Outcome[]) => list.flatMap((o) => (o.kind === 'value' ? [o.value] : []));

  switch (expr.op) {
    case 'constant': { const v = checked(expr.value); return v ? { kind: 'value', value: v } : error('wrong-type'); }
    case 'fact': {
      if (typeof expr.name !== 'string') return error('wrong-type');
      const field = Object.hasOwn(facts, expr.name) ? facts[expr.name] : undefined;
      if (field?.state !== 'known') return { kind: 'unknown', facts: [expr.name] };
      const v = checked(field.value);
      return v ? { kind: 'value', value: v } : error('wrong-type');
    }
    case 'compare': {
      const list = parts([expr.a, expr.b])!, [a, b] = values(list);
      return failed(list) ?? missing(list) ?? compare(expr.is, a!, b!);
    }
    case 'member': {
      const options = parts(expr.list);
      if (!options) return error('wrong-type');
      const item = evaluate(expr.item, facts, spend, depth + 1), bad = failed([item, ...options]);
      if (bad) return bad;
      if (item.kind !== 'value') return missing([item, ...options])!;
      const found = values(options);
      if (found.some((v) => v.type !== item.value.type)) return error('wrong-type');
      return found.some((v) => sameValue(v, item.value)) ? bool(true) : (missing(options) ?? bool(false));
    }
    case 'days-between': {
      const list = parts([expr.from, expr.to])!, stop = failed(list) ?? missing(list);
      if (stop) return stop;
      const [from, to] = values(list);
      return from?.type === 'date' && to?.type === 'date' ? number(dec(String(daysBetween(from.value, to.value)))) : error('wrong-type');
    }
    case 'add-days': case 'add-working-days': {
      const list = parts([expr.date, expr.days])!, stop = failed(list) ?? missing(list);
      if (stop) return stop;
      const [date, days] = values(list);
      if (date?.type !== 'date' || days?.type !== 'number' || days.value.includes('.')) return error('wrong-type');
      const count = Number(days.value);
      if (!Number.isSafeInteger(count)) return error('out-of-range');
      const value = expr.op === 'add-days' ? addDays(date.value, count) : addWorkingDays(date.value, count, WEEKENDS);
      return value ? { kind: 'value', value: { type: 'date', value } } : error('out-of-range');
    }
    case 'sum': {
      const list = parts(expr.items);
      if (!list) return error('wrong-type');
      const stop = failed(list) ?? missing(list);
      if (stop) return stop;
      let total = dec('0');
      for (const v of values(list)) { if (v.type !== 'number') return error('wrong-type'); total = add(total, v.value); }
      return number(total);
    }
    case 'product': {
      const list = parts(expr.items);
      if (!list || !list.length) return error('wrong-type');
      const stop = failed(list) ?? missing(list);
      if (stop) return stop;
      let total = dec('1');
      try {
        for (const v of values(list)) {
          if (v.type !== 'number') return error('wrong-type');
          total = product(total, v.value);
        }
        return number(total);
      } catch (failure) {
        if (failure instanceof RangeError) return error('out-of-range');
        throw failure;
      }
    }
    case 'minus': case 'divide': case 'round': {
      const list = parts(expr.op === 'round' ? [expr.item] : [expr.a, expr.b])!;
      const stop = failed(list) ?? missing(list);
      if (stop) return stop;
      const [a, b] = values(list);
      if (a?.type !== 'number' || (expr.op !== 'round' && b?.type !== 'number')) return error('wrong-type');
      try {
        if (expr.op === 'round') return number(quotient(a.value, dec('1'), expr.places));
        if (b?.type !== 'number') return error('wrong-type');
        return number(expr.op === 'divide' ? quotient(a.value, b.value, expr.places)
          : add(a.value, dec(b.value.startsWith('-') ? b.value.slice(1) : '-' + b.value)));
      } catch (failure) {
        if (failure instanceof RangeError) return error('out-of-range');
        throw failure;
      }
    }
    case 'all': case 'any': {
      const list = parts(expr.items);
      if (!list) return error('wrong-type');
      const bad = failed(list);
      if (bad) return bad;
      const found = values(list);
      if (found.some((v) => v.type !== 'boolean')) return error('wrong-type');
      const decides = expr.op === 'any';
      return found.some((v) => v.value === decides) ? bool(decides) : (missing(list) ?? bool(!decides));
    }
    case 'not': {
      const o = evaluate(expr.item, facts, spend, depth + 1);
      return o.kind !== 'value' ? o : o.value.type === 'boolean' ? bool(!o.value.value) : error('wrong-type');
    }
    case 'if': {
      const when = evaluate(expr.when, facts, spend, depth + 1);
      if (when.kind !== 'value') return when;
      if (when.value.type !== 'boolean') return error('wrong-type');
      return evaluate(when.value.value ? expr.then : expr.else, facts, spend, depth + 1);
    }
    default: return error('unknown-operation');
  }
}

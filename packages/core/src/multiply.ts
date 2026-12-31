import { dec, type Decimal } from './values.ts';

function components(value: Decimal) {
  const fractional = value.split('.')[1]?.length ?? 0;
  return { units: BigInt(value.replace('.', '')), fractional };
}

function decimal(units: bigint, fractional: number): Decimal {
  const negative = units < 0n;
  const digits = (negative ? -units : units).toString().padStart(fractional + 1, '0');
  const whole = fractional ? digits.slice(0, -fractional) : digits;
  const fraction = fractional ? digits.slice(-fractional).replace(/0+$/, '') : '';
  return dec((negative ? '-' : '') + whole + (fraction ? '.' + fraction : ''));
}

export function product(a: Decimal, b: Decimal): Decimal {
  const left = components(a), right = components(b);
  return decimal(left.units * right.units, left.fractional + right.fractional);
}

export function quotient(a: Decimal, b: Decimal, places: number): Decimal {
  if (!Number.isInteger(places) || places < 0 || places > 6) throw new RangeError('Invalid rounding places');
  const left = components(a), right = components(b);
  if (right.units === 0n) throw new RangeError('Division by zero');
  const negative = (left.units < 0n) !== (right.units < 0n);
  const numerator = (left.units < 0n ? -left.units : left.units) * 10n ** BigInt(right.fractional + places);
  const denominator = (right.units < 0n ? -right.units : right.units) * 10n ** BigInt(left.fractional);
  const rounded = numerator / denominator + (numerator % denominator * 2n >= denominator ? 1n : 0n);
  return decimal(negative ? -rounded : rounded, places);
}

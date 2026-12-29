/** Exact decimals and calendar dates. Both are plain strings in one fixed form, so equal values compare equal and survive JSON. */

export type Decimal = string & { readonly __decimal: true };
export type CivilDate = string & { readonly __civilDate: true };

const PLAIN = /^[+-]?\d{1,30}(?:\.\d{1,30})?$/;

const parts = (d: string): { units: bigint; scale: number } => {
  const [whole = '0', part = ''] = d.split('.');
  return { units: BigInt(whole + part), scale: part.length };
};
const build = (units: bigint, scale: number): Decimal => {
  const negative = units < 0n;
  const digits = (negative ? -units : units).toString().padStart(scale + 1, '0');
  const whole = digits.slice(0, digits.length - scale);
  const part = scale ? digits.slice(digits.length - scale).replace(/0+$/, '') : '';
  return `${negative ? '-' : ''}${whole}${part ? `.${part}` : ''}` as Decimal;
};
const align = (a: Decimal, b: Decimal) => {
  const x = parts(a), y = parts(b), scale = Math.max(x.scale, y.scale);
  return { x: x.units * 10n ** BigInt(scale - x.scale), y: y.units * 10n ** BigInt(scale - y.scale), scale };
};

export const isDecimalText = (text: string): boolean => PLAIN.test(text);

/** Throws on anything that is not a plain number. Readers must check first; a bad record must not pass quietly. */
export function dec(text: string): Decimal {
  if (!PLAIN.test(text)) throw new RangeError('not a plain decimal');
  const { units, scale } = parts(text);
  return build(units, scale);
}
export function cmp(a: Decimal, b: Decimal): -1 | 0 | 1 {
  const { x, y } = align(a, b);
  return x < y ? -1 : x > y ? 1 : 0;
}
export function add(a: Decimal, b: Decimal): Decimal {
  const { x, y, scale } = align(a, b);
  return build(x + y, scale);
}

const DAY = 86_400_000;
const time = (d: CivilDate) => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)));
const civil = (ms: number) => new Date(ms).toISOString().slice(0, 10) as CivilDate;

/** Years 1000 to 9999. An impossible day such as 31 February gives null, never a neighbouring date. */
export function parseDate(text: string): CivilDate | null {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(text)) return null;
  const ms = time(text as CivilDate);
  return civil(ms) === text ? (text as CivilDate) : null;
}
export const daysBetween = (from: CivilDate, to: CivilDate): number => Math.round((time(to) - time(from)) / DAY);
/** Null when the result would leave the supported years. */
export function addDays(date: CivilDate, n: number): CivilDate | null {
  const ms = time(date) + n * DAY;
  if (!Number.isSafeInteger(n) || Math.abs(ms) > 8.64e15) return null;
  return parseDate(civil(ms));
}

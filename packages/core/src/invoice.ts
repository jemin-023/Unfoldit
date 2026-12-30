/** Checks one sum on an invoice: total with tax, less what was paid, plus rounding, is what is due. It says nothing about whether the invoice is right. */
import { amountsIn, type Amount } from './amounts.ts';
import { plain } from './draft.ts';
import { add, cmp, dec, type Decimal } from './values.ts';

export type InvoiceField = 'total' | 'paid' | 'rounding' | 'due';
export interface InvoiceLine { field: InvoiceField; value: Decimal; currency: string | null; start: number; end: number; words: string }
export interface InvoiceView {
  state: 'fits' | 'difference' | 'no-result';
  lines: InvoiceLine[];
  /** What the sum gives, and by how much the amount due is above (+) or below (-) it. Null when there is no result. */
  expected: Decimal | null; difference: Decimal | null; currency: string | null;
  /** Why there is no result: an amount that is missing, one that is given twice, or two currencies. */
  problem: { kind: 'missing' | 'several'; field: InvoiceField } | { kind: 'currency' } | null;
  /** Lines that the invoice does not have. They count as nothing, and the screen says so. */
  absent: ('paid' | 'rounding')[];
}
const FIELDS: [InvoiceField, RegExp][] = [
  ['rounding', /\bround(?:ing|ed)?(?: ?-?off)?\b/],
  // "Due date" is a day, and "paid by" is a way of paying.
  ['due', /\b(?:(?:amount|balance|total|net|now) (?:due|payable|outstanding|to pay)|due(?! date| on| by| within)|payable|outstanding|to pay|balance)\b/],
  ['paid', /\b(?:pre-?paid|already paid|amount paid|paid(?! by| via| with| on)|advance|deposit|payments? received|less payments?)\b/],
  ['total', /\b(?:grand total|invoice total|gross total|total (?:including|incl\.?|inc\.?|with) (?:tax|vat|gst)|total amount|gross amount|amount (?:including|incl\.?) (?:tax|vat|gst)|total)\b/],
];
const NOT_TOTAL = /\b(?:sub-?total|total (?:tax|vat|gst|discount|items?|quantity|qty|before|excluding|excl\.?|without|net)|net total|tax total|total \((?:excl|before|net))/;
const minus = (d: Decimal): Decimal => dec(d.startsWith('-') ? d.slice(1) : `-${d}`);

export function checkInvoice(text: string): InvoiceView {
  const lines: InvoiceLine[] = [];
  let at = 0;
  for (const line of text.split('\n')) {
    const start = at; at += line.length + 1;
    // One line may hold several: "Total 100.02, prepaid 10.00, due 90.04".
    const money = amountsIn(line).filter((a) => a.currency !== '%');
    let from = 0;
    for (const a of money) {
      const words = plain(line.slice(from, a.start)); from = a.end;
      if (NOT_TOTAL.test(words) && !/\b(?:due|paid|prepaid|grand total)\b/.test(words)) continue;
      const field = FIELDS.map(([f, re]) => ({ f, at: [...words.matchAll(new RegExp(re.source, 'g'))].at(-1)?.index ?? -1 })).filter((x) => x.at >= 0).sort((x, y) => (x.f === 'total') === (y.f === 'total') ? y.at - x.at : x.f === 'total' ? 1 : -1)[0]?.f;
      if (field) lines.push({ field, value: field === 'paid' ? abs(a) : a.value, currency: a.currency, start: start + a.start, end: start + a.end, words: line.trim() });
    }
  }
  const of = (f: InvoiceField) => lines.filter((l) => l.field === f), currencies = [...new Set(lines.flatMap((l) => l.currency ?? []))];
  const view = (more: Partial<InvoiceView>): InvoiceView => ({ state: 'no-result', lines, expected: null, difference: null, currency: currencies.length === 1 ? currencies[0]! : null, problem: null, absent: (['paid', 'rounding'] as const).filter((f) => !of(f).length), ...more });
  for (const f of ['total', 'due'] as const) if (!of(f).length) return view({ problem: { kind: 'missing', field: f } });
  if (currencies.length > 1) return view({ problem: { kind: 'currency' } });
  // The same amount written twice is one amount. Two different ones are a question.
  for (const f of ['total', 'paid', 'rounding', 'due'] as const) if (new Set(of(f).map((l) => l.value)).size > 1) return view({ problem: { kind: 'several', field: f } });
  const value = (f: InvoiceField) => of(f)[0]?.value ?? dec('0'), expected = add(add(value('total'), minus(value('paid'))), value('rounding')), difference = add(value('due'), minus(expected));
  return view({ state: cmp(difference, dec('0')) === 0 ? 'fits' : 'difference', expected, difference });
}
const abs = (a: Amount): Decimal => dec(a.value.replace('-', ''));

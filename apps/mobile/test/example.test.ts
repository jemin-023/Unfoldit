import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { CHECKED_ON, COVERED_ID, PAGE_IDS, noticesFor, page, pages } from '../src/case/example.ts';

const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], HDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
/** Every date and every other number in a text, in one form for both languages. */
function facts(text: string) {
  const dates: string[] = [], weekdays: string[] = [];
  const add = (d: string, m: number, y: string) => { dates.push(`${y}-${String(m).padStart(2, '0')}-${d.padStart(2, '0')}`); return ' '; };
  let t = text.replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})/g, (_, d: string, m: string, y: string) => add(d, Number(m), y));
  t = t.replace(new RegExp(`(${EN.join('|')})\\s+(\\d{1,2}),\\s+(\\d{4})`, 'g'), (_, m: string, d: string, y: string) => add(d, EN.indexOf(m) + 1, y));
  t = t.replace(new RegExp(`(\\d{1,2}) (${[...EN, ...HI].join('|')}) (\\d{4})`, 'g'), (_, d: string, m: string, y: string) => add(d, (EN.includes(m) ? EN.indexOf(m) : HI.indexOf(m)) + 1, y));
  for (const [i, d] of DAYS.entries()) if (t.includes(d) || t.includes(HDAYS[i]!)) weekdays.push(d);
  return { dates, weekdays, numbers: [...t.matchAll(/\d[\d-]*/g)].map((m) => m[0]), phase: /Phase I\b/.test(t) };
}
const weekday = (iso: string) => DAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()];

for (const covered of [false, true]) for (const p of pages(covered)) test(`${p.id}${p.covered ? ', covered' : ''}: both explanations say what the lines say`, () => {
  const seen = new Set<number>();
  for (const m of p.meanings) {
    const words = m.lines.map((n) => { assert.ok(!seen.has(n), `line ${n} explained twice`); seen.add(n); const l = p.lines.find((x) => x.line === n)!; assert.notEqual(l.text, null, 'a covered line cannot be explained'); return l.text; }).join(' ');
    const line = facts(words), en = facts(m.en), hi = facts(m.hi);
    assert.deepEqual(en, hi, m.en);
    for (const k of ['dates', 'weekdays', 'numbers'] as const) for (const x of en[k]) assert.ok(line[k].includes(x), `${x} is not in: ${words}`);
    assert.deepEqual(en.dates, line.dates, 'no date is left out');
    if (en.phase) assert.ok(line.phase);
    if (en.weekdays.length) assert.equal(weekday(en.dates[0]!), en.weekdays[0]);
    assert.equal(/\bnot\b/.test(m.en), /नहीं/.test(m.hi), m.en); assert.equal(/\bonly\b/.test(m.en), /केवल/.test(m.hi), m.en);
  }
});
test('the record of each notice says what its lines say', () => {
  for (const n of noticesFor(false)) {
    const p = page(n.id, false), at = p.fields['lastAdmissionDate']!.map((x) => p.lines[x - 1]!.text).join(' ');
    assert.deepEqual(facts(at).dates, [n.fields['lastAdmissionDate']!.value.value]);
    assert.ok(at.includes(n.fields['lastAdmissionDate']!.quote), n.id);
    assert.deepEqual(facts(p.lines[8]!.text!).dates, [n.issued]);
    for (const l of p.lines) for (const [x, y, w, h] of l.boxes) assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 1 && y + h <= 1);
  }
});
test('the files in the app are the archived ones', () => {
  for (const id of PAGE_IDS) { const p = page(id, false); assert.equal(createHash('sha256').update(readFileSync(join(import.meta.dirname, '../../../packages/fixtures/raw/du', p.asset))).digest('hex'), p.digest); }
});
test('the covered copy holds nothing of what is under the cover', () => {
  const all = JSON.stringify([page(COVERED_ID, true), noticesFor(true).find((n) => n.id === COVERED_ID)]);
  assert.doesNotMatch(all, /December 20(?!26)|20 दिसंबर|20 December|2026-12-20|Sunday|रविवार/);
  assert.deepEqual(noticesFor(true).find((n) => n.id === COVERED_ID)!.unread, ['lastAdmissionDate']);
  const p = page(COVERED_ID, true);
  assert.deepEqual([p.fields['lastAdmissionDate'], p.covers.length, p.lines.length], [[17], 2, page(COVERED_ID, false).lines.length]);
  assert.deepEqual(pages(true).map((x) => x.covered), [false, false, true]);
});
test('the check date is the day the files were fetched', () => {
  const s = JSON.parse(readFileSync(join(import.meta.dirname, '../../../packages/fixtures/records/sources.json'), 'utf8')) as { id: string; fetchedAt: string }[];
  for (const x of s.filter((y) => y.id.startsWith('du-'))) assert.ok(x.fetchedAt.startsWith(CHECKED_ON));
});

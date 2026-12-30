/** The table of languages against what the app really does with them. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SUPPORT, askPaper, readDocument, textLines, type PageBox, type RawLine, type RawPage, type TypedLine } from '../src/index.ts';

const measures = { sharpness: 1, glare: 0, dark: 0, textHeight: 20, tiles: { columns: 2, rows: 2, light: [0.9, 0.9, 0.9, 0.9], ink: [0.02, 0.02, 0.02, 0.02] } };
const raw = (text: string, y: number): RawLine => { const box: PageBox = [0.1, y, 0.7, 0.025], parts = text.split(/\s+/); return { text, box, angle: 0, words: parts.map((t, i) => ({ text: t, box: [0.1 + (i * 0.7) / parts.length, y, 0.7 / parts.length, 0.025] as PageBox, confidence: 0.95 })) }; };
const page = (...texts: string[]): RawPage => { const lines = texts.map((t, i) => raw(t, 0.05 + i * 0.08)); return { pageId: 'p1', reading: 1, transform: { turn: 0, corners: null }, width: 2000, height: 2800, latin: { state: 'done', lines }, devanagari: { state: 'done', lines }, hidden: { state: 'none' }, measures }; };
const read = (p: RawPage, typed: TypedLine[] = []) => readDocument({ pages: [p], typed, checkedOn: '2026-12-31' });
const typedAs = (text: string) => { const p = page('Fee notice', '#####'), first = read(p), target = first.pages[0]!.lines[1]!; return read(p, [{ line: target.id, pageId: 'p1', box: target.box, text }]); };

test('a Gujarati line from a scan is unread and never a fact', () => {
  assert.equal(SUPPORT.scan.gu, 'no');
  const r = read(page('Fee notice', 'હોસ્ટેલ ફી ૫૦૦ રૂપિયા છે', 'ફી 500 છે'));
  for (const l of r.pages[0]!.lines.slice(1)) assert.ok(l.state !== 'read' && l.doubts.some((d) => d.kind === 'unknown-script'), l.text ?? '');
  assert.equal(r.view.status === 'read', false); assert.equal(askPaper(r.view, r.pages, 'હોસ્ટેલ ફી').kind, 'not-verified');
});
test('Gujarati digits in a typed line become the right figure, and the line keeps its own writing', () => {
  assert.equal(SUPPORT.typed.gu, 'partly');
  for (const [typed, value] of [['ફી ₹૫૦૦', '500'], ['ફી ₹૧૦,૨૫૦', '10250'], ['ફી ₹૧,૨૩,૪૫૬.૭૮', '123456.78']] as const) {
    const r = typedAs(typed), c = r.view.claims.find((x) => x.lines.includes(r.pages[0]!.lines[1]!.id));
    assert.ok(c && JSON.stringify(c).includes(`"${value}"`), `${typed}: ${JSON.stringify(c)}`); assert.equal(r.pages[0]!.lines[1]!.text, typed);
  }
  const same = (a: string, b: string) => { const x = typedAs(a).view.claims.map((c) => c.value), y = typedAs(b).view.claims.map((c) => c.value); assert.deepEqual(x, y); assert.ok(x.length); };
  same('₹૫૦૦', '₹500'); same('૧૮-૧૨-૨૦૨૬', '18-12-2026'); same('₹५००', '₹500');
});
test('a question finds a Gujarati word only where it is written the same', () => {
  assert.equal(SUPPORT.ask.gu, 'partly');
  const r = typedAs('હોસ્ટેલ ફી ₹૫૦૦');
  assert.equal(askPaper(r.view, r.pages, 'હોસ્ટેલ ફી').kind, 'answer');
  assert.notEqual(askPaper(r.view, r.pages, 'હોસ્ટેલની ફીઝ').kind, 'answer');
});
test('Gujarati is shown and never spoken with another voice', () => {
  assert.equal(SUPPORT.listen.gu, 'no');
  for (const l of textLines('પ્રવેશની છેલ્લી તારીખ 18 December 2026 છે.\nફી ૨૫૦ રૂપિયા છે.\nહા.', 'en')) assert.equal(l.spoken, null, l.shown);
});

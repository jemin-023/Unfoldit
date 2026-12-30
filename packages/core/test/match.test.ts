import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { matchNotice, type KnownVersion, type SeenLine } from '../src/index.ts';

const file = (p: string) => readFileSync(new URL(`../../fixtures/${p}`, import.meta.url), 'utf8');
const pages = (JSON.parse(file('records/du-lines.json')) as { pages: Record<string, { lines: { text: string }[] }> }).pages;
const known: KnownVersion[] = (JSON.parse(file('records/du-notices.json')) as { notices: Omit<KnownVersion, 'lines'>[] }).notices.map((n) => ({ id: n.id, title: n.title, issuer: n.issuer, issued: n.issued, lines: pages[n.id]!.lines.map((l) => l.text) }));
/** What a camera would see. The signature and the word of the scanner are not read. */
const seen = (id: string): SeenLine[] => known.find((k) => k.id === id)!.lines.filter((l) => !/^\[|^SCAN/.test(l)).map((text) => ({ text, doubtful: false }));
const change = (id: string, f: (l: string) => string | null): SeenLine[] => seen(id).flatMap((l) => { const text = f(l.text!); return text === null ? [] : [{ ...l, text }]; });
const N16 = 'du-2026-11-16', N27 = 'du-2026-11-27', N15 = 'du-2026-12-15', all = [N16, N27, N15];

test('each notice is recognised, also with other line breaks and ordinary reading mistakes', () => {
  for (const id of all) {
    assert.deepEqual(matchNotice(seen(id), known), { kind: 'same', version: id });
    const words = seen(id).map((l) => l.text).join(' ').split(' '), again: SeenLine[] = [];
    for (let i = 0; i < words.length; i += 6) again.push({ text: words.slice(i, i + 6).join(' '), doubtful: false });
    assert.deepEqual(matchNotice(again, known), { kind: 'same', version: id }, 'other lines');
    const typos = change(id, (l) => l.replace('completion', 'cornpletion').replace('admissions', 'admisslons').replace('extended', 'extendcd').replace('notified', 'noti fied').replace('Programme', 'Programrne').replace('Sd/-', 'Sol'));
    assert.deepEqual(matchNotice(typos, known), { kind: 'same', version: id }, 'typing');
    assert.deepEqual(matchNotice(seen(id).slice(7), known), { kind: 'same', version: id }, 'the letterhead is not on the photo');
    assert.deepEqual(matchNotice(change(id, (l) => l.replace(/\d/g, (d) => String.fromCharCode(0x0966 + Number(d)))), known), { kind: 'same', version: id }, 'Hindi digits');
  }
});
test('a changed date, a changed number, a removed or an added condition: exactly that place', () => {
  const r = (lines: SeenLine[], version: string, differences: { known: string | null; seen: string | null }[]) => assert.deepEqual(matchNotice(lines, known), { kind: 'different', version, differences });
  r(change(N15, (l) => l.replace('December 20,', 'December 28,')), N15, [{ known: 'Programmes (Phase I) for few departments has been further extended till Sunday, December 20,', seen: 'Programmes Phase I for few departments has been further extended till Sunday December 28' }]);
  r(change(N27, (l) => l.replace(/^10, 2026\.$/, '18, 2026.')), N27, [{ known: '10, 2026.', seen: '18 2026' }]);
  r(change(N16, (l) => l.replace('2026-27 has', '2025-26 has')), N16, [{ known: '(Phase I) for the Academic Session 2026-27 has been extended till Wednesday, November 25, 2026.', seen: 'Phase I for the Academic Session 2025 26 has been extended till Wednesday November 25 2026' }]);
  r(change(N16, (l) => l.replace('(Phase I)', '(Phase II)')), N16, [{ known: '(Phase I) for the Academic Session 2026-27 has been extended till Wednesday, November 25, 2026.', seen: 'Phase II for the Academic Session 2026 27 has been extended till Wednesday November 25 2026' }]);
  r(change(N15, (l) => (l.startsWith('Students may') ? null : l)), N15, [{ known: 'Students may contact their respective departments for further information.', seen: null }]);
  for (const [from, to] of [['has been', 'has not been'], ['for few departments', 'for all departments'], ['for few departments has', 'has'], ['extended till Sunday', 'withdrawn till Sunday']] as const) assert.equal(matchNotice(change(N15, (l) => l.replace(from, to)), known).kind, 'different', to);
  const more = seen(N15); more.splice(18, 0, { text: 'Only students of Hindi are covered by this.', doubtful: false }); r(more, N15, [{ known: null, seen: 'Only students of Hindi are covered by this' }]);
  assert.equal(matchNotice([...seen(N16), { text: 'This notice was cancelled by the Registrar yesterday evening', doubtful: false }], known).kind, 'different', 'also at the very end of the page');
});
test('what was not read clearly is never called the same', () => {
  const at = (id: string, find: string, to: (l: SeenLine) => SeenLine) => seen(id).map((l) => (l.text!.includes(find) ? to(l) : l));
  for (const to of [(l: SeenLine) => ({ ...l, doubtful: true }), () => ({ text: null, doubtful: true }), (l: SeenLine) => ({ text: l.text!.replace('20,', '28,'), doubtful: true })]) {
    const r = matchNotice(at(N15, 'December 20,', to), known); assert.equal(r.kind, 'unsure'); assert.ok(r.kind === 'unsure' && r.version === N15 && r.unread.some((u) => u.includes('December 20')));
  }
  const extra = seen(N16); extra.splice(14, 0, { text: null, doubtful: true }); assert.equal(matchNotice(extra, known).kind, 'unsure', 'something unread stands between the lines');
});
test('several, and unknown', () => {
  assert.deepEqual(matchNotice(seen(N16), [...known, { ...known[0]!, id: 'copy' }]), { kind: 'several', versions: [N16, 'copy'] });
  const other = seen(N16).slice(0, 10).concat(['Payment of fees for Ph.D. Programme', 'Students of all departments are asked to pay the fees for the Academic Session 2026-27 by Friday, December 4, 2026.', 'Dean (Admission)'].map((text) => ({ text, doubtful: false })));
  const ons = file('raw/ons/furtheranalysisfebruary2024-v1.html').replace(/<[^>]+>/g, '\n').split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 300).map((text) => ({ text, doubtful: false }));
  for (const lines of [other, ons, [], [{ text: null, doubtful: true }], [{ text: 'UNIVERSITY OF DELHI', doubtful: false }]]) assert.deepEqual(matchNotice(lines, known), { kind: 'unknown' });
  assert.deepEqual(matchNotice(seen(N16), []), { kind: 'unknown' });
});

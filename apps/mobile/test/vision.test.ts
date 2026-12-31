import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fusePage, type RawPage } from '@unfoldit/core';
import { onWholePage, withVision, wouldHelp } from '../src/vision.ts';

const line = (text: string) => ({ text, box: [0.1, 0.1, 0.8, 0.05] as const, angle: 0, words: [] });
const page = (...texts: string[]): RawPage => ({
  pageId: 'p', reading: 1, transform: { turn: 0, corners: null }, width: 1000, height: 1400, latin: { state: 'done', lines: [] }, devanagari: { state: 'done', lines: texts.map(line) }, hidden: { state: 'none' },
  measures: { sharpness: 1000, glare: 0, dark: 0, textHeight: 20, tiles: { columns: 1, rows: 1, light: [0.9], ink: [0.1] } },
});

test('the better reading replaces the words, and keeps a number that the phone saw too', () => {
  const read = fusePage(withVision(page('विलंब होने पर र150 का शुल्क', '₹4,500 देनांक 20'), [{ text: 'विलंब होने पर ₹150 का शुल्क', box: [0.1, 0.1, 0.8, 0.05] }, { text: '₹4,500 दिनांक 20', box: [0.1, 0.3, 0.8, 0.05] }]));
  assert.deepEqual(read.lines.map((l) => [l.text, l.state]), [['विलंब होने पर ₹150 का शुल्क', 'read'], ['₹4,500 दिनांक 20', 'read']]);
});
test('a number that only one of the two saw is not taken as certain', () => {
  const read = fusePage(withVision(page('Total Rs 140'), [{ text: 'Total Rs 740', box: [0.1, 0.1, 0.8, 0.05] }]));
  assert.deepEqual(read.lines.map((l) => [l.text, l.state]), [['Total Rs 740', 'uncertain']]);
});
test('an empty answer changes nothing, and Hindi digits are the same numbers', () => {
  const raw = page('कुल १४०');
  assert.equal(withVision(raw, []), raw);
  assert.equal(fusePage(withVision(raw, [{ text: 'कुल 140', box: [0, 0, 1, 0.1] }])).lines[0]!.state, 'read');
});
test('a place on a cropped picture is put back on the whole page', () => {
  const near = onWholePage([0.5, 0.5, 0.5, 0.5], { turn: 0, corners: [[0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.2, 0.8]] }).map((v) => Math.round(v * 100) / 100);
  assert.deepEqual(near, [0.5, 0.5, 0.3, 0.3]);
  assert.deepEqual([wouldHelp(page('Total 140'), 0), wouldHelp(page('Total 140'), 1), wouldHelp(page('कुल 140'), 0)], [false, true, true]);
});

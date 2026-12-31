import assert from 'node:assert/strict';
import test from 'node:test';
import type { WebPage } from '@unfoldit/core';
import { againBySearch, afterLook, allWatches, asLink, compareLines, firstWords, isWatchDue, lookOnce, readWatch, saveWatch, startWatch, type Place } from '../src/web-watch.ts';

const page = (lines: string[]): WebPage => ({ url: 'https://example.ac.in/n', host: 'example.ac.in', title: 'Notices', lines, cut: false, published: null, readAt: '2026-12-31T00:00:00Z', trust: 'institution' });
const t0 = new Date('2026-12-31T00:00:00Z'), later = (h: number) => new Date(t0.getTime() + h * 3_600_000);
const place = (): Place => { const m: Record<string, string> = {}; return { settings: async () => ({ ...m }), set: async (n, v) => { m[n] = v; } }; };

test('a moved deadline is shown as the old line and the new line', () => {
  assert.deepEqual(compareLines(['Notice', 'Last date: 25 November'], ['Notice', 'Last date: 10 December']), { added: ['Last date: 10 December'], removed: ['Last date: 25 November'], more: 0 });
});
test('order, spacing, clocks and counters are not a change', () => {
  assert.equal(compareLines(['A line', 'B  line', 'Time 10:42:11', 'Visitors: 12'], ['b line', 'A line', 'Time 11:03:59', 'Visitors: 13', 'Last updated 1 Jan']), null);
});
test('a long change says how much is not shown', () => {
  assert.equal(compareLines([], Array.from({ length: 20 }, (_, i) => `Line ${i}`))?.more, 8);
});
test('a page that could not be read keeps its base and is tried again after half an hour', () => {
  const w = afterLook(startWatch(page(['A']), t0), { failed: 'offline' }, later(7));
  assert.deepEqual([w.lines, w.checkedAt, w.unseen, isWatchDue(w, later(7.2)), isWatchDue(w, later(7.6))], [['A'], t0.toISOString(), false, false, true]);
});
test('a page is looked at every six hours', () => {
  const w = startWatch(page(['A']), t0);
  assert.deepEqual([isWatchDue(w, later(5.9)), isWatchDue(w, later(6))], [false, true]);
});
test('a change is kept, and the next look compares with the new text', async () => {
  const p = place(), run = <T>(f: (x: Place) => Promise<T>) => f(p);
  await saveWatch(p, 'c1', startWatch(page(['Ends 25 November']), t0));
  const first = await lookOnce(run, 'c1', async () => ({ page: page(['Ends 10 December']) }), () => later(6));
  const second = await lookOnce(run, 'c1', async () => ({ page: page(['Ends 10 December']) }), () => later(12));
  assert.deepEqual([first?.unseen, first?.changes.length, second?.changes.length, (await allWatches(p)).map((x) => x.caseId)], [true, 1, 1, ['c1']]);
});
test('a watch that was stopped while the page was on its way does not come back', async () => {
  const p = place();
  await saveWatch(p, 'c1', startWatch(page(['A']), t0));
  assert.equal(await lookOnce((f) => f(p), 'c1', async () => { await saveWatch(p, 'c1', null); return { page: page(['B']) }; }, () => later(6)), null);
  assert.equal(await readWatch(p, 'c1'), null);
});
test('the first search words hold no address, link or long number', () => {
  const words = firstWords(['University of Delhi', 'a@b.in 98765 43210', 'Ph.D. Admission Notice']);
  assert.equal(words, 'University of Delhi Ph.D. Admission Notice');
});
test('only a plain https address counts as a link', () => {
  assert.deepEqual([asLink(' https://du.ac.in/x '), asLink('http://du.ac.in'), asLink('https://a:b@du.ac.in'), asLink('du admission')], ['https://du.ac.in/x', null, null, null]);
});
test('without a route of its own the page is found again on its site, and only the same address counts', async () => {
  const asked: (string | null)[] = [], result = (id: string) => ({ id, title: id, host: 'example.ac.in', note: id, trust: 'institution' as const, snippet: '' });
  const way = { search: async (_: string, site: string | null) => { asked.push(site); return { results: [result('a'), result('b')] }; }, page: async (note: string) => ({ page: { ...page([note]), url: note === 'b' ? 'https://www.example.ac.in/n/' : 'https://example.ac.in/other' } }) };
  const same = await againBySearch(way, ['Notices'])('https://example.ac.in/n');
  const gone = await againBySearch(way, ['Notices'])('https://example.ac.in/gone');
  assert.deepEqual([asked, 'page' in same && same.page.lines, gone], [['example.ac.in', 'example.ac.in', 'example.ac.in'], ['b'], { unread: 'not-found' }]);
});

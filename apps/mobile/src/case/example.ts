/** The DU example as the app uses it: the notices, their lines, and a copy of one page with a made-up cover. */
import type { KnownVersion, Notice, RulePack } from '@unfoldit/core';
import explained from '@unfoldit/fixtures/records/du-explained.json' with { type: 'json' };
import linesFile from '@unfoldit/fixtures/records/du-lines.json' with { type: 'json' };
import national from '@unfoldit/fixtures/records/national-comparison.json' with { type: 'json' };
import noticeFile from '@unfoldit/fixtures/records/du-notices.json' with { type: 'json' };
import rulesFile from '@unfoldit/fixtures/records/du-rules.json' with { type: 'json' };

export type Box = [left: number, top: number, width: number, height: number];
export interface Line { line: number; text: string | null; boxes: Box[] }
export interface Meaning { lines: number[]; en: string; hi: string }
export interface PageRecord { id: string; covered: boolean; asset: string; page: number; title: string; issued: string; digest: string; lines: Line[]; covers: Box[]; fields: Record<string, number[]>; meanings: Meaning[] }

const raw = linesFile as unknown as { pages: Record<string, { asset: string; page: number; fields: Record<string, number[]>; lines: Line[] }>; covered: Record<string, { unread: string[]; replaces: Line[] }> };
const meanings = explained as { pages: Record<string, Meaning[]>; covered: Record<string, Meaning[]> };
const notices = noticeFile.notices as unknown as (Notice & { file: { sha256: string } })[];

export const DU = { event: noticeFile.event, phase: noticeFile.phase, rules: rulesFile as unknown as RulePack, national };
/** The day the papers were checked. It never follows the clock. */
export const CHECKED_ON = '2026-12-29';
export const COVERED_ID = 'du-2026-12-15';
export const PAGE_IDS = notices.map((n) => n.id);

/** One page. The covered copy never holds the words under the cover, so they cannot leak from here. */
export function page(id: string, covered: boolean): PageRecord {
  const p = raw.pages[id]!, n = notices.find((x) => x.id === id)!, c = covered ? raw.covered[id] : undefined;
  const base = { id, covered: !!c, asset: p.asset, page: p.page, title: n.title, issued: n.issued, digest: n.file.sha256 };
  if (!c) return { ...base, lines: p.lines, covers: [], fields: p.fields, meanings: meanings.pages[id]! };
  const changed = new Map(c.replaces.map((l) => [l.line, l])), own = meanings.covered[id]!, taken = new Set(c.replaces.map((l) => l.line));
  return {
    ...base, digest: `${base.digest}+cover`, lines: p.lines.map((l) => changed.get(l.line) ?? l), covers: c.replaces.filter((l) => l.text === null).flatMap((l) => l.boxes),
    fields: Object.fromEntries(Object.entries(p.fields).map(([name, at]) => [name, c.unread.includes(name) ? c.replaces.filter((l) => l.text === null).map((l) => l.line) : at])),
    meanings: [...meanings.pages[id]!.filter((m) => !m.lines.some((x) => taken.has(x))), ...own].sort((a, b) => a.lines[0]! - b.lines[0]!),
  };
}
/** A notice that came with an update. `madeUp` is what the signed release says about itself. */
export type Moved = Notice & { madeUp: boolean };
/** It has no picture, only the title and the quoted words. A made-up one says so in every line. */
export const movedPage = (n: Moved): PageRecord => {
  const quote = n.fields['lastAdmissionDate']?.quote ?? '';
  return { id: n.id, covered: false, asset: '', page: 1, title: n.title, issued: n.issued, digest: `${n.madeUp ? 'made-up' : 'update'}-${n.issued}`, covers: [], lines: [{ line: 1, text: n.title, boxes: [] }, { line: 2, text: quote, boxes: [] }], fields: { lastAdmissionDate: [2] }, meanings: [{ lines: [1, 2], ...(n.madeUp ? { en: 'Made up for this demo. No such notice exists.', hi: 'यह इस डेमो के लिए बनाया गया है। ऐसा कोई नोटिस असल में नहीं है।' } : { en: 'This came with an update. UnfoldIt has only the title and these words of the notice, not a picture of the page.', hi: 'यह एक अपडेट के साथ आया। UnfoldIt के पास नोटिस का सिर्फ़ शीर्षक और ये शब्द हैं, पन्ने की तस्वीर नहीं।' }) }] };
};
/** The notices whose whole text is in the app, to compare a photo with. */
export const KNOWN: KnownVersion[] = notices.map((n) => ({ id: n.id, title: n.title, issuer: n.issuer, issued: n.issued, lines: raw.pages[n.id]!.lines.map((l) => l.text ?? '') }));
export const KNOWN_UP_TO = notices.reduce((d, n) => (n.issued > d ? n.issued : d), '');
export const pages = (covered: boolean): PageRecord[] => PAGE_IDS.map((id) => page(id, covered && id === COVERED_ID));

/** The notices as records. With the cover, the date is not in the record at all, only the fact that it is unread. */
export function noticesFor(covered: boolean): Notice[] {
  return notices.map(({ file: _, ...n }) => {
    const c = covered && n.id === COVERED_ID ? raw.covered[n.id] : undefined;
    return c ? { ...n, fields: Object.fromEntries(Object.entries(n.fields).filter(([name]) => !c.unread.includes(name))), unread: c.unread } : n;
  });
}

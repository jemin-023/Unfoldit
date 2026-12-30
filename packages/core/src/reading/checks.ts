/**
 * Whole-paper checks: weekday/date agreement (civil-calendar arithmetic, no Date), missing annexes,
 * printed page order/repeats, hidden text findings, misaligned tables and reading coverage.
 */
import { xOverlap } from './box.ts';
import { withoutPlaces, type ReadClaim } from './claims.ts';
import type { Block } from './layout.ts';
import type { LineRef, ReadLine, ReadPage } from './page.ts';

export type Finding =
  | { kind: 'weekday-mismatch'; lines: LineRef[]; date: string; written: string; actual: string }
  | { kind: 'annex-missing'; lines: LineRef[]; name: string }
  | { kind: 'page-missing'; expected: number; total: number | null }
  | { kind: 'page-order'; order: string[] }
  | { kind: 'page-repeated'; pages: string[] }
  | { kind: 'hidden-text-differs'; pageId: string; lines: LineRef[] | null }
  | { kind: 'hidden-text-not-compared' }
  | { kind: 'table-misaligned'; block: string };

export interface ReadCoverage {
  seen: number;
  uncertain: number;
  unread: number;
  gaps: number;
  material: number;
  unplaced: number;
  pages: { pageId: string; unread: number }[];
}

/** Hindi and Gujarati digits. Both blocks are laid out alike, so the last four bits less six are the value. */
const toLatinDigits = (s: string): string => s.replace(/[\u0966-\u096F\u0AE6-\u0AEF]/g, (c) => String((c.charCodeAt(0) & 15) - 6));

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const WEEKDAY_MAP: Record<string, number> = {
  sunday: 0, sun: 0, 'रविवार': 0,
  monday: 1, mon: 1, 'सोमवार': 1,
  tuesday: 2, tue: 2, tues: 2, 'मंगलवार': 2,
  wednesday: 3, wed: 3, 'बुधवार': 3,
  thursday: 4, thu: 4, thur: 4, thurs: 4, 'गुरुवार': 4, 'बृहस्पतिवार': 4, 'वीरवार': 4,
  friday: 5, fri: 5, 'शुक्रवार': 5,
  saturday: 6, sat: 6, 'शनिवार': 6,
};
const WEEKDAY_SRC = Object.keys(WEEKDAY_MAP).sort((a, b) => b.length - a.length).join('|');
const WD_BEFORE_RE = new RegExp(`(?:^|[^\\p{L}])(${WEEKDAY_SRC})[\\s,()\\[\\]-]*(?:को[\\s,]*)?$`, 'iu');
const WD_AFTER_RE = new RegExp(`^[\\s,()\\[\\]-]*(?:को[\\s,]*)?(${WEEKDAY_SRC})(?![\\p{L}])`, 'iu');

/** Day of week (0 = Sunday .. 6 = Saturday) via proleptic Gregorian arithmetic, never using Date. */
function civilWeekday(date: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  let y = Number(m[1]);
  const mo = Number(m[2]), d = Number(m[3]);
  y -= mo <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  const days = era * 146097 + doe - 719468;
  return (((days + 4) % 7) + 7) % 7;
}

const PAGE_WORD_RE = /\bpage\s+(\d+)(?:\s*(?:of|\/)\s*(\d+))?\b|पृष्ठ\s+(\d+)(?:\s*(?:का|\/)\s*(\d+))?/i;
const PAGE_DASH_RE = /^[-–—]\s*(\d+)\s*[-–—]$/;
const PAGE_SLASH_RE = /^(\d+)\s*\/\s*(\d+)$/;

interface PrintedPage { num: number; total: number | null }

function printedPageOf(page: ReadPage, furnitureIds: ReadonlySet<LineRef>): PrintedPage | null {
  for (const line of page.lines) {
    if (line.text === null) continue;
    const isEdge = furnitureIds.has(line.id) || line.box[1] <= 0.12 || line.box[1] + line.box[3] >= 0.88;
    if (!isEdge) continue;
    const t = toLatinDigits(line.text).trim();
    const mw = PAGE_WORD_RE.exec(t);
    if (mw) {
      const num = Number(mw[1] ?? mw[3]);
      const totRaw = mw[2] ?? mw[4];
      return { num, total: totRaw ? Number(totRaw) : null };
    }
    const md = PAGE_DASH_RE.exec(t);
    if (md) return { num: Number(md[1]), total: null };
    const ms = PAGE_SLASH_RE.exec(t);
    if (ms) return { num: Number(ms[1]), total: Number(ms[2]) };
  }
  return null;
}

const normWords = (page: ReadPage): string[] => {
  const words: string[] = [];
  for (const l of page.lines) {
    if (l.text === null) continue;
    for (const raw of toLatinDigits(l.text).toLowerCase().split(/\s+/)) {
      const w = raw.replace(/^[.,;:!?"'“”‘’()[\]{}<>|/\\।॥]+|[.,;:!?"'“”‘’()[\]{}<>|/\\।॥]+$/g, '');
      if (w) words.push(w);
    }
  }
  return words;
};

const multisetOverlap = (a: readonly string[], b: readonly string[]): number => {
  if (a.length === 0 || b.length === 0) return 0;
  const counts = new Map<string, number>();
  for (const w of a) counts.set(w, (counts.get(w) ?? 0) + 1);
  let common = 0;
  for (const w of b) {
    const n = counts.get(w) ?? 0;
    if (n > 0) { common += 1; counts.set(w, n - 1); }
  }
  return common / Math.max(a.length, b.length);
};

const ANNEX_NAME_SRC = '(?:annex(?:ure)?\\s+[a-z0-9]+|appendix\\s+[a-z0-9]+|schedule\\s+(?:[ivxlcdm]+|\\d+)|enclosure(?:\\s+\\d+)?|संलग्नक(?:\\s+[^\\s.,;:!?]+)?|परिशिष्ट(?:\\s+[^\\s.,;:!?]+)?)';
const ANNEX_HEADING_RE = new RegExp(`^(${ANNEX_NAME_SRC})(?![\\p{L}\\d])`, 'iu');
const ANNEX_REF_RE = new RegExp(`(?:^|[^\\p{L}\\d])(${ANNEX_NAME_SRC})(?![\\p{L}\\d])`, 'giu');

const normAnnex = (name: string): string =>
  toLatinDigits(name).toLowerCase().replace(/\s+/g, ' ').replace(/^annexure\b/, 'annex').trim();

const MATERIAL_RE = /[\d\u0966-\u096F%₹$£€¥]|\b(?:rs|inr|rupees?|january|february|march|april|may|june|july|august|september|october|november|december|not|no|never|without|must|shall|should|before|after|by|until|till|from|if|unless|except|only|all|any|none|at least|at most|more|less|up to)\b|(?:नहीं|बिना|अनिवार्य|चाहिए|सकता|सकते|पहले|बाद|तक|यदि|अगर|केवल|सिवाय|अलावा|सभी|कोई|कम|अधिक|जनवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर|रुपए|रुपये)/i;

const isMaterialText = (text: string | null): boolean => text !== null && MATERIAL_RE.test(withoutPlaces(text));
/** A word or two in the top corner that is no writing the app knows is a logo. */
export const isLogo = (l: ReadLine): boolean => l.state === 'uncertain' && l.box[1] < 0.15 && l.words.length <= 2 && l.doubts.every((d) => d.kind === 'unknown-script') && !/[\d\u0966-\u096F]/.test(l.text ?? '1');

export function checkPages(pages: readonly ReadPage[], blocks: readonly Block[], claims: readonly ReadClaim[]): Finding[] {
  const findings: Finding[] = [];
  const blockById = new Map(blocks.map((b) => [b.id, b]));
  const furnitureIds = new Set<LineRef>();
  for (const b of blocks) if (b.kind === 'page-furniture') for (const id of b.lines) furnitureIds.add(id);

  // 1. Weekday mismatches beside known dates (date itself is never altered).
  const seenWd = new Set<string>();
  for (const c of claims) {
    if (c.kind !== 'date' || c.value.state !== 'known' || c.value.value.type !== 'date') continue;
    const block = blockById.get(c.block);
    if (!block) continue;
    const idx = block.text.indexOf(c.raw);
    if (idx < 0) continue;
    const before = block.text.slice(Math.max(0, idx - 24), idx);
    const after = block.text.slice(idx + c.raw.length, idx + c.raw.length + 24);
    const mBefore = WD_BEFORE_RE.exec(before);
    const mAfter = WD_AFTER_RE.exec(after);
    const written = mBefore?.[1] ?? mAfter?.[1];
    if (!written) continue;
    const expectedWd = WEEKDAY_MAP[written.toLowerCase()];
    const actualWd = civilWeekday(c.value.value.value);
    if (expectedWd === undefined || actualWd === null || expectedWd === actualWd) continue;
    const key = `${c.lines.join(',')}|${c.value.value.value}|${written.toLowerCase()}`;
    if (seenWd.has(key)) continue;
    seenWd.add(key);
    findings.push({
      kind: 'weekday-mismatch',
      lines: [...c.lines],
      date: c.value.value.value,
      written,
      actual: WEEKDAY_NAMES[actualWd]!,
    });
  }

  // 2. Hidden text differences and not-compared status.
  let anyNotCompared = false;
  for (const page of pages) {
    if (page.hidden === 'not-available') anyNotCompared = true;
    const blamed = page.lines.filter((l) => l.doubts.some((d) => d.kind === 'hidden-text-differs')).map((l) => l.id);
    if (blamed.length > 0) {
      findings.push({ kind: 'hidden-text-differs', pageId: page.pageId, lines: blamed });
    } else if (page.hidden === 'page-differs') {
      findings.push({ kind: 'hidden-text-differs', pageId: page.pageId, lines: null });
    }
  }
  if (anyNotCompared) findings.push({ kind: 'hidden-text-not-compared' });

  // 3. Printed page numbers, missing pages and suggested order.
  const printed = pages.map((p) => printedPageOf(p, furnitureIds));
  const totals = printed.map((p) => p?.total ?? null).filter((t): t is number => t !== null);
  const total = totals.length > 0 ? Math.max(...totals) : null;
  const knownNums = printed.map((p) => p?.num ?? null).filter((n): n is number => n !== null);
  const seenNums = new Set(knownNums);
  if (total !== null && knownNums.length > 0) {
    for (let n = 1; n <= total; n += 1) {
      if (!seenNums.has(n)) findings.push({ kind: 'page-missing', expected: n, total });
    }
  } else if (seenNums.size >= 2) {
    const minN = Math.min(...knownNums), maxN = Math.max(...knownNums);
    for (let n = minN + 1; n < maxN; n += 1) {
      if (!seenNums.has(n)) findings.push({ kind: 'page-missing', expected: n, total: null });
    }
  }
  if (pages.length >= 2 && printed.every((p) => p !== null) && seenNums.size === pages.length) {
    const ordered = pages
      .map((p, i) => ({ id: p.pageId, num: printed[i]!.num }))
      .sort((a, b) => a.num - b.num)
      .map((x) => x.id);
    const current = pages.map((p) => p.pageId);
    if (ordered.some((id, i) => id !== current[i])) {
      findings.push({ kind: 'page-order', order: ordered });
    }
  }

  // 4. Repeated pages (>= 90% word overlap, >= 20 words, unless printed numbers differ).
  const pageWords = pages.map(normWords);
  for (let i = 0; i < pages.length; i += 1) {
    const wa = pageWords[i]!;
    if (wa.length < 20) continue;
    for (let j = i + 1; j < pages.length; j += 1) {
      const wb = pageWords[j]!;
      if (wb.length < 20) continue;
      const pa = printed[i], pb = printed[j];
      if (pa && pb && pa.num !== pb.num) continue;
      if (multisetOverlap(wa, wb) >= 0.9) {
        findings.push({ kind: 'page-repeated', pages: [pages[i]!.pageId, pages[j]!.pageId] });
      }
    }
  }

  // 5. Missing annexes/appendices/schedules/enclosures (heading itself is not a reference).
  const presentAnnexes = new Set<string>();
  for (const b of blocks) {
    if (b.kind !== 'heading') continue;
    const m = ANNEX_HEADING_RE.exec(b.text.trim());
    if (m && m[1]) presentAnnexes.add(normAnnex(m[1]));
  }
  const reportedAnnexes = new Set<string>();
  for (const b of blocks) {
    if (b.kind === 'heading' || b.kind === 'page-furniture') continue;
    for (const m of b.text.matchAll(ANNEX_REF_RE)) {
      const rawName = m[1]!.trim();
      const key = normAnnex(rawName);
      if (presentAnnexes.has(key) || reportedAnnexes.has(key)) continue;
      reportedAnnexes.add(key);
      findings.push({ kind: 'annex-missing', lines: [...b.lines], name: rawName });
    }
  }

  // 6. Misaligned tables.
  for (const b of blocks) {
    if (b.kind === 'table' && b.table?.state === 'misaligned') {
      findings.push({ kind: 'table-misaligned', block: b.id });
    }
  }

  return findings;
}

export function coverageOf(pages: readonly ReadPage[], blocks: readonly Block[]): ReadCoverage {
  const placed = new Set<LineRef>();
  for (const b of blocks) for (const id of b.lines) placed.add(id);

  let seen = 0, uncertain = 0, unread = 0, gaps = 0, material = 0, unplaced = 0;
  const pageStats: { pageId: string; unread: number }[] = [];

  for (const page of pages) {
    let pageUnread = 0;
    const lines: readonly ReadLine[] = page.lines;
    for (let i = 0; i < lines.length; i += 1) {
      const l = lines[i]!;
      if (!placed.has(l.id)) unplaced += 1;
      if (l.state === 'read') seen += 1;
      else if (l.state === 'uncertain') uncertain += 1;
      else { unread += 1; pageUnread += 1; }

      if (l.state === 'uncertain' || l.state === 'unread') {
        const ownMat = l.text !== null ? isMaterialText(l.text) : l.words.some((w) => isMaterialText(w.text));
        // Words that were read, if doubtfully, speak for themselves. Only where nothing was read do the lines around it decide.
        const prevMat = l.text === null && i > 0 && isMaterialText(lines[i - 1]!.text);
        const nextMat = l.text === null && i + 1 < lines.length && isMaterialText(lines[i + 1]!.text);
        if (!isLogo(l) && (ownMat || prevMat || nextMat)) material += 1;
      }
    }

    gaps += page.gaps.length;
    for (const g of page.gaps) {
      const neighbors = lines.filter((l) => {
        const dy = Math.max(0, l.box[1] - (g.box[1] + g.box[3]), g.box[1] - (l.box[1] + l.box[3]));
        return dy <= 0.1 && xOverlap(l.box, g.box) > 0;
      });
      const readableNeighbors = neighbors.filter((n) => n.text !== null);
      if (readableNeighbors.length === 0 || readableNeighbors.some((n) => isMaterialText(n.text))) {
        material += 1;
      }
    }

    pageStats.push({ pageId: page.pageId, unread: pageUnread });
  }

  return { seen, uncertain, unread, gaps, material, unplaced, pages: pageStats };
}

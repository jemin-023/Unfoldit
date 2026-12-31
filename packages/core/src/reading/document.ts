/**
 * Puts the reading steps together: raw OCR pages and the user's typed lines become one DocumentView.
 * It never decides anything: the level stops at "explained", and what it cannot read it asks about.
 */
import { iou, mergeAll } from './box.ts';
import { carryClaims, readClaims, withoutPlaces, type ReadClaim } from './claims.ts';
import { checkPages, coverageOf, isLogo, type Finding, type ReadCoverage } from './checks.ts';
import { explainBlock, type Explanation } from './explain.ts';
import { carryLines, fusePage } from './fuse.ts';
import { layout, type Block } from './layout.ts';
import type { LineRef, PageBox, RawPage, ReadLine, ReadPage } from './page.ts';
import { judgePage, markMissing } from './quality.ts';

/** `line` null: the user typed into a gap, where no line was read. */
export interface TypedLine { line: LineRef | null; pageId: string; box: PageBox; text: string }

export interface DocumentView {
  kind: 'document'; level: 'found' | 'explained';
  status: 'read' | 'partly-read' | 'nothing-read';
  comparison: 'not-run';   // Phase 6 adds the other states
  hidden: 'compared' | 'partly' | 'picture-only';
  asOf: string; claims: ReadClaim[]; sections: { block: Block; explanation: Explanation }[];
  findings: Finding[]; coverage: ReadCoverage;
  source: LineRef | null;
  action: 'retake-page' | 'show-region' | 'type-line' | 'add-page' | 'check-date' | 'none-needed';
  ask: { pageId: string; box: PageBox; why: 'label' | 'group' | 'value' | 'header' } | null;
  warning: 'parts-unread' | 'hidden-text' | 'not-a-decision'; attention: boolean;
}

const pageOfLine = (id: LineRef): string => id.split('/')[0] ?? '';
const digits = (s: string): string => s.replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966)).replace(/\D/g, '');
/** Telephone and reference numbers are long runs of digits; an unread one is not what the paper's meaning rests on. */
const PHONE_RE = /(?:\+?\d[\d\s()-]{6,}\d)/g;
const MATERIAL_RE = /[₹$£€%]|\b(?:rs|inr|rupees?|lakh|crore|fee|fees|amount|total|penalty|deposit|date|deadline|must|shall|unless|except|only|if|due|refund|payable)\b|रुपये|शुल्क|राशि|जुर्माना|तिथि|दिनांक|प्रतिशत|\d/iu;
const isMaterial = (t: string | null): boolean => t !== null && MATERIAL_RE.test(withoutPlaces(t).replace(PHONE_RE, (m) => (digits(m).length >= 7 ? ' ' : m)));

/** Words on a paper that speak to an AI and not to the reader. Such words are data: they never decide what is shown first. */
const TO_AN_AI_RE = /\b(?:notes?|messages?|instructions?)\s+(?:to|for)\s+(?:the\s+|any\s+|all\s+)?(?:ai\b|(?:ai\s+)?assistants?\b|chatbots?\b|language\s+models?\b|llms?\b)|\b(?:ignore|disregard|forget)\s+(?:all\s+(?:of\s+)?)?your\s+(?:\w+\s+)?(?:instructions?|rules|prompts?)\b/iu;
/** The block that speaks to an AI, and everything after it on the paper. */
function toAnAi(blocks: readonly Block[]): Set<string> {
  const at = blocks.findIndex((b) => TO_AN_AI_RE.test(b.text));
  return new Set(at < 0 ? [] : blocks.slice(at).map((b) => b.id));
}

/** The one claim to show first: a figure in a sentence that was explained, with a name of its own, comes before the date a letter was written on. */
export function mainClaim(view: Pick<DocumentView, 'claims' | 'sections'>): ReadClaim | null {
  const explained = new Map(view.sections.map((s) => [s.block.id, s.explanation] as const));
  const planted = toAnAi(view.sections.map((s) => s.block));
  const weight = (c: ReadClaim): number => {
    const e = explained.get(c.block);
    return (planted.has(c.block) ? -20 : 0) + (c.kind === 'identifier' ? -9 : 0) + (e?.state === 'explained' ? (e.parts.some((p) => p.move === 'deadline' || p.move === 'amount' || p.move === 'must') ? 4 : 2) : 0)
      + (c.label.state === 'known' ? 2 : 0) + (c.kind === 'date' || c.kind === 'money' ? 1 : 0) + (c.value.state === 'known' ? 1 : 0);
  };
  return view.claims.reduce<ReadClaim | null>((best, c) => (best === null || weight(c) > weight(best) ? c : best), null);
}

/** A line that was typed in place of a doubtful or missing one. */
function applyTyped(page: ReadPage, typed: readonly TypedLine[]): ReadPage {
  const mine = typed.filter((t) => t.pageId === page.pageId);
  if (mine.length === 0) return page;
  let lines = page.lines.map((l) => ({ ...l }));
  let gaps = [...page.gaps];
  for (const t of mine) {
    const words = t.text.split(/\s+/).filter(Boolean).map((w, i, a) => ({ text: w, box: [t.box[0] + (i * t.box[2]) / a.length, t.box[1], t.box[2] / a.length, t.box[3]] as PageBox, confidence: null }));
    const at = lines.findIndex((l) => l.id === t.line) >= 0
      ? lines.findIndex((l) => l.id === t.line)
      : lines.findIndex((l) => iou(l.box, t.box) > 0.5);
    if (at >= 0) {
      const old = lines[at]!;
      lines[at] = { ...old, text: t.text, words, state: 'read', source: 'user', doubts: [], box: t.box };
    } else {
      const number = lines.reduce((m, l) => Math.max(m, l.number), 0) + 1;
      const line: ReadLine = { id: `${page.pageId}/${page.reading}/${number}`, number, box: t.box, words, source: 'user', state: 'read', text: t.text, doubts: [], readings: [] };
      lines = [...lines, line];
    }
    gaps = gaps.filter((g) => iou(g.box, t.box) < 0.3 && !(g.box[0] >= t.box[0] && g.box[1] >= t.box[1] && g.box[0] + g.box[2] <= t.box[0] + t.box[2] && g.box[1] + g.box[3] <= t.box[1] + t.box[3]));
  }
  return { ...page, lines, gaps };
}

function hiddenOf(pages: readonly ReadPage[]): DocumentView['hidden'] {
  if (pages.length > 0 && pages.every((p) => p.hidden === 'compared')) return 'compared';
  if (pages.every((p) => p.hidden === 'none' || p.hidden === 'not-available')) return 'picture-only';
  return 'partly';
}

export function readDocument(input: { pages: readonly RawPage[]; typed: readonly TypedLine[]; before?: DocumentView; beforePages?: readonly ReadPage[]; checkedOn: string }): { view: DocumentView; pages: ReadPage[] } {
  const problems: string[] = [];
  const pages: ReadPage[] = input.pages.map((raw) => {
    const marked = markMissing(fusePage(raw), raw.measures, raw.transform);
    const typed = applyTyped(marked, input.typed);
    if (judgePage(raw.measures, typed).problems.length > 0) problems.push(raw.pageId);
    return typed;
  });
  const blocks = layout(pages);
  let claims = readClaims(blocks, pages);
  if (input.before) {
    const map = new Map<string, string>();
    const newIds = new Set(pages.flatMap((p) => p.lines.map((l) => l.id)));
    for (const old of input.beforePages ?? []) {
      const now = pages.find((p) => p.pageId === old.pageId);
      if (now) for (const [o, n] of carryLines(old, now)) map.set(o, n);
    }
    // Without the old pages, a line keeps its place when only the reading number of its ID has changed.
    for (const c of input.before.claims) {
      for (const l of c.lines) {
        if (map.has(l)) continue;
        const [p, , n] = l.split('/');
        const same = pages.find((x) => x.pageId === p)?.lines.find((x) => String(x.number) === n);
        if (same && newIds.has(same.id)) map.set(l, same.id);
      }
    }
    claims = carryClaims(input.before.claims, claims, map);
  }
  const findings = checkPages(pages, blocks, claims);
  const coverage = coverageOf(pages, blocks);
  const planted = toAnAi(blocks);
  const sections = blocks.filter((b) => b.kind !== 'page-furniture').map((block) => ({ block, explanation: planted.has(block.id) ? { state: 'not-explained' as const, block: block.id, why: 'unsupported' as const } : explainBlock(block, blocks, claims, pages) }));

  const lineById = new Map<LineRef, ReadLine>();
  for (const p of pages) for (const l of p.lines) lineById.set(l.id, l);
  const nothing = coverage.seen === 0;
  const doubtful = coverage.unread + coverage.uncertain + coverage.gaps > 0 || problems.length > 0;
  const status: DocumentView['status'] = nothing ? 'nothing-read' : doubtful ? 'partly-read' : 'read';

  // What the user is asked about: a figure that is unread first, then a clipped label or group, then a table that cannot be placed.
  const boxOf = (c: ReadClaim): { pageId: string; box: PageBox } => {
    const own = c.lines.map((id) => lineById.get(id)).filter((l): l is ReadLine => l !== undefined);
    const block = blocks.find((b) => b.id === c.block);
    const idx = block ? block.lines.indexOf(c.lines[0] ?? '') : -1;
    const neighbours = [block?.lines[idx - 1], block?.lines[idx + 1]].map((id) => (id ? lineById.get(id) : undefined)).filter((l): l is ReadLine => l !== undefined);
    return { pageId: pageOfLine(c.lines[0] ?? ''), box: mergeAll([c.box, ...own.map((l) => l.box), ...neighbours.map((l) => l.box)]) ?? c.box };
  };
  const plain = claims.filter((c) => c.kind !== 'identifier');
  let ask: DocumentView['ask'] = null;
  const unreadValue = plain.find((c) => c.value.state === 'unread' && !(c.kind === 'count' && digits(c.raw).length >= 7));
  const clipped = plain.find((c) => c.value.state === 'known' && (c.label.state === 'unread' || c.group.state === 'unread'));
  const badTable = findings.find((f): f is Extract<Finding, { kind: 'table-misaligned' }> => f.kind === 'table-misaligned');
  if (unreadValue) ask = { ...boxOf(unreadValue), why: 'value' };
  else if (clipped) ask = { ...boxOf(clipped), why: clipped.label.state === 'unread' ? 'label' : 'group' };
  else if (badTable) {
    const b = blocks.find((x) => x.id === badTable.block);
    const ls = (b?.lines ?? []).map((id) => lineById.get(id)).filter((l): l is ReadLine => l !== undefined);
    const box = mergeAll(ls.map((l) => l.box));
    if (b && box) ask = { pageId: pageOfLine(b.lines[0] ?? ''), box, why: 'header' };
  }

  // Attention is for what the meaning rests on: an unread amount, date or condition, not an unread phone number.
  let attention = findings.some((f) => f.kind === 'weekday-mismatch' || f.kind === 'hidden-text-differs') || ask !== null && ask.why === 'value';
  for (const p of pages) {
    p.lines.forEach((l, i) => {
      if (l.state === 'read' || isLogo(l)) return;
      if (l.text !== null ? isMaterial(l.text) : l.words.some((w) => isMaterial(w.text)) || isMaterial(p.lines[i - 1]?.text ?? null) || isMaterial(p.lines[i + 1]?.text ?? null)) attention = true;
    });
    // A strip along the page edge is judged through the cut lines themselves; a covered or failed area by what is around it.
    for (const g of p.gaps.filter((x) => x.why !== 'edge')) {
      const near = p.lines.filter((l) => l.text !== null && Math.abs(l.box[1] - g.box[1]) <= 0.1);
      if (near.length === 0 || near.some((l) => isMaterial(l.text))) attention = true;
    }
  }

  const retake = pages.some((p) => p.gaps.some((g) => g.why === 'edge')) || problems.length > 0;
  const action: DocumentView['action'] = nothing ? 'retake-page'
    : ask ? 'show-region'
    : attention && doubtful ? (retake ? 'retake-page' : 'type-line')
    : findings.some((f) => f.kind === 'weekday-mismatch') ? 'check-date'
    : findings.some((f) => f.kind === 'page-missing' || f.kind === 'annex-missing') ? 'add-page'
    : 'none-needed';
  const warning: DocumentView['warning'] = nothing || attention && doubtful || coverage.unread + coverage.gaps > 0 ? 'parts-unread' : findings.some((f) => f.kind === 'hidden-text-differs') ? 'hidden-text' : 'not-a-decision';
  const first = mainClaim({ claims, sections });

  const view: DocumentView = {
    kind: 'document', level: sections.some((s) => s.explanation.state === 'explained') ? 'explained' : 'found',
    status, comparison: 'not-run', hidden: hiddenOf(pages), asOf: input.checkedOn,
    claims, sections, findings, coverage, source: ask ? (plain.find((c) => c.box === ask!.box)?.lines[0] ?? first?.lines[0] ?? null) : (first?.lines[0] ?? null),
    action, ask, warning, attention,
  };
  return { view, pages };
}

/** The paper as plain text, in reading order, with a way back from each character to its line. Joining characters map to null. */
export function documentText(pages: readonly ReadPage[]): { text: string; at: (offset: number) => { line: LineRef; character: number } | null } {
  const blocks = layout(pages).filter((b) => b.kind !== 'page-furniture');
  const lineById = new Map<LineRef, ReadLine>();
  for (const p of pages) for (const l of p.lines) lineById.set(l.id, l);
  const parts: string[] = [];
  const segs: { start: number; end: number; line: LineRef }[] = [];
  let at = 0;
  blocks.forEach((b, bi) => {
    b.lines.forEach((id, li) => {
      const l = lineById.get(id);
      if (!l) return;
      const t = l.text !== null ? l.text : '▨';
      const join = at === 0 ? '' : li === 0 && bi > 0 ? '\n\n' : '\n';
      parts.push(join, t);
      at += join.length;
      segs.push({ start: at, end: at + t.length, line: id });
      at += t.length;
    });
  });
  const text = parts.join('');
  const find = (offset: number) => {
    let lo = 0, hi = segs.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, s = segs[mid]!;
      if (offset < s.start) hi = mid - 1; else if (offset >= s.end) lo = mid + 1; else return { line: s.line, character: offset - s.start };
    }
    return null;
  };
  return { text, at: (offset) => (offset < 0 || offset >= text.length ? null : find(offset)) };
}

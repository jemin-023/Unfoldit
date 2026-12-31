/**
 * Turns read papers into saved document cases, opens them back with their pages and files,
 * and builds the single-page revision arguments when the user types a line.
 * Pure TypeScript: no react-native, expo, Node, or native imports.
 */
import {
  checkPages,
  coverageOf,
  explainBlock,
  iou,
  layout,
  matchNotice,
  mergeAll,
  readClaims,
  type DocumentView,
  type Doubt,
  type Engine,
  type Finding,
  type Gap,
  type KnownVersion,
  type LineRef,
  type Match,
  type PageBox,
  type PageTransform,
  type RawWord,
  type ReadClaim,
  type ReadLine,
  type ReadPage,
  type TypedLine,
} from '@unfoldit/core';
import type { Change, EventRecord, Goal, Keep, NewCase, OpenCase, SavedClaim, SavedDocument, SavedEvaluation, SavedLine, StoredFile } from '@unfoldit/store';
import { KNOWN } from './example.ts';
import { sayDate, translate, type Language } from '../i18n/index.ts';

export const DOCUMENT_RULES_VERSION = 'document-read-1';
const NO_TURN: PageTransform = { turn: 0, corners: null };
const FILE_NAME_RE = /\.(?:pdf|jpe?g|png|webp|heic|tiff?|bmp|docx?|xlsx?|pptx?|txt)$/i;
const PHONE_RE = /(?:\+?\d[\d\s()-]{6,}\d)/g;
const MATERIAL_RE = /[₹$£€%]|\b(?:rs|inr|rupees?|lakh|crore|fee|fees|amount|total|penalty|deposit|date|deadline|must|shall|unless|except|only|if|due|refund|payable)\b|रुपये|शुल्क|राशि|जुर्माना|तिथि|दिनांक|प्रतिशत|\d/iu;

const pageOfLine = (id: LineRef): string => id.split('/')[0] ?? '';
const digits = (s: string): string => s.replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966)).replace(/\D/g, '');
const isMaterial = (t: string | null): boolean => t !== null && MATERIAL_RE.test(t.replace(PHONE_RE, (m) => (digits(m).length >= 7 ? ' ' : m)));

interface SavedLineDetail {
  text: string | null;
  words: RawWord[];
  doubts: { kind: Doubt; at: PageBox | null }[];
  readings: { from: Engine | 'hidden'; text: string }[];
}
interface SavedPageDetail {
  gaps: Gap[];
  hidden: ReadPage['hidden'];
}
interface SavedBlockMeta {
  block: string;
  occurrence: string;
}

const parseBox = (raw: string | null): PageBox => {
  if (!raw) return [0, 0, 0, 0];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 4 && parsed.every((n) => typeof n === 'number' && Number.isFinite(n))) {
      return [parsed[0] as number, parsed[1] as number, parsed[2] as number, parsed[3] as number];
    }
  } catch { /* fall back to empty box */ }
  return [0, 0, 0, 0];
};

const toSavedLine = (l: ReadLine): SavedLine => {
  // In the store, an uncertain line must hold text = null so older readers never trust it.
  const state: SavedLine['state'] = l.state === 'read' && l.text === null ? 'unread' : l.state;
  const text = state === 'read' ? l.text : null;
  const detail: SavedLineDetail = { text: l.text, words: l.words, doubts: l.doubts, readings: l.readings };
  return { line: l.number, text, box: JSON.stringify(l.box), lineId: l.id, source: l.source, state, detail };
};

const fromSavedLine = (l: SavedLine, pageId: string, reading: number): ReadLine => {
  const detail = (l.detail && typeof l.detail === 'object' ? (l.detail as Partial<SavedLineDetail>) : null);
  const state: ReadLine['state'] = l.state ?? (l.text === null ? 'unread' : 'read');
  const text = state === 'read' ? (l.text ?? detail?.text ?? '') : state === 'uncertain' ? (detail?.text ?? null) : null;
  return {
    id: l.lineId ?? `${pageId}/${reading}/${l.line}`,
    number: l.line,
    box: parseBox(l.box),
    words: Array.isArray(detail?.words) ? detail.words : [],
    source: l.source ?? 'page',
    state,
    text,
    doubts: Array.isArray(detail?.doubts) ? detail.doubts : [],
    readings: Array.isArray(detail?.readings) ? detail.readings : [],
  };
};

const toSavedClaim = (c: ReadClaim, index: number): SavedClaim => ({
  id: c.id,
  occurrence: index,
  kind: c.kind,
  raw: c.raw,
  value: c.value,
  label: c.label,
  group: c.group,
  period: c.period,
  lines: [...c.lines],
  block: { block: c.block, occurrence: c.occurrence } satisfies SavedBlockMeta,
  box: c.box,
  doubts: [...c.doubts],
  source: c.source,
});

const fromSavedClaim = (c: SavedClaim): ReadClaim => {
  const meta =
    typeof c.block === 'object' && c.block !== null && 'block' in c.block && 'occurrence' in c.block
      ? (c.block as SavedBlockMeta)
      : null;
  return {
    id: c.id,
    occurrence: meta ? String(meta.occurrence) : String(c.occurrence),
    kind: c.kind as ReadClaim['kind'],
    raw: c.raw,
    value: c.value as ReadClaim['value'],
    label: c.label as ReadClaim['label'],
    group: c.group as ReadClaim['group'],
    period: c.period as ReadClaim['period'],
    lines: [...c.lines],
    block: meta ? String(meta.block) : typeof c.block === 'string' ? c.block : '',
    box: c.box ?? [0, 0, 0, 0],
    doubts: [...c.doubts] as ReadClaim['doubts'],
    source: c.source === 'user' ? 'user' : 'page',
  };
};

const claimsForPage = (claims: readonly ReadClaim[], pageId: string): ReadClaim[] =>
  claims.filter((c) => c.lines.some((id) => pageOfLine(id) === pageId));

const fileForPage = (files: readonly StoredFile[], keep: Keep, pageId: string, index: number): { fileId: string | null; filePage: number } => {
  if (keep === 'words') return { fileId: null, filePage: 1 };
  if (keep === 'pages') {
    const f = files.find((x) => x.kind === 'page' && x.pageId === pageId);
    return { fileId: f?.id ?? null, filePage: 1 };
  }
  const orig = files.find((x) => x.kind === 'original' && (x.pageId === pageId || x.pageId === null));
  if (orig) return { fileId: orig.id, filePage: orig.pageId === null ? index + 1 : 1 };
  const page = files.find((x) => x.kind === 'page' && x.pageId === pageId);
  return { fileId: page?.id ?? null, filePage: 1 };
};

const toSavedDocument = (
  page: ReadPage,
  revision: number,
  position: number,
  claims: readonly ReadClaim[],
  file: { fileId: string | null; filePage: number },
  transform: PageTransform,
  title?: string,
): SavedDocument => ({
  id: `${page.pageId}@${revision}`,
  kind: 'text',
  sourceId: null,
  sourceDigest: null,
  title: title ?? `Page ${position + 1}`,
  pageId: page.pageId,
  position,
  reading: page.reading,
  transform,
  fileId: file.fileId,
  filePage: file.filePage,
  detail: { gaps: page.gaps, hidden: page.hidden } satisfies SavedPageDetail,
  lines: page.lines.map(toSavedLine),
  claims: claimsForPage(claims, page.pageId).map(toSavedClaim),
});

/** The title that stands right above the first real text, so a letterhead or a logo is never taken for it. Null when there is none. */
export function firstHeading(read: { view: DocumentView }): string | null {
  const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
  const all = read.view.sections, body = all.findIndex((s) => s.explanation.state === 'explained' || (s.block.kind === 'paragraph' && words(s.block.text) >= 12));
  const isTitle = (s: DocumentView['sections'][number]) => (s.block.kind === 'heading' || s.block.kind === 'paragraph') && s.explanation.state !== 'explained' && !s.block.text.includes('▨')
    && words(s.block.text) >= 2 && words(s.block.text) <= 14 && !/(?:[.।,;]|कि|that)$/iu.test(s.block.text.trim()) && !/@|\d{6,}/.test(s.block.text)
    // "Date 28-12-2026" and "Bill no. 47" say when and which, not what.
    && !/^\s*(?:dated?|(?:bill|invoice|receipt|notice|ref(?:erence)?)?\s*(?:no|number)|दिनांक|तिथि|तारीख|(?:सूचना|बिल|क्रम)?\s*संख्या)[\s.:#-]+\S*\d/iu.test(s.block.text);
  const h = (body < 0 ? [] : all.slice(0, body).reverse()).find(isTitle) ?? all.find((s) => s.block.kind === 'heading' && isTitle(s));
  if (!h) return null;
  const line = h.block.text.replace(/\s+/g, ' ').trim();
  const chars = [...line];
  return chars.length <= 60 ? line : `${chars.slice(0, 60).join('').replace(/\s+\S*$/u, '')}…`;
}

/** First heading, or "Paper of {date}". Never a file name. */
export function paperTitle(read: { view: DocumentView }, language: Language = 'en'): string {
  return firstHeading(read) ?? translate(language, 'doc.titleDate', { date: sayDate(language, read.view.asOf) });
}

const cleanTitle = (raw: string, read: { view: DocumentView }): string => {
  const trimmed = raw.trim();
  const looksLikeFile = FILE_NAME_RE.test(trimmed) || trimmed.includes('/') || trimmed.includes('\\');
  return trimmed && !looksLikeFile ? trimmed : paperTitle(read);
};

export interface NewDocumentCaseInput {
  id: string;
  goal: Goal;
  title: string;
  stagingId?: string;
  read: { view: DocumentView; pages: ReadPage[] };
  files: StoredFile[];
  keep: Keep;
  transforms?: Readonly<Record<string, PageTransform>>;
}

export function newDocumentCase(a: NewDocumentCaseInput): NewCase {
  const { view, pages } = a.read;
  const documents = pages.map((page, index) =>
    toSavedDocument(
      page,
      1,
      index,
      view.claims,
      fileForPage(a.files, a.keep, page.pageId, index),
      a.transforms?.[page.pageId] ?? NO_TURN,
    ),
  );
  const evaluation: SavedEvaluation = {
    checkedOn: view.asOf,
    rulesVersion: DOCUMENT_RULES_VERSION,
    sourceVersions: {},
    status: view.status,
    attention: view.attention,
    result: view,
  };
  return {
    id: a.id,
    kind: 'text',
    form: 'document',
    goal: a.goal,
    title: cleanTitle(a.title, a.read),
    documents,
    facts: [],
    evaluation,
    keep: a.keep,
    ...(a.stagingId ? { stagingId: a.stagingId } : {}),
  };
}

/** The source of a watched paper published something. That is all that is said: the paper is not judged, and nothing in it changes. */
export function paperNews(c: OpenCase, e: EventRecord): Change | null {
  if (c.form !== 'document' || e.release.simulated) return null;
  return { note: { kind: 'source-news', event: e.key, type: e.event.type, simulated: 0 }, evaluation: c.evaluation, asks: true };
}

export interface PageMatch { page: number; match: Exclude<Match, { kind: 'unknown' }> }
/** Each page by itself against the notices whose whole text is in the app. Empty when none of them is like a notice we hold. */
export const matchPages = (pages: readonly PaperPage[], known: readonly KnownVersion[] = KNOWN): PageMatch[] => pages.flatMap((p) => {
  const match = matchNotice([...p.page.lines.map((l) => ({ text: l.text, doubtful: l.state !== 'read' }))], known);
  return match.kind === 'unknown' ? [] : [{ page: p.position, match }];
});

export interface PaperPage {
  documentId: string;
  pageId: string;
  position: number;
  reading: number;
  title: string;
  fileId: string | null;
  filePage: number;
  transform: PageTransform;
  page: ReadPage;
  claims: ReadClaim[];
}

export interface OpenedPaper {
  view: DocumentView;
  pages: PaperPage[];
}

const docToReadPage = (d: SavedDocument, index: number): { pageId: string; reading: number; position: number; page: ReadPage } => {
  const pageId = d.pageId ?? d.id;
  const reading = d.reading ?? 1;
  const position = d.position ?? index;
  const detail = (d.detail && typeof d.detail === 'object' ? (d.detail as Partial<SavedPageDetail>) : null);
  const page: ReadPage = {
    pageId,
    reading,
    lines: d.lines.map((l) => fromSavedLine(l, pageId, reading)),
    gaps: Array.isArray(detail?.gaps) ? detail.gaps : [],
    hidden: detail?.hidden ?? 'not-available',
  };
  return { pageId, reading, position, page };
};

/** Opens a saved paper case (or an older revision's documents) into the DocumentView and its pages with file/transform info. */
export function openPaper(c: OpenCase, override?: { view: DocumentView; documents: readonly SavedDocument[] }): OpenedPaper {
  if (c.form !== 'document') throw new Error('openPaper can only be used on a document case');
  const view = (override?.view ?? c.evaluation.result) as DocumentView;
  if (!view || view.kind !== 'document') throw new Error('openPaper expected a document view');
  const docs = override?.documents ?? c.documents;
  const pages: PaperPage[] = docs.map((d, index) => {
    const info = docToReadPage(d, index);
    return {
      documentId: d.id,
      pageId: info.pageId,
      position: info.position,
      reading: info.reading,
      title: d.title,
      fileId: d.fileId ?? null,
      filePage: d.filePage ?? 1,
      transform: d.transform ?? NO_TURN,
      page: info.page,
      claims: (d.claims ?? []).map(fromSavedClaim),
    };
  });
  return { view, pages };
}

function hiddenOf(pages: readonly ReadPage[]): DocumentView['hidden'] {
  if (pages.length > 0 && pages.every((p) => p.hidden === 'compared')) return 'compared';
  if (pages.every((p) => p.hidden === 'none' || p.hidden === 'not-available')) return 'picture-only';
  return 'partly';
}

function applyTypedLine(page: ReadPage, t: TypedLine): ReadPage {
  let lines = page.lines.map((l) => ({ ...l }));
  let gaps = [...page.gaps];
  const words = t.text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, i, a) => ({
      text: w,
      box: [t.box[0] + (i * t.box[2]) / a.length, t.box[1], t.box[2] / a.length, t.box[3]] as PageBox,
      confidence: null,
    }));
  const byId = t.line !== null ? lines.findIndex((l) => l.id === t.line) : -1;
  const at = byId >= 0 ? byId : lines.findIndex((l) => iou(l.box, t.box) > 0.5);
  if (at >= 0) {
    const old = lines[at]!;
    lines[at] = { ...old, text: t.text, words, state: 'read', source: 'user', doubts: [], readings: [], box: t.box };
  } else {
    const number = lines.reduce((m, l) => Math.max(m, l.number), 0) + 1;
    lines = [
      ...lines,
      { id: `${page.pageId}/${page.reading}/${number}`, number, box: t.box, words, source: 'user', state: 'read', text: t.text, doubts: [], readings: [] },
    ];
  }
  gaps = gaps.filter(
    (g) =>
      iou(g.box, t.box) < 0.3 &&
      !(g.box[0] >= t.box[0] && g.box[1] >= t.box[1] && g.box[0] + g.box[2] <= t.box[0] + t.box[2] && g.box[1] + g.box[3] <= t.box[1] + t.box[3]),
  );
  return { ...page, lines, gaps };
}

function viewFromPages(pages: readonly ReadPage[], checkedOn: string): DocumentView {
  const blocks = layout(pages);
  const claims = readClaims(blocks, pages);
  const findings = checkPages(pages, blocks, claims);
  const coverage = coverageOf(pages, blocks);
  const sections = blocks.filter((b) => b.kind !== 'page-furniture').map((block) => ({ block, explanation: explainBlock(block, blocks, claims, pages) }));

  const lineById = new Map<LineRef, ReadLine>();
  for (const p of pages) for (const l of p.lines) lineById.set(l.id, l);
  const nothing = coverage.seen === 0;
  const doubtful = coverage.unread + coverage.uncertain + coverage.gaps > 0;
  const status: DocumentView['status'] = nothing ? 'nothing-read' : doubtful ? 'partly-read' : 'read';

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

  let attention = findings.some((f) => f.kind === 'weekday-mismatch' || f.kind === 'hidden-text-differs') || (ask !== null && ask.why === 'value');
  for (const p of pages) {
    p.lines.forEach((l, i) => {
      if (l.state === 'read') return;
      if (isMaterial(l.text) || l.words.some((w) => isMaterial(w.text)) || isMaterial(p.lines[i - 1]?.text ?? null) || isMaterial(p.lines[i + 1]?.text ?? null)) attention = true;
    });
    for (const g of p.gaps.filter((x) => x.why !== 'edge')) {
      const near = p.lines.filter((l) => l.text !== null && Math.abs(l.box[1] - g.box[1]) <= 0.1);
      if (near.length === 0 || near.some((l) => isMaterial(l.text))) attention = true;
    }
  }

  const retake = pages.some((p) => p.gaps.some((g) => g.why === 'edge'));
  const action: DocumentView['action'] = nothing
    ? 'retake-page'
    : ask
      ? 'show-region'
      : attention && doubtful
        ? retake
          ? 'retake-page'
          : 'type-line'
        : findings.some((f) => f.kind === 'weekday-mismatch')
          ? 'check-date'
          : findings.some((f) => f.kind === 'page-missing' || f.kind === 'annex-missing')
            ? 'add-page'
            : 'none-needed';
  const warning: DocumentView['warning'] = doubtful
    ? 'parts-unread'
    : findings.some((f) => f.kind === 'hidden-text-differs' || f.kind === 'hidden-text-not-compared')
      ? 'hidden-text'
      : 'not-a-decision';
  const first = plain[0] ?? claims[0];

  return {
    kind: 'document',
    level: sections.some((s) => s.explanation.state === 'explained') ? 'explained' : 'found',
    status,
    comparison: 'not-run',
    hidden: hiddenOf(pages),
    asOf: checkedOn,
    claims,
    sections,
    findings,
    coverage,
    source: ask ? (plain.find((c) => c.box === ask!.box)?.lines[0] ?? first?.lines[0] ?? null) : (first?.lines[0] ?? null),
    action,
    ask,
    warning,
    attention,
  };
}

export interface SavePagesArgs {
  caseId: string;
  expected: number;
  changed: SavedDocument[];
  change: Change;
}

/** Builds the arguments for `vault.savePages`: new revision, source `'user'`, only the changed page. */
export function typeLine(c: OpenCase, typed: TypedLine): SavePagesArgs {
  if (c.form !== 'document') throw new Error('typeLine can only be used on a document case');
  const text = typed.text.trim();
  if (!text) throw new Error('a typed line cannot be empty');
  const opened = openPaper(c);
  const idx = opened.pages.findIndex((p) => p.pageId === typed.pageId);
  if (idx < 0) throw new Error(`page ${typed.pageId} not found in case ${c.id}`);
  const target = opened.pages[idx]!;
  const updatedPage = applyTypedLine(target.page, { ...typed, text });
  const allPages = opened.pages.map((p, i) => (i === idx ? updatedPage : p.page));
  const view = viewFromPages(allPages, c.evaluation.checkedOn);
  const nextRevision = c.revision + 1;
  const changedDoc = toSavedDocument(
    updatedPage,
    nextRevision,
    target.position,
    view.claims,
    { fileId: target.fileId, filePage: target.filePage },
    target.transform,
    target.title,
  );
  const evaluation: SavedEvaluation = {
    checkedOn: view.asOf,
    rulesVersion: DOCUMENT_RULES_VERSION,
    sourceVersions: c.evaluation.sourceVersions,
    status: view.status,
    attention: view.attention,
    result: view,
  };
  return {
    caseId: c.id,
    expected: c.revision,
    changed: [changedDoc],
    change: {
      note: { kind: 'pages', action: 'typed', pageId: typed.pageId, line: typed.line ?? '' },
      evaluation,
    },
  };
}

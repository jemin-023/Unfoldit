/**
 * One question about one saved paper, answered with the paper's own words and their place on the page. Fixed rules, no model.
 * A section answers only when every telling word of the question stands in one of its sentences or in the heading above it, and when it holds the kind of
 * value that was asked for. Anything less is shown apart, as something near. Nothing found is "not verified" as long as any part was not read.
 */
import { splitSentences, type ClaimKind } from './reading/claims.ts';
import type { DocumentView } from './reading/document.ts';
import type { Explained } from './reading/explain.ts';
import type { Block } from './reading/layout.ts';
import type { LineRef, ReadLine, ReadPage } from './reading/page.ts';

export interface PaperPassage {
  block: string;
  /** The line to open first. It is always one of `lines`. */
  best: LineRef;
  lines: LineRef[];
  quote: string; how: 'found' | 'explained'; explanation: Explained | null;
  /** A part of it was read in two ways, or not at all. */
  doubtful: boolean;
}
export type PaperAnswer =
  | { kind: 'answer'; passages: PaperPassage[]; complete: boolean }
  /** `unread`: the first place that was not read, or null when a whole page is missing. */
  | { kind: 'not-verified'; near: PaperPassage[]; unread: LineRef | null }
  | { kind: 'not-found'; near: PaperPassage[] }
  | { kind: 'unclear'; why: 'empty' | 'too-long' | 'no-words' };

export const MAX_QUESTION = 300;
const MOST = 4, NEAR = 2;

const plain = (s: string): string => s.normalize('NFKC').toLowerCase().replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966)).replace(/[\u0AE6-\u0AEF]/g, (c) => String(c.charCodeAt(0) - 0x0ae6)).replace(/(\d),(?=\d)/g, '$1');
const wordsOf = (s: string): string[] => plain(s).replace(/['’]s\b/gu, '').match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];

/** Words that ask, join or point. They say nothing about what is asked for. */
const EMPTY = new Set(('a an the of to by for at on in from with within and or but as if than then is are was were be been being am has have had do does did will shall would should can could may might must '
  + 'i me my we us our you your he she they them their it its this that these those there here what which who whom whose when where why how much many long any some all each every not no '
  + 'tell show find give say says said please about paper document notice letter page need want know get got happen happens '
  + 'क्या कब कहाँ कहां कौन कौनसा कौनसी किस किसे किसको कैसे क्यों कितना कितनी कितने है हैं था थे थी का के की को से में पर तक या और यह वह ये वे मुझे मेरा मेरी मेरे हम हमें आप इस उस इसमें होगा होगी होंगे करना करनी करने कर हो ही भी नहीं बताओ बताइए लिए '
  + 'શું ક્યારે ક્યાં કોણ કેટલું કેટલી કેટલા કેવી કેમ છે છે. નું ની ના નો ને માં પર થી અને કે આ તે મારે મારું મારી મને માટે').split(' '));
/** Words that mean the same in a paper. */
const SAME: readonly (readonly string[])[] = [
  ['fee', 'fees', 'charge', 'charges', 'शुल्क', 'फीस', 'फ़ीस', 'ફી'], ['pay', 'pays', 'paid', 'payment', 'payments', 'payable', 'भुगतान'], ['refund', 'refunds', 'refunded', 'refundable', 'वापसी', 'रिफंड'],
  ['fine', 'fines', 'penalty', 'penalties', 'जुर्माना', 'दंड'], ['student', 'students', 'छात्र', 'छात्रों'], ['hostel', 'hostels', 'छात्रावास', 'हॉस्टल'], ['admission', 'admissions', 'प्रवेश', 'दाखिला'],
  ['withdraw', 'withdraws', 'withdrawn', 'withdrawal', 'withdrawing'], ['apply', 'applies', 'application', 'applications', 'applying', 'आवेदन'], ['submit', 'submits', 'submitted', 'submission', 'submitting'],
  ['open', 'opens', 'opening'], ['close', 'closes', 'closed', 'closing'], ['begin', 'begins', 'start', 'starts', 'starting'],
];
const GROUP = new Map(SAME.flatMap((g) => g.map((w) => [w, g[0]!] as const)));
const root = (w: string): string => GROUP.get(w) ?? (/^[a-z]{4,}$/.test(w) && w.endsWith('s') && !w.endsWith('ss') ? (GROUP.get(w.slice(0, -1)) ?? w.slice(0, -1)) : w);
/** The same word with another ending: withdraw and withdrawal. Short words and numbers have to be equal. */
const alike = (a: string, b: string): boolean => a === b || (!/\d/.test(a + b) && Math.min(a.length, b.length) >= 5 && Math.abs(a.length - b.length) <= 3 && (a.startsWith(b) || b.startsWith(a)));

type Wanted = { kinds: readonly ClaimKind[]; soft: ReadonlySet<string> } | null;
const set = (s: string) => new Set(s.split(' ').map(root));
const KINDS: readonly { ask: RegExp; kinds: readonly ClaimKind[]; soft: ReadonlySet<string> }[] = [
  { ask: /\b(?:how long|how many (?:days|weeks|months|years|hours|minutes))\b|कितने (?:दिन|महीने|साल|घंटे|सप्ताह)|कब तक का समय/u, kinds: ['duration', 'range'], soft: set('long days day weeks week months month years year hours hour minutes minute time period last lasts दिन महीने साल घंटे सप्ताह समय') },
  { ask: /\b(?:when|deadline|due|(?:last|closing|final|latest|which|what) (?:date|day))\b|कब|तिथि|तारीख|तारीख़|दिनांक|ક્યારે|તારીખ/u, kinds: ['date'], soft: set('date dates day days deadline due last final latest closing तिथि तारीख तारीख़ दिनांक अंतिम आखिरी તારીખ છેલ્લી') },
  { ask: /\b(?:how much|amount|cost|costs|price|percent|percentage)\b|कितन[ाी]|राशि|रकम|કેટલ[ીુ]/u, kinds: ['money', 'percent', 'range'], soft: set('amount sum cost costs price percent percentage money rupees राशि रकम रुपये प्रतिशत રૂપિયા') },
];
const wanted = (q: string): Wanted => KINDS.find((k) => k.ask.test(q)) ?? null;
/** Which of several dates is a last one. */
const LAST = /\b(?:last|final|latest|closing|due|deadline|by|before|until|till|on or before)\b|अंतिम|आखिरी|तक/u;

const LIMIT = /^(?:except|excluding|unless|however|but|provided|only|notwithstanding|परंतु|लेकिन|किंतु|सिवाय|बशर्ते)(?![\p{L}\p{M}])/iu;
interface Unit { text: string; words: Set<string>; lines: LineRef[] }
interface Section { block: Block; explained: Explained | null; heading: Set<string>; units: Unit[]; lines: LineRef[]; quote: string }

function sectionsOf(view: DocumentView, byId: ReadonlyMap<LineRef, ReadLine>): Section[] {
  const out: Section[] = [];
  let heading = new Set<string>(), fresh = false;
  view.sections.forEach(({ block, explanation }, at) => {
    const own = block.lines.filter((id) => byId.has(id));
    if (!own.length) return;
    if (block.kind === 'heading') { const w = wordsOf(block.text).map(root); heading = new Set(fresh ? [...heading, ...w] : w); fresh = true; return; }
    fresh = false;
    const units: Unit[] = [];
    let lines = own, quote = block.text;
    if (block.table) {
      const { cells, header } = block.table, number = (n: number) => own.find((id) => byId.get(id)!.number === n);
      for (let r = 0; r < block.table.rows; r++) {
        const row = cells.filter((c) => c.row === r).sort((a, b) => a.column - b.column), ids = [...new Set(row.flatMap((c) => c.lines.flatMap((n) => number(n) ?? [])))];
        if (!ids.length || (header && row.every((c) => c.text === null || header.includes(c.text)))) continue;
        const text = [...(header ?? []), ...row.map((c) => c.text ?? '▨')].join(' | ');
        units.push({ text, words: new Set(wordsOf(text).map(root)), lines: ids });
      }
    } else {
      const parts: { id: LineRef; from: number; to: number }[] = [];
      let whole = '';
      for (const id of own) { const t = byId.get(id)!.text?.trim() ?? '▨', from = whole ? whole.length + 1 : 0; whole = whole ? `${whole} ${t}` : t; parts.push({ id, from, to: from + t.length }); }
      for (const [a, b] of splitSentences(whole)) { const text = whole.slice(a, b); units.push({ text, words: new Set(wordsOf(text).map(root)), lines: parts.filter((p) => p.to > a && p.from < b).map((p) => p.id) }); }
      quote = whole;
      // An exception that opens the next section belongs to this one.
      const next = view.sections[at + 1]?.block;
      if (next && (next.kind === 'paragraph' || next.kind === 'list-item') && LIMIT.test(next.text.trim())) { const more = next.lines.filter((id) => byId.has(id)); lines = [...own, ...more]; quote = `${whole} ${more.map((id) => byId.get(id)!.text?.trim() ?? '▨').join(' ')}`; }
    }
    out.push({ block, explained: explanation.state === 'explained' ? explanation : null, heading, units, lines, quote });
  });
  return out;
}

export function askPaper(view: DocumentView, pages: readonly ReadPage[], question: string): PaperAnswer {
  const q = question.trim();
  if (!q) return { kind: 'unclear', why: 'empty' };
  if ([...q].length > MAX_QUESTION) return { kind: 'unclear', why: 'too-long' };
  const want = wanted(plain(q)), all = [...new Set(wordsOf(q).filter((w) => !EMPTY.has(w)).map(root))];
  const telling = all.filter((w) => !want?.soft.has(w)), soft = all.filter((w) => want?.soft.has(w));
  if (!telling.length && !soft.length) return { kind: 'unclear', why: 'no-words' };

  const byId = new Map(pages.flatMap((p) => p.lines.map((l) => [l.id, l] as const))), has = (words: ReadonlySet<string>, w: string) => words.has(w) || [...words].some((x) => alike(x, w));
  const lastOnly = want?.kinds.includes('date') && soft.some((w) => ['last', 'final', 'latest', 'closing', 'due', 'deadline', 'अंतिम', 'आखिरी', 'છેલ્લી'].includes(w)) && !telling.length;
  const answers: PaperPassage[] = [], near: { score: number; p: PaperPassage }[] = [];
  for (const s of sectionsOf(view, byId)) {
    const claims = view.claims.filter((c) => c.block === s.block.id && (!want || want.kinds.includes(c.kind)));
    const passage = (u: Unit): PaperPassage => {
      const held = claims.find((c) => want && u.text.includes(c.raw))?.lines[0], best = [held, ...u.lines].find((id): id is LineRef => id !== undefined && s.lines.includes(id)) ?? s.lines[0]!;
      const row = s.block.table !== null, lines = row ? u.lines : s.lines;
      return { block: s.block.id, best: lines.includes(best) ? best : lines[0]!, lines, quote: row ? u.text : s.quote, how: s.explained ? 'explained' : 'found', explanation: s.explained, doubtful: lines.some((id) => byId.get(id)!.state !== 'read') };
    };
    let hit: Unit | null = null, close: { score: number; u: Unit } | null = null;
    for (const u of s.units) {
      const inside = telling.filter((w) => has(u.words, w)), above = telling.filter((w) => !inside.includes(w) && has(s.heading, w));
      const value = !want || claims.some((c) => u.text.includes(c.raw));
      // Words from the heading alone would make every sentence below it an answer.
      const full = inside.length + above.length === telling.length && (inside.length > 0 || !telling.length || want !== null);
      if (full && value && (!lastOnly || LAST.test(plain(u.text)))) { hit = u; break; }
      const score = inside.length;
      if (score > 0 && score * 2 >= telling.length && score > (close?.score ?? 0)) close = { score, u };
    }
    if (hit) answers.push(passage(hit)); else if (close) near.push({ score: close.score, p: passage(close.u) });
  }
  const cov = view.coverage, complete = cov.seen > 0 && cov.unread + cov.uncertain + cov.gaps === 0 && !view.findings.some((f) => f.kind === 'page-missing' || f.kind === 'annex-missing');
  if (answers.length) return { kind: 'answer', passages: answers.slice(0, MOST), complete: complete && answers.length <= MOST };
  const some = near.sort((a, b) => b.score - a.score).slice(0, NEAR).map((n) => n.p);
  if (complete) return { kind: 'not-found', near: some };
  const lines = pages.flatMap((p) => p.lines);
  return { kind: 'not-verified', near: some, unread: (lines.find((l) => l.state === 'unread') ?? lines.find((l) => l.state === 'uncertain'))?.id ?? null };
}

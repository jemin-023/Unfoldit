/**
 * Reads the words of a Word file and changes some of them. For every character it is known where it stands in the file.
 * A change is written the way Word itself tracks changes, so the user can still reject it in Word. Everything else stays as it was.
 */
import { attribute, contentType, escape, hasMacros, mainPart, MAX_XML, prefixes, relations, scanXml, stretches, type FileRefusal, type OfficePackage } from './xml.ts';

/** Why the words at a place cannot be changed safely. */
export type Lock = 'tracked' | 'field' | 'link' | 'text-box' | 'twice' | 'layout' | 'moved' | 'protected';
/** What the file holds that was not read. */
export type Unread = 'comments' | 'equations' | 'pictures' | 'charts' | 'hidden' | 'embedded' | 'symbols' | 'notes';
export type Where = 'body' | 'table' | 'text-box' | 'footnote' | 'endnote' | 'header' | 'footer';

/** Characters that stand together in one piece of the file. `run` is -1 for a character that was put in to separate the words. */
interface Place { at: number; length: number; plain: boolean; start: number; end: number; part: number; run: number; piece: number; barrier: number; lock: Lock | null }
interface Piece { start: number; end: number; from: number; to: number }
interface Run { index: number; part: number; start: number; contentAt: number; end: number; pieces: Piece[]; tag: string; look: string; close: string; piece: string; lock: Lock | null }
export interface Paragraph { start: number; end: number; where: Where; number: number; row?: number; cell?: number }
export interface WordText { kind: 'read'; text: string; paragraphs: Paragraph[]; unread: Unread[]; places: Place[]; runs: Run[]; parts: string[]; locked: 'signed' | 'protected' | null }
export type WordResult = WordText | { kind: 'refused'; reason: FileRefusal };

const WORD = ['http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'http://purl.oclc.org/ooxml/wordprocessingml/main'];
const KNOWN: Record<string, string> = {
  [WORD[0]!]: 'w', [WORD[1]!]: 'w', 'http://schemas.openxmlformats.org/markup-compatibility/2006': 'mc',
  'http://schemas.openxmlformats.org/officeDocument/2006/math': 'm', 'http://purl.oclc.org/ooxml/officeDocument/math': 'm', 'http://schemas.openxmlformats.org/drawingml/2006/chart': 'c', 'http://purl.oclc.org/ooxml/drawingml/chart': 'c',
};
/** What may stand between two pieces of one word without meaning anything: a spelling mark, a bookmark, the end of a comment. */
const QUIET = new Set(['w:proofErr', 'w:bookmarkStart', 'w:bookmarkEnd', 'w:commentRangeStart', 'w:commentRangeEnd', 'w:lastRenderedPageBreak']);
const SKIP = new Set(['w:del', 'w:moveFrom', 'mc:Fallback', 'w:instrText', 'w:delText', 'w:delInstrText', 'w:sectPr', 'w:tblPr', 'w:tblGrid', 'w:trPr', 'w:tcPr', 'w:tblPrEx']);
const LOCKS: Record<string, Lock> = { 'w:ins': 'tracked', 'w:moveTo': 'tracked', 'w:hyperlink': 'link', 'w:fldSimple': 'field', 'w:txbxContent': 'text-box', 'mc:Choice': 'twice' };
const on = (v: string | null) => v === null || !/^(?:0|false|off)$/.test(v);

/** One paragraph while it is being read. */
interface Draft { places: (Omit<Place, 'at'> & { text: string; note?: string })[]; where: Where; row: number | null; cell: number; joins: boolean }

class Reader {
  readonly paragraphs: Draft[] = []; readonly runs: Run[] = []; readonly unread = new Set<Unread>();
  #rows = 0;
  /** Reads one part. Notes are cut into their own lists, by their number in the file. */
  part(xml: string, index: number, story: Where, notes?: Map<string, Draft[]>): boolean {
    let names = new Map<string, string>(), good = true, skip = 0, barrier = 1;
    const said = (name: string) => { const i = name.indexOf(':'), v = names.get(i < 0 ? '' : name.slice(0, i)); return v === undefined ? name : `${v}:${name.slice(i + 1)}`; };
    let run: (Run & { hidden: boolean }) | null = null;
    /** A text box stands inside a run and has runs of its own. */
    const outside: ((Run & { hidden: boolean }) | null)[] = [], locks: Lock[] = [], fields: ('code' | 'result')[] = [], stack: Draft[] = [], open: { name: string; lock: boolean }[] = [];
    let at = { where: story, row: null as number | null, cell: 0, tables: 0 }; const outer: (typeof at)[] = [];
    let inLook = 0, mark = 0, text: { start: number; keep: boolean } | null = null, list = this.paragraphs, content = false;
    const prefix = () => [...names].find(([, v]) => v === 'w')?.[0] ?? '';
    const lock = (): Lock | null => (fields.length ? 'field' : run?.lock ?? locks.at(-1) ?? null);
    const put = (t: string, more: Partial<Draft['places'][number]> = {}) => { const p = stack.at(-1); if (p && !skip && !fields.includes('code') && !run?.hidden) p.places.push({ text: t, length: t.length, plain: false, start: 0, end: 0, part: index, run: -1, piece: -1, barrier: ++barrier, lock: 'layout', ...more }); };
    const attr = (start: number, end: number, name: string) => attribute(xml.slice(start, end), `${prefix()}:${name}`);

    const opened = (raw: string, start: number, end: number, empty: boolean) => {
      if (xml.slice(start, end).includes('xmlns')) for (const [p, uri] of prefixes(xml.slice(start, end))) {
        const k = KNOWN[uri];
        if (names.has(p) && names.get(p) !== k) { if (k || names.get(p) === 'w') good = false; } else if (k) names = new Map(names).set(p, k);
      }
      const name = said(raw), leave = () => { if (!empty) skip++; };
      if (skip) { if (!empty) { open.push({ name, lock: false }); skip++; } return; }
      open.push({ name, lock: false });
      if (inLook) {
        if (!empty) inLook++;
        if (run && inLook <= 2) { if (name === 'w:vanish' && on(attr(start, end, 'val'))) run.hidden = true; if (name === 'w:rPrChange') run.lock = 'tracked'; }
      } else if (mark) {
        if (!empty) mark++;
        // A deleted end of paragraph: the next one goes on in the same line.
        if (/^w:(?:del|moveFrom)$/.test(name) && open.at(-2)?.name === 'w:rPr' && open.at(-3)?.name === 'w:pPr') stack.at(-1)!.joins = true;
      } else if (name === 'w:t' && run) {
        if (!empty) text = { start: end, keep: attribute(xml.slice(start, end), 'xml:space') === 'preserve' };
      } else if (name === 'w:rPr' && run) { if (!empty) inLook = 1; }
      else if (name === 'w:pPr') { if (!empty) mark = 1; }
      else if (name === 'w:r') {
        const p = prefix();
        if (!empty) { outside.push(run); run = { index: this.runs.length, part: index, start, contentAt: end, end: 0, pieces: [], tag: xml.slice(start, end), look: '', close: `</${raw}>`, piece: `${p}:`, lock: p ? null : 'layout', hidden: false }; this.runs.push(run); }
      } else if (name === 'w:p') {
        barrier++;
        const d: Draft = { places: [], where: at.where, row: at.row, cell: at.cell, joins: false };
        list.push(d); if (!empty) stack.push(d);
      } else if (QUIET.has(name)) { /* nothing */ }
      else if (SKIP.has(name)) { barrier++; leave(); }
      else {
        barrier++;
        const l = LOCKS[name];
        if (l && !empty) { locks.push(l); open.at(-1)!.lock = true; }
        if (name === 'w:tab' || name === 'w:ptab') { if (run) put('\t'); }
        else if (name === 'w:br' || name === 'w:cr') put('\n');
        else if (name === 'w:noBreakHyphen') put('-');
        else if (name === 'w:sym') { put('□'); if (stack.length) this.unread.add('symbols'); }
        else if (name === 'w:fldChar') { const t = attr(start, end, 'fldCharType'); if (t === 'begin') fields.push('code'); else if (t === 'separate' && fields.length) fields[fields.length - 1] = 'result'; else if (t === 'end') fields.pop(); }
        else if (name === 'w:footnoteReference' || name === 'w:endnoteReference') { if (!on(attr(start, end, 'customMarkFollows') ?? '0')) put('', { note: `${name === 'w:footnoteReference' ? 'f' : 'e'}${attr(start, end, 'id')}` }); }
        else if (name === 'w:commentReference') this.unread.add('comments');
        else if (name === 'm:oMath') { this.unread.add('equations'); put('□'); leave(); }
        else if (/(?:^|:)(?:blip|imagedata)$/.test(name)) this.unread.add('pictures');
        else if (name === 'c:chart') this.unread.add('charts');
        else if (name === 'w:object') { this.unread.add('embedded'); leave(); }
        else if (name === 'w:altChunk') this.unread.add('embedded');
        else if (name === 'w:tbl') { at.tables++; if (at.tables === 1) at.where = at.where === 'body' ? 'table' : at.where; }
        else if (name === 'w:tr' && at.tables === 1) { at.row = ++this.#rows; at.cell = 0; }
        else if (name === 'w:tc' && at.tables === 1) at.cell++;
        else if (name === 'w:txbxContent' && !empty) { outside.push(run); run = null; outer.push(at); at = { where: 'text-box', row: null, cell: 0, tables: 0 }; }
        else if ((name === 'w:footnote' || name === 'w:endnote') && notes) { list = []; notes.set(attr(start, end, 'id') ?? '', list); if ((attr(start, end, 'type') ?? 'normal') !== 'normal') leave(); }
        // A box that is filled from elsewhere, that the author locked, or that still shows its placeholder would not keep the change. Word even takes some away.
        else if (/^w:(?:dataBinding|lock|dropDownList|comboBox|date|docPartObj|showingPlcHdr|temporary)$/.test(name) && open.at(-2)?.name === 'w:sdtPr') { const box = open.findLast((x) => x.name === 'w:sdt'); if (box && !box.lock) { box.lock = true; locks.push('field'); } }
        else if (name === 'w:body') content = true;
      }
      if (empty) open.pop();
    };
    const closed = (raw: string, start: number, end: number) => {
      const top = open.pop(), name = top?.name ?? said(raw);
      if (skip) { skip--; if (!skip) barrier++; return; }
      if (inLook) { inLook--; if (!inLook && run) { run.look = xml.slice(run.contentAt, end); run.contentAt = end; } return; }
      if (mark) { mark--; return; }
      if (name === 'w:t' && text && run) { this.#text(xml, text, start, end, run, stack.at(-1), skip > 0 || fields.includes('code'), barrier, lock()) || (good = false); text = null; return; }
      if (name === 'w:r' && run) { run.end = end; run = outside.pop() ?? null; return; }
      if (QUIET.has(name)) return;
      barrier++;
      if (top?.lock) locks.pop();
      if (name === 'w:p') stack.pop();
      else if (name === 'w:tbl') { at.tables--; if (!at.tables) { at.row = null; at.cell = 0; if (at.where === 'table') at.where = 'body'; } }
      else if (name === 'w:txbxContent') { at = outer.pop() ?? at; run = outside.pop() ?? null; }
      else if (name === 'w:footnote' || name === 'w:endnote') list = this.paragraphs;
    };
    // Tags that open and close an unknown element inside a skipped part are only counted.
    const whole = scanXml(xml, { open: opened, close: closed, text: () => undefined });
    return whole && good && (story !== 'body' || content);
  }
  /** The words of one piece. White space at its ends counts only when the file says so. */
  #text(xml: string, t: { start: number; keep: boolean }, stop: number, end: number, run: Run & { hidden: boolean }, p: Draft | undefined, unseen: boolean, barrier: number, lock: Lock | null): boolean {
    let from = t.start, to = stop;
    if (!t.keep) { while (from < to && /[ \t\r\n]/.test(xml[from]!)) from++; while (to > from && /[ \t\r\n]/.test(xml[to - 1]!)) to--; }
    const piece = run.pieces.push({ start: xml.lastIndexOf('<', t.start - 1), end, from, to }) - 1, list = stretches(xml, from, to);
    if (!list) return false;
    if (run.hidden && to > from) this.unread.add('hidden');
    if (!p || unseen || run.hidden) return true;
    for (const s of list) p.places.push({ text: s.text.replace(/[\t\r\n]/g, ' ').replaceAll('\uFFFD', '□'), length: s.text.length, plain: s.plain, start: s.start, end: s.end, part: run.part, run: run.index, piece, barrier, lock });
    return true;
  }
}

export function readDocx(file: OfficePackage): WordResult {
  if (hasMacros(file)) return { kind: 'refused', reason: 'macros' };
  const main = mainPart(file);
  if (!main || file.xml[main] === undefined) return { kind: 'refused', reason: main === null && !file.names.length ? 'damaged' : 'wrong-kind' };
  if (!/wordprocessingml\.document\.main\+xml$/.test(contentType(file, main))) return { kind: 'refused', reason: 'wrong-kind' };
  const to = relations(file, main).filter((r) => !r.external && file.xml[r.target] !== undefined), of = (type: string) => to.filter((r) => r.type === type).map((r) => r.target);
  // Headers in the order in which the document names them.
  const order = [...new Set([...file.xml[main]!.matchAll(/<[^<>]*:(?:header|footer)Reference\b[^<>]*>/g)].map((m) => to.find((r) => new RegExp(`:id\\s*=\\s*["']${r.id}["']`).test(m[0]))?.target).filter((x) => x !== undefined))];
  const stories: [string, Where][] = [[main, 'body'], ...of('footnotes').slice(0, 1).map((p): [string, Where] => [p, 'footnote']), ...of('endnotes').slice(0, 1).map((p): [string, Where] => [p, 'endnote']), ...order.map((p): [string, Where] => [p, of('header').includes(p) ? 'header' : 'footer'])];
  if (stories.reduce((n, [p]) => n + file.xml[p]!.length, 0) > MAX_XML) return { kind: 'refused', reason: 'too-large' };

  const reader = new Reader(), notes = new Map<string, Draft[]>();
  for (const [i, [part, where]] of stories.entries()) {
    const own = where === 'footnote' || where === 'endnote' ? new Map<string, Draft[]>() : undefined;
    if (!reader.part(file.xml[part]!, i, where, own)) return { kind: 'refused', reason: 'damaged' };
    for (const [id, list] of own ?? []) notes.set(`${where[0]}${id}`, list);
  }

  // The notes in the order of their marks in the text. A text with its own "[1]" keeps only its own.
  const body = reader.paragraphs, marks = [...new Set(body.filter((p) => !['header', 'footer'].includes(p.where)).flatMap((p) => p.places.flatMap((x) => (x.note ? [x.note] : []))))];
  const typed = [...body, ...[...notes.values()].flat()].some((p) => /\[\d{1,3}\]/.test(p.places.map((x) => x.text).join(''))), sign = (n: string) => (typed ? '' : `[${marks.indexOf(n) + 1}]`);
  const at = body.findIndex((p) => ['header', 'footer'].includes(p.where)), cut = at < 0 ? body.length : at;
  const noted = marks.flatMap((n) => (notes.get(n) ?? []).map((p, i): Draft => (i || typed ? p : { ...p, places: [{ text: `${sign(n)} `, length: 0, plain: false, start: 0, end: 0, part: 0, run: -1, piece: -1, barrier: 0, lock: 'layout' }, ...p.places] })));
  const all = [...body.slice(0, cut), ...noted, ...body.slice(cut)];

  let text = '', last: Draft | null = null, count = 0;
  const places: Place[] = [], paragraphs: Paragraph[] = [], add = (t: string) => { if (t) places.push({ at: text.length, length: t.length, plain: false, start: 0, end: 0, part: 0, run: -1, piece: -1, barrier: 0, lock: 'layout' }); text += t; };
  for (const p of all) {
    const shown = p.places.some((x) => x.note || x.text.trim()), sameRow = !!last && last.row !== null && last.row === p.row;
    if (!shown && !(sameRow && p.cell !== last!.cell)) { if (last && !p.joins) last.joins = false; continue; }
    const joined = last?.joins ?? false, begins = !last || (!joined && !sameRow);
    if (last && !joined) add(sameRow ? (p.cell === last.cell ? ' ' : ' | ') : '\n\n');
    if (begins) paragraphs.push({ start: text.length, end: text.length, where: p.where, number: ++count, ...(p.row === null ? {} : { row: p.row, cell: p.cell }) });
    for (const { text: t, note, ...x } of p.places) { const s = note ? sign(note) : t; if (s) places.push({ ...x, at: text.length, length: s.length }); text += s; }
    paragraphs.at(-1)!.end = text.length;
    last = p;
  }
  if (!text.trim()) return { kind: 'refused', reason: 'empty' };
  const settings = file.xml[of('settings')[0] ?? ''] ?? '', guard = /<[^<>]*:documentProtection\b[^<>]*>/.exec(settings)?.[0], locked = file.names.some((n) => /^_xmlsignatures\//i.test(n)) ? 'signed' as const : guard && /:enforcement\s*=\s*["'](?:1|true|on)["']/.test(guard) && !/:edit\s*=\s*["'](?:trackedChanges|none)["']/.test(guard) ? 'protected' as const : null;
  return { kind: 'read', text, paragraphs, unread: [...reader.unread].sort(), places, runs: reader.runs, parts: stories.map(([p]) => p), locked };
}

/** Where a place in the text stands in the file, for a person: the paragraph, or the row and cell of a table. */
export const paragraphAt = (d: { paragraphs: readonly Paragraph[] }, at: number): Paragraph | null => d.paragraphs.find((p) => at >= p.start && at < p.end) ?? null;

export interface WordChange { start: number; end: number; text: string }
export interface Written { xml: Record<string, string>; done: WordChange[]; refused: { change: WordChange; reason: Lock | 'signed' }[] }
interface Cut { from: number; to: number; piece: number; insert: { look: string; text: string } | null }

/**
 * Writes the changes as tracked changes by "UnfoldIt". Only the parts that were changed are given back.
 * Each change is taken as a whole or refused as a whole; a refused one takes nothing from the others.
 */
export function changeDocx(file: OfficePackage, d: WordText, changes: readonly WordChange[], when: string): Written {
  const cuts = new Map<number, Cut[]>(), done: WordChange[] = [], refused: Written['refused'] = [];
  const no = (change: WordChange, reason: Lock | 'signed') => { refused.push({ change, reason }); };
  let taken = -1;
  for (const c of [...changes].sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (d.locked) { no(c, d.locked); continue; }
    if (c.start < taken || c.end < c.start || c.end > d.text.length || (c.start === c.end && !c.text)) { no(c, 'moved'); continue; }
    if (/[\n\t]/.test(c.text) || /[\u0000-\u001f\uFFFE\uFFFF]/.test(c.text)) { no(c, 'layout'); continue; }
    const made = c.start === c.end ? insertion(d, c) : replacement(d, c);
    if (typeof made === 'string') { no(c, made); continue; }
    for (const [run, cut] of made) cuts.set(run, [...(cuts.get(run) ?? []), cut]);
    done.push(c); taken = c.end;
  }
  // Every tracked change needs a number that nothing else in the file has.
  const used = new Set<number>(); for (const x of Object.values(file.xml)) for (const m of x.matchAll(/:id\s*=\s*["'](\d{1,10})["']/g)) used.add(Number(m[1]));
  let free = 9000; const id = () => { while (used.has(free)) free++; return free++; };
  const xml: Record<string, string> = {};
  for (const [part, name] of d.parts.entries()) {
    const mine = [...cuts].filter(([r]) => d.runs[r]!.part === part).sort((a, b) => a[0] - b[0]);
    if (!mine.length) continue;
    const old = file.xml[name]!; let out = '', from = 0;
    for (const [r, list] of mine) { const run = d.runs[r]!; out += old.slice(from, run.start) + rewrite(old, run, list, when, id); from = run.end; }
    xml[name] = out + old.slice(from);
  }
  return { xml, done, refused };
}

function replacement(d: WordText, c: WordChange): [number, Cut][] | Lock {
  const over = d.places.filter((p) => p.at < c.end && p.at + p.length > c.start);
  if (!over.length) return 'moved';
  const locked = over.find((p) => p.lock);
  if (locked) return locked.lock!;
  // Between the first and the last character there may be nothing but the ends of pieces.
  if (over.some((p) => p.barrier !== over[0]!.barrier || p.part !== over[0]!.part)) return 'tracked';
  const out: [number, Cut][] = [];
  for (const p of over) {
    const a = Math.max(c.start, p.at) - p.at, b = Math.min(c.end, p.at + p.length) - p.at;
    if (!p.plain && (a !== 0 || b !== p.length)) return 'layout';
    const from = p.plain ? p.start + a : p.start, to = p.plain ? p.start + b : p.end, last = out.at(-1);
    if (last && last[0] === p.run && last[1].piece === p.piece && last[1].to === from) last[1].to = to; else out.push([p.run, { from, to, piece: p.piece, insert: null }]);
  }
  // The new words look like the first of the old ones.
  if (c.text) out.at(-1)![1].insert = { look: d.runs[out[0]![0]]!.look, text: c.text };
  return out;
}
function insertion(d: WordText, c: WordChange): [number, Cut][] | Lock {
  const at = (p: Place, place: number): [number, Cut][] => [[p.run, { from: place, to: place, piece: p.piece, insert: { look: d.runs[p.run]!.look, text: c.text } }]];
  const inside = d.places.find((p) => p.at < c.start && p.at + p.length > c.start);
  if (inside) return inside.lock ?? (inside.plain ? at(inside, inside.start + c.start - inside.at) : 'layout');
  // New words belong to the ones before them, or at the start of a line to the ones after.
  const before = d.places.find((p) => p.at + p.length === c.start), after = d.places.find((p) => p.at === c.start);
  if (before && !before.lock) return at(before, before.end);
  if (after && !after.lock && (!before || before.lock === 'layout')) return at(after, after.start);
  return before?.lock ?? after?.lock ?? 'moved';
}

/** One run, cut at the changed characters. What it looks like is repeated on each side, and what else it holds stays in its place. */
function rewrite(xml: string, run: Run, cuts: readonly Cut[], when: string, id: () => number): string {
  const w = run.piece, about = () => `${w}id="${id()}" ${w}author="UnfoldIt" ${w}date="${when}"`, t = (raw: string, name = 't') => `<${w}${name} xml:space="preserve">${raw}</${w}${name}>`;
  let out = '', now = '';
  const flush = () => { if (now) out += run.tag + run.look + now + run.close; now = ''; };
  let at = run.contentAt;
  for (const [i, p] of run.pieces.entries()) {
    const mine = cuts.filter((c) => c.piece === i).sort((a, b) => a.from - b.from);
    if (!mine.length) continue;
    now += xml.slice(at, p.start).trim() ? xml.slice(at, p.start) : '';
    let from = p.from;
    for (const c of mine) {
      if (c.from > from) now += t(xml.slice(from, c.from));
      flush();
      if (c.to > c.from) out += `<${w}del ${about()}>${run.tag}${run.look}${t(xml.slice(c.from, c.to), 'delText')}${run.close}</${w}del>`;
      if (c.insert) { out += `<${w}ins ${about()}>${run.tag}${c.insert.look}${t(escape(c.insert.text))}${run.close}</${w}ins>`; }
      from = c.to;
    }
    if (p.to > from) now += t(xml.slice(from, p.to));
    at = p.end;
  }
  const rest = xml.slice(at, run.end - run.close.length);
  if (rest.trim()) now += rest;
  flush();
  return out;
}

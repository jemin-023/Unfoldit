/** Reads the shown values of an Excel file and the text of a PowerPoint file, with the place of each. Neither is ever written. */
import type { Unread } from './docx.ts';
import { attribute, contentType, hasMacros, mainPart, MAX_XML, relations, scanXml, unescape, type FileRefusal, type OfficePackage } from './xml.ts';

/** Where a stretch of the text stands: a cell of a sheet, or a shape on a slide. */
export interface Spot { start: number; end: number; sheet?: string; cell?: string; formula?: string; slide?: number; shape?: string }
export type SpotText = { kind: 'read'; text: string; spots: Spot[]; unread: Unread[] } | { kind: 'refused'; reason: FileRefusal };

/** Elements by their plain name. Office writes the same vocabulary under different short names. */
interface Node { name: string; tag: string; text: string; children: Node[] }
function tree(xml: string): Node | null {
  const root: Node = { name: '', tag: '', text: '', children: [] }, stack = [root];
  const good = scanXml(xml, {
    open: (name, start, end, empty) => { const n: Node = { name: name.slice(name.indexOf(':') + 1), tag: xml.slice(start, end), text: '', children: [] }; stack.at(-1)!.children.push(n); if (!empty) stack.push(n); },
    close: () => { stack.pop(); }, text: (start, end) => { stack.at(-1)!.text += xml.slice(start, end); },
  });
  return good ? root.children[0] ?? null : null;
}
const kids = (n: Node | undefined, name: string): Node[] => n?.children.filter((c) => c.name === name) ?? [];
const kid = (n: Node | undefined, ...path: string[]): Node | undefined => path.reduce<Node | undefined>((x, name) => x?.children.find((c) => c.name === name), n);
const all = (n: Node, name: string): Node[] => n.children.flatMap((c) => [...(c.name === name ? [c] : []), ...all(c, name)]);
const at = (n: Node | undefined, name: string): string | null => (n ? attribute(n.tag, name) : null);
/** An attribute whose short name can differ, such as "r:id". */
const linked = (n: Node): string | null => { const m = /\s[\w.-]+:(?:id|embed)\s*=\s*["']([^"']*)["']/.exec(n.tag); return m ? m[1]! : null; };
const words = (n: Node | undefined): string => (n ? unescape(n.text) ?? '' : '');
const off = (v: string | null) => v === '1' || v === 'true';

// Numbers as they are shown

/** Rounds a written number, half away from zero, without the errors of binary fractions. */
function fixed(value: string, decimals: number): string {
  const exact = Number(Number(value).toPrecision(15)), [, sign = '', whole = '0', part = '', power = '0'] = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(exact)) ?? [];
  let digits = whole + part, point = whole.length + Number(power);
  if (point < 0) { digits = '0'.repeat(-point) + digits; point = 0; }
  digits = digits.padEnd(point + decimals + 1, '0');
  const kept = BigInt(digits.slice(0, point + decimals) || '0') + (digits[point + decimals]! >= '5' ? 1n : 0n), text = kept.toString().padStart(decimals + 1, '0');
  const out = decimals ? `${text.slice(0, -decimals)}.${text.slice(-decimals)}` : text;
  return sign && /[1-9]/.test(out) ? `-${out}` : out;
}
const general = (value: string): string => { const n = Number(value), s = String(Number(n.toPrecision(11))); return Number.isFinite(n) && !s.includes('e') ? s : value; };
const BUILT_IN: Record<number, string> = { 1: '0', 2: '0.00', 3: '#,##0', 4: '#,##0.00', 5: '$#,##0', 6: '$#,##0', 7: '$#,##0.00', 8: '$#,##0.00', 9: '0%', 10: '0.00%', 37: '#,##0', 38: '#,##0', 39: '#,##0.00', 40: '#,##0.00', 41: '#,##0', 42: '$#,##0', 43: '#,##0.00', 44: '$#,##0.00', 14: 'yyyy-mm-dd', 15: 'yyyy-mm-dd', 16: 'yyyy-mm-dd', 17: 'yyyy-mm-dd', 18: 'h:mm', 19: 'h:mm', 20: 'h:mm', 21: 'h:mm', 22: 'yyyy-mm-dd h:mm', 45: 'h:mm', 46: 'h:mm', 47: 'h:mm' };
/** One value the way its cell shows it. A way of writing that is not known gives the plain number. */
export function shown(value: string, code: string, from1904 = false): string {
  if (!/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(value)) return value;
  const sections = code.split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/), negative = Number(value) < 0, own = negative && sections.length > 1, section = (own ? sections[1] : sections[0])!;
  // Everything in quotation marks or after a backslash is only text.
  const bare = section.replace(/"[^"]*"|\\.|_.|\*./g, '').replace(/\[[^\]]*\]/g, '');
  if (/[ymdhs]/i.test(bare) && !/[0#]/.test(bare)) return when(Number(value), bare, from1904);
  const pattern = /[#0?][#0?,.]*/.exec(bare)?.[0];
  if (!pattern || /general/i.test(bare) || /[#0?]\s*\/\s*[#0?\d]/.test(bare) || /[eE][+-]/.test(bare) || /,$/.test(pattern) || /\[[<>=]/.test(section)) return general(value);
  const percent = bare.includes('%'), decimals = (/\.([0#?]*)/.exec(pattern)?.[1] ?? '').length, least = (/\.(0*)/.exec(pattern)?.[1] ?? '').length;
  // Moving the point by two places in the written digits, never by a multiplication.
  let n = fixed(percent ? moved(value) : value, decimals);
  if (decimals > least && n.includes('.')) { while (n.length - n.indexOf('.') - 1 > least && n.endsWith('0')) n = n.slice(0, -1); if (n.endsWith('.')) n = n.slice(0, -1); }
  if (/,/.test(pattern)) n = n.replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');
  const text = section.replace(/_.|\*./g, '').replace(/\[\$([^\]-]*)[^\]]*\]/g, '"$1"').replace(/\[[^\]]*\]/g, ''), place = /"[^"]*"|\\.|[#0?][#0?,.]*/g;
  let done = false;
  const out = text.replace(place, (m) => (m[0] === '"' ? m.slice(1, -1) : m[0] === '\\' ? m[1]! : done ? '' : ((done = true), n.replace('-', '')))).trim();
  return negative && /[1-9]/.test(n) ? `-${out.replace(/^[-(]|[-)]$/g, '')}` : out;
}
function moved(value: string): string {
  const [, sign = '', whole = '0', part = ''] = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(Number(Number(value).toPrecision(15)))) ?? [];
  if (!/^-?\d+(?:\.\d+)?$/.test(String(Number(value)))) return String(Number((Number(value) * 100).toPrecision(15)));
  const digits = part.padEnd(2, '0');
  return `${sign}${whole}${digits.slice(0, 2)}${digits.length > 2 ? `.${digits.slice(2)}` : ''}`;
}
function when(n: number, code: string, from1904: boolean): string {
  const days = Math.floor(n) + (from1904 ? 1462 : 0), date = new Date(Date.UTC(1899, 11, 30) + days * 86_400_000), minutes = Math.floor(Math.round((n - Math.floor(n)) * 86_400) / 60);
  // Days before March 1900 are counted wrongly in Excel itself, so they are not turned into a date.
  const day = days < 61 || days > 2_958_465 ? '' : date.toISOString().slice(0, 10), time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  return (/[yd]/i.test(code) || (/m/i.test(code) && !/[hs]/i.test(code)) ? [day || String(n), .../h/i.test(code) ? [time] : []] : [time]).join(' ');
}

/** Puts pieces together and remembers where each one stands. */
class Lines {
  text = ''; readonly spots: Spot[] = []; #row = false;
  paragraph() { this.#row = false; }
  put(words: string, spot: Omit<Spot, 'start' | 'end'>) {
    const clean = words.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000E-\u001F\uFFFD]/g, '□').trim();
    if (!clean) return;
    this.text += this.#row ? ' | ' : this.text ? '\n\n' : '';
    this.spots.push({ start: this.text.length, end: this.text.length + clean.length, ...spot }); this.text += clean; this.#row = true;
  }
}
const refuse = (reason: FileRefusal) => ({ kind: 'refused' as const, reason });

export function readXlsx(file: OfficePackage): SpotText {
  const main = mainPart(file)!, rels = relations(file, main), unread = new Set<Unread>(), lines = new Lines(), part = (type: string) => { const p = rels.find((r) => r.type === type)?.target; return p && file.xml[p] !== undefined ? tree(file.xml[p]!) : undefined; };
  const book = tree(file.xml[main]!), shared = part('sharedStrings'), styles = part('styles');
  if (!book || shared === null || styles === null) return refuse('damaged');
  const string = (n: Node) => [n, ...kids(n, 'r')].flatMap((x) => kids(x, 't')).map(words).join(''), strings = kids(shared, 'si').map(string);
  const codes = new Map(kids(kid(styles, 'numFmts'), 'numFmt').map((n) => [Number(at(n, 'numFmtId')), at(n, 'formatCode') ?? ''])), looks = kids(kid(styles, 'cellXfs'), 'xf').map((x) => { const id = Number(at(x, 'numFmtId') ?? 0); return codes.get(id) ?? BUILT_IN[id] ?? 'General'; });
  const from1904 = off(at(kid(book, 'workbookPr'), 'date1904'));
  for (const s of kids(kid(book, 'sheets'), 'sheet')) {
    const name = at(s, 'name') ?? '', target = rels.find((r) => r.id === linked(s));
    if ((at(s, 'state') ?? 'visible') !== 'visible') { unread.add('hidden'); continue; }
    if (target?.type !== 'worksheet') { unread.add('charts'); continue; }
    const sheet = file.xml[target.target] === undefined ? null : tree(file.xml[target.target]!);
    if (!sheet) return refuse('damaged');
    const hidden = kids(kid(sheet, 'cols'), 'col').filter((c) => off(at(c, 'hidden'))).map((c) => [Number(at(c, 'min')), Number(at(c, 'max'))] as const);
    if (kid(sheet, 'drawing')) unread.add('charts');
    if (kid(sheet, 'legacyDrawing')) unread.add('comments');
    lines.paragraph(); let named = false, rowAt = 0;
    for (const row of kids(kid(sheet, 'sheetData'), 'row')) {
      rowAt = Number(at(row, 'r') ?? rowAt + 1); lines.paragraph();
      let column = 0;
      for (const c of kids(row, 'c')) {
        const ref = at(c, 'r'); column = ref ? [...ref.replace(/\d+$/, '')].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0) : column + 1;
        const v = words(kid(c, 'v')), type = at(c, 't') ?? 'n', look = looks[Number(at(c, 's') ?? 0)] ?? 'General', formula = kid(c, 'f');
        const value = type === 's' ? strings[Number(v)] ?? '' : type === 'inlineStr' ? string(kid(c, 'is') ?? c) : type === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : type === 'n' ? (v ? shown(v, look, from1904) : '') : v;
        if (!value.trim()) continue;
        if (off(at(row, 'hidden')) || hidden.some(([a, b]) => column >= a && column <= b)) { unread.add('hidden'); continue; }
        if (!named) { lines.put(name, { sheet: name }); lines.paragraph(); named = true; }
        lines.put(value, { sheet: name, cell: ref ?? `${column}/${rowAt}`, ...(formula ? { formula: `=${words(formula)}` } : {}) });
      }
    }
  }
  return lines.text ? { kind: 'read', text: lines.text, spots: lines.spots, unread: [...unread].sort() } : refuse('empty');
}

export function readPptx(file: OfficePackage): SpotText {
  const main = mainPart(file)!, rels = relations(file, main), show = tree(file.xml[main]!), unread = new Set<Unread>(), lines = new Lines();
  if (!show) return refuse('damaged');
  for (const [i, s] of kids(kid(show, 'sldIdLst'), 'sldId').entries()) {
    const target = rels.find((r) => r.id === linked(s))?.target, slide = target && file.xml[target] !== undefined ? tree(file.xml[target]!) : null, own = target ? relations(file, target) : [];
    if (!slide) return refuse('damaged');
    if (at(slide, 'show') !== null && !off(at(slide, 'show'))) { unread.add('hidden'); continue; }
    if (own.some((r) => r.type === 'notesSlide')) unread.add('notes');
    if (own.some((r) => r.type.startsWith('comments'))) unread.add('comments');
    const said = (p: Node): string => p.children.map((c) => (c.name === 'br' ? '\n' : c.name === 'r' || c.name === 'fld' ? words(kid(c, 't')) : '')).join('');
    const walk = (n: Node, shape: string): void => {
      for (const c of n.children) {
        // Two ways of drawing the same thing: only the first is read.
        if (c.name === 'AlternateContent') { const first = kid(c, 'Choice'); if (first) walk(first, shape); continue; }
        const props = c.children.find((x) => /^nv\w*Pr$/.test(x.name)), label = at(kid(props, 'cNvPr'), 'name') ?? shape, spot = { slide: i + 1, shape: label };
        if (off(at(kid(props, 'cNvPr'), 'hidden'))) { unread.add('hidden'); continue; }
        if (c.name === 'sp') for (const p of kids(kid(c, 'txBody'), 'p')) { lines.paragraph(); lines.put(said(p), spot); }
        else if (c.name === 'grpSp') walk(c, label);
        else if (c.name === 'pic') unread.add('pictures');
        else if (c.name === 'graphicFrame') {
          for (const row of all(c, 'tr')) { lines.paragraph(); for (const cell of kids(row, 'tc')) lines.put(kids(kid(cell, 'txBody'), 'p').map(said).join(' '), spot); }
          for (const chart of all(c, 'chart')) { const p = own.find((r) => r.id === linked(chart))?.target, body = p && file.xml[p] !== undefined ? tree(file.xml[p]!) : null; if (body) chartLines(body, spot); else unread.add('charts'); }
          if (all(c, 'relIds').length || all(c, 'oleObj').length) unread.add('embedded');
        } else if (c.name === 'cSld' || c.name === 'spTree') walk(c, shape);
      }
    };
    const chartLines = (body: Node, spot: { slide: number; shape: string }) => {
      const title = kid(body, 'chart', 'title'); if (title) { lines.paragraph(); lines.put(all(title, 't').map(words).join(''), spot); }
      for (const ser of all(body, 'ser')) {
        const name = kid(ser, 'tx') ? all(kid(ser, 'tx')!, 'v').map(words).join(' ') : '', points = (x: Node | undefined) => new Map((x ? all(x, 'pt') : []).map((p) => [at(p, 'idx'), words(kid(p, 'v'))])), cats = points(kid(ser, 'cat')), val = kid(ser, 'val') ?? kid(ser, 'yVal'), code = val ? words(all(val, 'formatCode')[0]) || 'General' : 'General';
        for (const [k, v] of points(val)) { lines.paragraph(); lines.put(name, spot); lines.put(cats.get(k) ?? '', spot); lines.put(shown(v, code), spot); }
      }
    };
    walk(slide, '');
  }
  return lines.text ? { kind: 'read', text: lines.text, spots: lines.spots, unread: [...unread].sort() } : refuse('empty');
}

export type OfficeFormat = 'docx' | 'xlsx' | 'pptx';
/** What the file is, by what it says inside. The name of a file proves nothing. */
export function formatOf(file: OfficePackage): OfficeFormat | { refused: FileRefusal } {
  if (!file.names.length) return { refused: 'damaged' };
  if (hasMacros(file)) return { refused: 'macros' };
  const main = mainPart(file);
  if (!main || file.xml[main] === undefined) return { refused: 'wrong-kind' };
  if (Object.values(file.xml).reduce((n, x) => n + x.length, 0) > MAX_XML) return { refused: 'too-large' };
  const type = contentType(file, main);
  return /wordprocessingml\.document\.main\+xml$/.test(type) ? 'docx' : /spreadsheetml\.sheet\.main\+xml$/.test(type) ? 'xlsx' : /presentationml\.(?:presentation|slideshow)\.main\+xml$/.test(type) ? 'pptx' : { refused: 'wrong-kind' };
}

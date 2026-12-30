/** Walks through an XML part without changing it. Every place it gives is a place in the original characters, so a part can be changed at one spot and stay the same everywhere else. */

export interface XmlEvents {
  /** `start` and `end` are the tag itself. An element without content gives only this, with `empty`. */
  open(name: string, start: number, end: number, empty: boolean): void;
  close(name: string, start: number, end: number): void;
  text(start: number, end: number): void;
}
/** False when the part is damaged, or holds something that Office never writes: a document type could define its own characters. */
export function scanXml(xml: string, on: XmlEvents): boolean {
  const stack: string[] = [];
  let at = 0, roots = 0;
  while (at < xml.length) {
    const tag = xml.indexOf('<', at), stop = tag < 0 ? xml.length : tag;
    if (stop > at) { if (stack.length) on.text(at, stop); else if (/[^\s\uFEFF]/.test(xml.slice(at, stop))) return false; }
    if (tag < 0) break;
    const next = xml[tag + 1];
    if (next === '?' || (next === '!' && xml.startsWith('<!--', tag))) {
      const close = next === '?' ? '?>' : '-->', end = xml.indexOf(close, tag + (next === '?' ? 2 : 4));
      if (end < 0) return false;
      at = end + close.length; continue;
    }
    if (next === '!') return false;
    // A ">" inside a quoted value does not end the tag.
    let end = tag + 1, quote = '';
    for (; end < xml.length; end++) { const c = xml[end]!; if (quote) { if (c === quote) quote = ''; } else if (c === '"' || c === "'") quote = c; else if (c === '>') break; else if (c === '<') return false; }
    if (end >= xml.length) return false;
    const closing = next === '/', from = tag + (closing ? 2 : 1);
    let to = from; while (to < end && !/[\s/]/.test(xml[to]!)) to++;
    const name = xml.slice(from, to), empty = !closing && xml[end - 1] === '/';
    if (!name) return false;
    if (closing) { if (stack.pop() !== name) return false; on.close(name, tag, end + 1); }
    else { if (!stack.length && ++roots > 1) return false; if (!empty) stack.push(name); on.open(name, tag, end + 1, empty); }
    at = end + 1;
  }
  return stack.length === 0 && roots === 1;
}

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
/** One written character, such as "&amp;" or "&#8217;". Null when it is not a known one. */
function character(entity: string): string | null {
  const m = /^&(?:#(\d{1,7})|#x([0-9a-fA-F]{1,6})|([a-z]+));$/.exec(entity);
  if (!m) return null;
  if (m[3]) return NAMED[m[3]] ?? null;
  const code = m[1] ? Number(m[1]) : parseInt(m[2]!, 16);
  return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : null;
}
/** The text between two places, in stretches that are either written as they are or one written character. */
export function stretches(xml: string, start: number, end: number): { text: string; start: number; end: number; plain: boolean }[] | null {
  const out: { text: string; start: number; end: number; plain: boolean }[] = [];
  for (let at = start; at < end;) {
    const amp = xml.indexOf('&', at), stop = amp < 0 || amp >= end ? end : amp;
    if (stop > at) out.push({ text: xml.slice(at, stop), start: at, end: stop, plain: true });
    if (stop === end) break;
    const semi = xml.indexOf(';', stop), c = semi < 0 || semi >= end ? null : character(xml.slice(stop, semi + 1));
    if (c === null) return null;
    out.push({ text: c, start: stop, end: semi + 1, plain: false });
    at = semi + 1;
  }
  return out;
}
export const unescape = (xml: string): string | null => { const s = stretches(xml, 0, xml.length); return s && s.map((x) => x.text).join(''); };
export const escape = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** One attribute of a tag, by its full name. */
export function attribute(tag: string, name: string): string | null {
  for (const m of tag.matchAll(/([^\s=<>"'/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) if (m[1] === name) return unescape(m[2] ?? m[3] ?? '');
  return null;
}
/** The short names a part uses for the vocabularies it is written in. */
export function prefixes(tag: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of tag.matchAll(/\sxmlns(?::([^\s=]+))?\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) out.set(m[1] ?? '', m[2] ?? m[3] ?? '');
  return out;
}

/** An unpacked Office file: all names in it, and the content of its XML parts. */
export interface OfficePackage { names: readonly string[]; xml: Readonly<Record<string, string>> }
export interface Relation { id: string; type: string; target: string; external: boolean }
/** What one part points to. The addresses of outside links are never opened, only left out. */
export function relations(file: OfficePackage, part: string): Relation[] {
  const cut = part.lastIndexOf('/') + 1, folder = part.slice(0, cut), xml = file.xml[`${folder}_rels/${part.slice(cut)}.rels`], out: Relation[] = [];
  if (xml === undefined) return out;
  scanXml(xml, { open: (name, start, end) => {
    if (!/(^|:)Relationship$/.test(name)) return;
    const tag = xml.slice(start, end), target = attribute(tag, 'Target') ?? '', external = attribute(tag, 'TargetMode') === 'External';
    const steps: string[] = [];
    for (const s of (target.startsWith('/') ? target : folder + target).split('/')) { if (s === '..') steps.pop(); else if (s && s !== '.') steps.push(s); }
    out.push({ id: attribute(tag, 'Id') ?? '', type: (attribute(tag, 'Type') ?? '').split('/').at(-1)!, target: external ? '' : steps.join('/'), external });
  }, close: () => undefined, text: () => undefined });
  return out;
}
export const mainPart = (file: OfficePackage): string | null => relations(file, '').find((r) => r.type === 'officeDocument' && !r.external)?.target ?? null;
/** The declared kind of one part, such as a document with macros. */
export function contentType(file: OfficePackage, part: string): string {
  const xml = file.xml['[Content_Types].xml'] ?? ''; let own = '', usual = '';
  scanXml(xml, { open: (name, start, end) => {
    const tag = xml.slice(start, end);
    if (/(^|:)Override$/.test(name) && attribute(tag, 'PartName')?.toLowerCase() === `/${part}`.toLowerCase()) own = attribute(tag, 'ContentType') ?? '';
    if (/(^|:)Default$/.test(name) && part.toLowerCase().endsWith(`.${attribute(tag, 'Extension')?.toLowerCase()}`)) usual = attribute(tag, 'ContentType') ?? '';
  }, close: () => undefined, text: () => undefined });
  return own || usual;
}
export const hasMacros = (file: OfficePackage): boolean => file.names.some((n) => /(^|\/)(vbaProject|vbaData)[^/]*$/i.test(n)) || /macroEnabled/i.test(file.xml['[Content_Types].xml'] ?? '');
/** Beyond this, a phone would run out of memory before the text could be shown. */
export const MAX_XML = 24_000_000;
export type FileRefusal = 'damaged' | 'macros' | 'wrong-kind' | 'too-large' | 'empty';

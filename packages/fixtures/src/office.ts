/** Packs and unpacks Office files on the PC, for tests and scripts. On the phone, the app's own native module does this. */
import { readFileSync } from 'node:fs';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';

export type Files = Map<string, Buffer>;
export function unzip(b: Buffer): Files {
  let end = b.length - 22; while (end >= 0 && b.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip file');
  const out: Files = new Map();
  for (let i = 0, at = b.readUInt32LE(end + 16); i < b.readUInt16LE(end + 10); i++) {
    const method = b.readUInt16LE(at + 10), size = b.readUInt32LE(at + 20), n = b.readUInt16LE(at + 28), name = b.toString('utf8', at + 46, at + 46 + n), head = b.readUInt32LE(at + 42);
    const from = head + 30 + b.readUInt16LE(head + 26) + b.readUInt16LE(head + 28), raw = b.subarray(from, from + size);
    if (!name.endsWith('/')) out.set(name, method ? inflateRawSync(raw) : Buffer.from(raw));
    at += 46 + n + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32);
  }
  return out;
}
/** Always the same bytes for the same content. */
export function zip(files: Files): Buffer {
  const parts: Buffer[] = [], list: Buffer[] = []; let at = 0;
  for (const [name, content] of files) {
    const n = Buffer.from(name), raw = deflateRawSync(content), h = Buffer.alloc(30), c = Buffer.alloc(46), sum = crc32(content);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x5c21, 12); h.writeUInt32LE(sum, 14); h.writeUInt32LE(raw.length, 18); h.writeUInt32LE(content.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(at, 42);
    parts.push(h, n, raw); list.push(c, n); at += 30 + n.length + raw.length;
  }
  const dir = Buffer.concat(list), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.size, 8); e.writeUInt16LE(files.size, 10); e.writeUInt32LE(dir.length, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, dir, e]);
}
/** What the app gets to see: every name, and the text of the XML parts. */
export function toPackage(files: Files): { names: string[]; xml: Record<string, string> } {
  return { names: [...files.keys()], xml: Object.fromEntries([...files].filter(([n]) => /\.(xml|rels)$/i.test(n)).map(([n, b]) => [n, b.toString('utf8')])) };
}
export const officeFile = (name: string): Buffer => readFileSync(new URL(`../office/${name}`, import.meta.url));
/** The same file with other content in some parts. */
export const withParts = (files: Files, xml: Record<string, string>): Files => new Map([...files].map(([n, b]) => [n, xml[n] === undefined ? b : Buffer.from(xml[n])]));

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n', OFFICE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', KIND = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
export const SPACES = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${OFFICE}" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"`;
export interface WordParts { body: string; footnotes?: string; header?: string; comments?: string; settings?: string; main?: string; extra?: Record<string, string> }
/** A small Word file around the given content. */
export function wordFile(p: WordParts): Files {
  const files: Files = new Map(), put = (name: string, xml: string) => files.set(name, Buffer.from(HEAD + xml));
  const types: string[] = [], rels: string[] = [`<Relationship Id="rIdS" Type="${OFFICE}/styles" Target="styles.xml"/>`, `<Relationship Id="rIdL" Type="${OFFICE}/hyperlink" Target="https://example.org/" TargetMode="External"/>`];
  const add = (id: string, type: string, name: string, xml: string | undefined) => { if (xml === undefined) return; types.push(`<Override PartName="/word/${name}.xml" ContentType="${KIND}.${type}+xml"/>`); rels.push(`<Relationship Id="${id}" Type="${OFFICE}/${type}" Target="${name}.xml"/>`); return `<w:${type} ${SPACES}>${xml}</w:${type}>`; };
  const more = { footnotes: add('rIdF', 'footnotes', 'footnotes', p.footnotes), header1: add('rIdH', 'header', 'header1', p.header)?.replace('<w:header ', '<w:hdr ').replace('</w:header>', '</w:hdr>'), comments: add('rIdC', 'comments', 'comments', p.comments), settings: add('rIdT', 'settings', 'settings', p.settings) };
  put('[Content_Types].xml', `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${p.main ?? `${KIND}.document.main+xml`}"/><Override PartName="/word/styles.xml" ContentType="${KIND}.styles+xml"/>${types.join('')}</Types>`);
  put('_rels/.rels', `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${OFFICE}/officeDocument" Target="word/document.xml"/></Relationships>`);
  put('word/document.xml', `<w:document ${SPACES} mc:Ignorable=""><w:body>${p.body}<w:sectPr>${p.header === undefined ? '' : '<w:headerReference w:type="default" r:id="rIdH"/>'}<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  put('word/_rels/document.xml.rels', `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`);
  put('word/styles.xml', `<w:styles ${SPACES}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/><w:sz w:val="22"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="34"/></w:rPr></w:style><w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style><w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="auto"/><w:left w:val="single" w:sz="4" w:color="auto"/><w:bottom w:val="single" w:sz="4" w:color="auto"/><w:right w:val="single" w:sz="4" w:color="auto"/><w:insideH w:val="single" w:sz="4" w:color="auto"/><w:insideV w:val="single" w:sz="4" w:color="auto"/></w:tblBorders></w:tblPr></w:style></w:styles>`);
  for (const [name, xml] of Object.entries(more)) if (xml) put(`word/${name}.xml`, xml);
  for (const [name, xml] of Object.entries(p.extra ?? {})) files.set(name, Buffer.from(xml));
  return files;
}

// Short ways to write Word's own words

const looks = (l: string) => (l ? `<w:rPr>${l}</w:rPr>` : '');
export const t = (text: string) => `<w:t xml:space="preserve">${text}</w:t>`;
export const r = (text: string, look = '') => `<w:r>${looks(look)}${t(text)}</w:r>`;
export const par = (...content: string[]) => `<w:p>${content.join('')}</w:p>`;
export const BOLD = '<w:b/>', RED = '<w:b/><w:color w:val="C00000"/>', BIG = '<w:sz w:val="28"/>';
export const deleted = (text: string, id = 501) => `<w:del w:id="${id}" w:author="Asha" w:date="2026-11-02T09:00:00Z"><w:r><w:delText xml:space="preserve">${text}</w:delText></w:r></w:del>`;
export const inserted = (text: string, id = 502) => `<w:ins w:id="${id}" w:author="Asha" w:date="2026-11-02T09:00:00Z">${r(text)}</w:ins>`;
export const field = (code: string, shown: string) => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${code} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>${r(shown)}<w:r><w:fldChar w:fldCharType="end"/></w:r>`;
export const link = (text: string) => `<w:hyperlink r:id="rIdL">${r(text)}</w:hyperlink>`;
export const note = (id: number) => `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="${id}"/></w:r>`;
export const footnotes = (...texts: string[]) => `<w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>${texts.map((x, i) => `<w:footnote w:id="${i + 1}"><w:p><w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r>${x}</w:p></w:footnote>`).join('')}`;
export const table = (...rows: string[][]) => `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/></w:tblPr><w:tblGrid>${rows[0]!.map(() => '<w:gridCol w:w="3000"/>').join('')}</w:tblGrid>${rows.map((cells) => `<w:tr>${cells.map((c) => `<w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr>${par(c)}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`;
export const textBox = (text: string) => `<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="2400000" cy="500000"/><wp:docPr id="77" name="Box"/><a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr txBox="1"/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="2400000" cy="500000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></wps:spPr><wps:txbx><w:txbxContent>${par(r(text))}</w:txbxContent></wps:txbx><wps:bodyPr/></wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice><mc:Fallback><w:pict><v:rect style="width:190pt;height:40pt"><v:textbox><w:txbxContent>${par(r(text))}</w:txbxContent></v:textbox></v:rect></w:pict></mc:Fallback></mc:AlternateContent></w:r>`;

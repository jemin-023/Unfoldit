// Turns the downloaded public papers into plain text, by one rule for all of them. The papers stay outside Git, on drive D.
//   node scripts/public-docs.ts text <sources|practice|test>   writes a .txt beside each file and prints only its size
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const folder = join(process.env['UNFOLDIT_TOOLS'] ?? 'D:/UnfoldIt-tools', 'temp/public-docs');
const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', pound: '£', hellip: '…', bull: '•', middot: '·' };
const plainOf = (h: string) => h.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => (e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : NAMED[e.toLowerCase()] ?? m)).replace(/[ \t\u00a0\r]*\n[\s]*/g, ' ').replace(/[ \t\u00a0]+/g, ' ').trim();
/** Headings, paragraphs, list items and table rows of the main part, in order. */
export function textOfHtml(html: string): string {
  let h = html.replace(/<!--[^]*?-->/g, '').replace(/<(script|style|noscript|svg|nav|header|footer|form|button|aside|iframe|template)\b[^]*?<\/\1>/gi, ' ');
  h = /<main\b[^]*<\/main>/i.exec(h)?.[0] ?? /<article\b[^]*<\/article>/i.exec(h)?.[0] ?? /<body\b[^]*/i.exec(h)?.[0] ?? h;
  const out: string[] = [];
  for (const m of h.matchAll(/<(h[1-6]|p|li|tr|blockquote|dt|dd|figcaption|caption)\b[^>]*>([^]*?)(?=<\/\1>|<(?:h[1-6]|p|li|tr|blockquote|dt|dd|ul|ol|table)\b)/gi)) {
    const t = m[1]!.toLowerCase() === 'tr' ? [...m[2]!.matchAll(/<t[hd]\b[^>]*>([^]*?)<\/t[hd]>/gi)].map((c) => plainOf(c[1]!)).join(' | ') : plainOf(m[2]!);
    if (t && t !== out.at(-1)) out.push(t);
  }
  return out.join('\n\n');
}
/** The lines of a PDF page, joined again into paragraphs. */
export const textOfPdf = (path: string): string => execFileSync('pdftotext', ['-enc', 'UTF-8', '-nopgbrk', path, '-'], { encoding: 'utf8', maxBuffer: 1 << 26 }).replace(/\r/g, '').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join('\n\n');
if (import.meta.main !== false && process.argv[1]?.endsWith('public-docs.ts') && process.argv[2] === 'text') { const set = join(folder, process.argv[3]!); for (const f of readdirSync(set).filter((x) => /\.(html|pdf)$/.test(x))) { const t = f.endsWith('.pdf') ? textOfPdf(join(set, f)) : textOfHtml(readFileSync(join(set, f), 'utf8')); writeFileSync(join(set, f.replace(/\.\w+$/, '.txt')), t); console.log(f, t.length, 'characters,', t.split('\n\n').length, 'paragraphs'); } }

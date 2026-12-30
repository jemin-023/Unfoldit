/** What only the phone can prove about files: unpacking and packing in Kotlin, the limits, and the time a long file takes. Everything here is made up. */
import { isAsMeant, planCopy, readFile } from '../case/files';
import { newTextCase } from '../case/build';
import { readDocx } from '@unfoldit/core';
import { repack, unpack } from '../office';
import samples from './office-samples.json';

const bytesOf = (base64: string): Uint8Array => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
const must = (good: boolean, what: string) => { if (!good) throw new Error(what); };
const REPORT = 'staff-report.docx' as const;

export async function officeChecks(): Promise<Record<string, string>> {
  const out: Record<string, string> = {}, check = async (name: string, f: () => Promise<void>) => { try { await f(); out[name] = 'ok'; } catch (e) { out[name] = `FAIL ${e instanceof Error ? e.message : String(e)}`; } };
  const bytes = bytesOf(samples.files[REPORT]), why = async (b: Uint8Array) => { const r = await unpack(b); return r.ok ? 'read' : r.failure; }, given = await unpack(bytes);
  await check('every sample reads as on the PC', async () => { for (const [name, b] of Object.entries(samples.files)) { const f = await readFile(name, bytesOf(b), unpack); must(f.ok, `${name}: ${f.ok ? '' : f.problem}`); must(f.ok && f.file.text === samples.texts[name as typeof REPORT], `${name}: other text`); } });
  await check('a changed copy says what was meant, and every other part is the same', async () => {
    must(given.ok, 'not read'); if (!given.ok) return;
    const text = samples.texts[REPORT], copy = planCopy('docx', given.value, text, text.replace('62%', '65%').replace('below', 'above'), '2026-12-30T10:00:00Z');
    must(copy.done.length === 2 && !copy.left.length, `${copy.done.length} written`);
    const packed = await repack(bytes, copy.xml!); if (!packed.ok) throw new Error(packed.failure);
    const again = await unpack(packed.value); if (!again.ok) throw new Error(again.failure);
    must(isAsMeant(again.value, copy), 'not as meant'); must(JSON.stringify(again.value.names) === JSON.stringify(given.value.names), 'names');
    for (const [n, x] of Object.entries(given.value.xml)) if (!(n in copy.xml!)) must(again.value.xml[n] === x, n);
  });
  await check('a small file that unpacks to too much is refused', async () => { const huge = await repack(bytes, { 'word/document.xml': 'a'.repeat(24_500_000) }); if (!huge.ok) throw new Error(huge.failure); must(huge.value.length < 1_000_000, `size ${huge.value.length}`); must((await why(huge.value)) === 'too-large', await why(huge.value)); });
  await check('damaged and foreign files are refused by name', async () => {
    const cut = bytes.slice(0, bytes.length - 40), bent = bytes.slice(); for (let i = 60; i < 90; i++) bent[i] = 0;
    const old = new Uint8Array(600); old.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]); const secret = old.slice(); [...'EncryptedPackage'].forEach((c, i) => { secret[200 + 2 * i] = c.charCodeAt(0); });
    const got = [await why(cut), await why(bent), await why(old), await why(secret), await why(new Uint8Array(10_485_761)), await why(new Uint8Array([1, 2, 3]))].join();
    must(got === 'wrong-kind,damaged,old-format,password,too-large,wrong-kind', got);
  });
  await check('a part that is not in the file is never added', async () => { const r = await repack(bytes, { 'word/evil.xml': '<a/>' }); must(!r.ok, 'was added'); });
  return out;
}
/** A long file with a usual number of figures. */
export async function officeTime(): Promise<string> {
  const out: string[] = [], d = await unpack(bytesOf(samples.files[REPORT])); if (!d.ok) throw new Error(d.failure);
  for (const n of [20_000, 60_000]) {
    const line = 'The Office for National Statistics asked public sector workers how they spent their time. Supervisors rated 62% of staff management time as very important. The rest of this paragraph has ordinary words and no figure at all, as most paragraphs of a report do, so that its length is like that of a real one.', paragraph = `<w:p><w:r><w:t>${line}</w:t></w:r></w:p>`, xml = d.value.xml['word/document.xml']!;
    const long = { ...d.value, xml: { ...d.value.xml, 'word/document.xml': xml.replace('<w:body>', () => `<w:body>${paragraph.repeat(Math.floor(n / line.length) - 6)}`) } }; let at = performance.now();
    const r = readDocx(long), read = performance.now() - at; if (r.kind !== 'read') throw new Error(r.reason);
    at = performance.now(); const text = r.text.slice(0, 60_000), c = newTextCase('t', 'text', 'check', 't', 't', text, undefined, [], undefined, { file: { id: 'f', name: 'f', format: 'docx', bytes: new Uint8Array(1), sha256: '' }, boxes: [], unread: [] });
    out.push(`${text.length} characters, ${c.uses?.length} figures: read ${Math.round(read)} ms, link ${Math.round(performance.now() - at)} ms`);
  }
  return out.join('; ');
}

/** Puts the lines that Sarvam read from the picture in the place of the phone's own reading. The phone's reading stays as the check on the numbers. */
import type { PageBox, PageTransform, RawPage, RawWord } from '@unfoldit/core';

export interface SeenLine { text: string; box: number[] }

const digits = (text: string): string[] => (text.normalize('NFKC').replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/(\d)[,\s](?=\d)/g, '$1').match(/\d+/g) ?? []).map((n) => n.replace(/^0+(?=\d)/, ''));

/** From a place on the picture that was sent, which is cropped, to the place on the whole upright page. */
export function onWholePage(box: readonly number[], transform: PageTransform): PageBox {
  const [x = 0, y = 0, w = 0, h = 0] = box, { corners } = transform;
  if (!corners) return [x, y, w, h];
  const at = (u: number, v: number, i: 0 | 1) => (1 - v) * ((1 - u) * corners[0]![i] + u * corners[1]![i]) + v * ((1 - u) * corners[3]![i] + u * corners[2]![i]);
  const points = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]] as const, xs = points.map(([u, v]) => at(u, v, 0)), ys = points.map(([u, v]) => at(u, v, 1));
  const left = Math.min(...xs), top = Math.min(...ys);
  return [left, top, Math.max(...xs) - left, Math.max(...ys) - top];
}

/** A number that the phone did not see anywhere on the page is marked as uncertain, because a wrong number is the one mistake that matters most. */
export function withVision(raw: RawPage, seen: readonly SeenLine[]): RawPage {
  if (!seen.length) return raw;
  const own = [raw.latin, raw.devanagari].flatMap((r) => (r.state === 'done' ? r.lines.map((l) => l.text) : [])), known = new Set(own.flatMap(digits));
  const lines = seen.map(({ text, box }) => {
    const place = onWholePage(box, raw.transform), parts = text.trim().split(/\s+/), whole = parts.join(' ').length || 1;
    let from = 0;
    const words: RawWord[] = parts.map((part) => {
      const at: PageBox = [place[0] + (place[2] * from) / whole, place[1], (place[2] * part.length) / whole, place[3]];
      from += part.length + 1;
      return { text: part, box: at, confidence: !own.length ? null : digits(part).every((n) => known.has(n)) ? 0.95 : 0.3 };
    });
    return { text: parts.join(' '), box: place, angle: 0, words };
  });
  return { ...raw, latin: { state: 'done', lines }, devanagari: { state: 'done', lines } };
}
/** Whether it is worth asking for: Hindi, or lines that the phone is not sure of. */
export const wouldHelp = (raw: RawPage, uncertain: number): boolean => uncertain > 0 || [raw.latin, raw.devanagari].some((r) => r.state !== 'done' || r.lines.some((l) => /[\u0900-\u097F]/.test(l.text)));

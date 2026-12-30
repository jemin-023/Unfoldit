/**
 * Is the photographed page the text of a notice we hold? Words are compared, never the look of the page, so this can never say that a paper is genuine.
 * An ordinary reading mistake in a plain word is passed over. A number, a month, a weekday, or a word like "not" or "few" must be exactly the same.
 */
export interface KnownVersion { id: string; title: string; issuer: string; issued: string; lines: readonly string[] }
/** `text` null: something is there, but it could not be read. */
export interface SeenLine { text: string | null; doubtful: boolean }
export type Match =
  | { kind: 'same'; version: string }
  /** `known` null: this stands only on the photo. `seen` null: this is missing on the photo. */
  | { kind: 'different'; version: string; differences: { known: string | null; seen: string | null }[] }
  | { kind: 'unsure'; version: string; unread: string[] }
  | { kind: 'several'; versions: string[] }
  | { kind: 'unknown' };

interface Token { norm: string; raw: string; line: number; exact: boolean; doubtful: boolean; hole: boolean }
const EXACT = new Set('january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec monday tuesday wednesday thursday friday saturday sunday i ii iii iv v not no never only except unless without few all some cancelled withdrawn नहीं केवल सिर्फ'.split(' '));
/** Written into our copy by hand to say what else is on the page. Nobody can compare a signature as text. */
const MARK = /^\[.*\]$|^SCAN /;
const MAX_SEEN = 6000;

const latin = (s: string) => s.replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966));
function tokens(text: string | null, line: number, doubtful: boolean): Token[] {
  if (text === null) return [{ norm: '', raw: '▨', line, exact: false, doubtful: true, hole: true }];
  return [...latin(text.normalize('NFC')).matchAll(/[\p{L}\p{M}\p{N}]+/gu)].map(([raw]) => {
    const norm = raw.toLowerCase().replace(/^(\d+)(?:st|nd|rd|th)$/, '$1');
    return { norm, raw, line, exact: /\d/.test(norm) || EXACT.has(norm), doubtful, hole: false };
  });
}
function near(a: string, b: string): boolean {
  const most = Math.floor(a.length / 4);
  if (!most || Math.abs(a.length - b.length) > most) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))); row = next; }
  return row[b.length]! <= most;
}
const alike = (k: Token, s: Token) => k.norm === s.norm || (k.norm === 'i' && ['l', '1'].includes(s.norm)) || (!k.exact && !s.exact && near(k.norm, s.norm));

type Step = { k: number; s: number; n: number; m: number; same: boolean };
/** The cheapest way to lay one text over the other. A word that was cut in two, or two that ran together, still count as the same. */
function align(known: readonly Token[], seen: readonly Token[]): Step[] {
  const w = seen.length + 1, cost = new Float64Array((known.length + 1) * w), from = new Uint8Array(cost.length);
  for (let i = 0; i <= known.length; i++) for (let j = 0; j < w; j++) {
    if (!i && !j) continue;
    const k = known[i - 1], s = seen[j - 1], at = i * w + j;
    let best = Infinity, how = 0;
    const offer = (c: number, h: number) => { if (c < best) { best = c; how = h; } };
    if (k && s && !s.hole) {
      const before = cost[at - w - 1]!;
      if (alike(k, s)) offer(before + (k.norm === s.norm ? 0 : 0.2), 1); else offer(before + (k.exact === s.exact ? 1.2 : 1.8), 2);
      const s2 = seen[j - 2], k2 = known[i - 2];
      if (s2 && !s2.hole && s2.line === s.line && s2.norm + s.norm === k.norm) offer(cost[at - w - 2]! + 0.1, 5);
      if (k2 && k2.line === k.line && k2.norm + k.norm === s.norm) offer(cost[at - 2 * w - 1]! + 0.1, 6);
    }
    if (k) offer(cost[at - w]! + 1, 3);
    if (s) offer(cost[at - 1]! + (s.hole ? 0 : 1), 4);
    cost[at] = best; from[at] = how;
  }
  const steps: Step[] = [];
  for (let i = known.length, j = seen.length; i || j;) {
    const h = from[i * w + j]!, [n, m] = h === 3 ? [1, 0] : h === 4 ? [0, 1] : h === 5 ? [1, 2] : h === 6 ? [2, 1] : [1, 1];
    i -= n; j -= m; steps.push({ k: i, s: j, n, m, same: h === 1 || h === 5 || h === 6 });
  }
  return steps.reverse();
}

/** Lines that every notice of this office has above and below its own words. A photo may leave them out. */
function frame(v: KnownVersion, all: readonly KnownVersion[]): Set<number> {
  const others = all.filter((x) => x.issuer === v.issuer && x.lines.join('\n') !== v.lines.join('\n')), own = v.lines.map((l) => MARK.test(l) || (others.length > 0 && others.every((o) => o.lines.includes(l))));
  const first = own.indexOf(false), last = own.lastIndexOf(false);
  return new Set(v.lines.flatMap((_, i) => (i < first || i > last ? [i] : [])));
}
interface Compared { version: string; differences: { known: string | null; seen: string | null }[]; unread: string[] }
function compare(v: KnownVersion, all: readonly KnownVersion[], seen: readonly Token[]): Compared | null {
  const known = v.lines.flatMap((l, i) => (MARK.test(l) ? [] : tokens(l, i, false))), around = frame(v, all), steps = align(known, seen);
  const met = new Set(steps.flatMap((x) => (x.same ? Array.from({ length: x.n }, (_, i) => x.k + i) : [])));
  const share = (of: number[]) => of.filter((i) => met.has(i)).length / (of.length || 1), at = known.map((_, i) => i);
  if (share(at.filter((i) => !around.has(known[i]!.line))) < 0.6 || share(at.filter((i) => v.lines[known[i]!.line] === v.title)) < 0.7) return null;

  const body = steps.flatMap((x, i) => (x.same && !around.has(known[x.k]!.line) ? [i] : [])), edge = (i: number, by: number) => { while (steps[i] && !(steps[i]!.same && around.has(known[steps[i]!.k]!.line))) i += by; return i; };
  // From the last word of the letterhead to the first word below the notice: here nothing may be added.
  const start = edge(body[0]!, -1), end = edge(body.at(-1)!, 1), signed = v.lines.some((l) => MARK.test(l));
  const wrong = new Map<number, 'differs' | 'unread'>(), added: { from: number; words: Token[]; unread: boolean }[] = [];
  const mark = (line: number, how: 'differs' | 'unread') => { if (wrong.get(line) !== 'differs') wrong.set(line, how); };
  const holeNear = (i: number) => { for (const by of [-1, 1]) for (let j = i + by; steps[j] && !steps[j]!.same; j += by) if (steps[j]!.m && seen[steps[j]!.s]!.hole) return true; return false; };
  // A line of the photo that has nothing in common with ours.
  const linked = new Set(steps.flatMap((x) => (x.same ? [seen[x.s]!.line] : [])));
  steps.forEach((x, i) => {
    const k = x.n ? known[x.k]! : null, s = x.m ? seen[x.s]! : null, outside = k ? around.has(k.line) : i <= start || i >= end;
    if (k && s) {
      if (x.same) { if (k.exact && s.doubtful && !outside) mark(k.line, 'unread'); return; }
      if (outside ? !(k.exact && s.exact) : !k.exact && !s.exact && k.norm.length < 4) return;
      mark(k.line, s.doubtful || holeNear(i) ? 'unread' : 'differs');
    } else if (k) { if (!outside && (k.exact || k.norm.length >= 4)) mark(k.line, holeNear(i) ? 'unread' : 'differs'); }
    else if (s) {
      const free = !linked.has(s.line), afterBody = i > body.at(-1)!;
      if (outside ? !free : signed && afterBody && free) return;
      const last = added.at(-1);
      if (last && last.from === i - 1) { last.from = i; last.words.push(s); last.unread ||= s.doubtful; } else added.push({ from: i, words: [s], unread: s.doubtful });
      if (outside) (added.at(-1)! as { outside?: true }).outside = true;
    }
  });
  const differences: Compared['differences'] = [], unread: string[] = [];
  for (const [line, how] of [...wrong].sort((a, b) => a[0] - b[0])) {
    if (how === 'unread') { unread.push(v.lines[line]!); continue; }
    const at = steps.filter((x) => x.n && x.m && known[x.k]!.line === line).flatMap((x) => Array.from({ length: x.m }, (_, i) => x.s + i));
    differences.push({ known: v.lines[line]!, seen: at.length ? seen.slice(Math.min(...at), Math.max(...at) + 1).map((t) => t.raw).join(' ') : null });
  }
  for (const a of added) {
    const words = a.words.filter((t) => !t.hole), long = words.filter((t) => t.norm.length >= 4).length, wide = (a as { outside?: true }).outside;
    if (a.words.some((t) => t.hole) && !wide && !words.length) { if (!wrong.size) unread.push('▨'); continue; }
    if (wide ? long < 4 : !long && !words.some((t) => t.exact)) continue;
    const text = words.map((t) => t.raw).join(' ');
    // Beside a line that already differs it is part of the same place.
    if (a.unread) unread.push(text); else if (!differences.some((d) => d.seen?.includes(text))) differences.push({ known: null, seen: text });
  }
  return { version: v.id, differences, unread };
}

export function matchNotice(lines: readonly SeenLine[], known: readonly KnownVersion[]): Match {
  const seen = lines.flatMap((l, i) => tokens(l.text, i, l.doubtful));
  if (!seen.some((t) => !t.hole) || seen.length > MAX_SEEN) return { kind: 'unknown' };
  const found = known.flatMap((v) => compare(v, known, seen) ?? []), weight = (c: Compared) => c.differences.length * 1000 + c.unread.length;
  if (!found.length) return { kind: 'unknown' };
  const least = Math.min(...found.map(weight)), best = found.filter((c) => weight(c) === least);
  if (best.length > 1) return { kind: 'several', versions: best.map((c) => c.version) };
  const [b] = best;
  return b!.differences.length ? { kind: 'different', version: b!.version, differences: b!.differences } : b!.unread.length ? { kind: 'unsure', version: b!.version, unread: b!.unread } : { kind: 'same', version: b!.version };
}

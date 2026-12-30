/** Writes a QR code (ISO/IEC 18004) for a short text: byte mode, error correction level M, versions 1 to 10. True is a dark square. The quiet border is left to the one who draws it. */

/** For each version: check bytes in each block, blocks of the first kind, their data bytes, blocks of the second kind (one byte more). */
const BLOCKS = [[10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0], [16, 4, 27, 0], [18, 4, 31, 0], [22, 2, 38, 2], [22, 3, 36, 2], [26, 4, 43, 1]] as const;
const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]] as const;

const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
const times = (a: number, b: number) => (a && b ? EXP[LOG[a]! + LOG[b]!]! : 0);

function check(data: readonly number[], count: number): number[] {
  let generator = [1];
  for (let i = 0; i < count; i++) { const next = [...generator, 0]; generator.forEach((g, j) => { next[j + 1]! ^= times(g, EXP[i]!); }); generator = next; }
  const rest = [...data, ...Array<number>(count).fill(0)];
  for (let i = 0; i < data.length; i++) { const lead = rest[i]!; if (lead) generator.forEach((g, j) => { rest[i + j]! ^= times(g, lead); }); }
  return rest.slice(data.length);
}
const MASKS: readonly ((r: number, c: number) => boolean)[] = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (_, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];
/** The remainder that protects the format and the version. */
const guard = (value: number, poly: number, bits: number) => { let v = value << bits; for (let i = 31 - Math.clz32(v); i >= bits; i = v ? 31 - Math.clz32(v) : -1) v ^= poly << (i - bits); return (value << bits) | v; };

/** How hard a pattern is to read. The lowest wins. */
function penalty(m: readonly (readonly boolean[])[]): number {
  const n = m.length;
  let sum = 0, dark = 0;
  for (const at of [(i: number, j: number) => m[i]![j]!, (i: number, j: number) => m[j]![i]!]) for (let i = 0; i < n; i++) {
    let run = 0, line = '';
    for (let j = 0; j < n; j++) { run = j && at(i, j) === at(i, j - 1) ? run + 1 : 1; if (run === 5) sum += 3; else if (run > 5) sum++; line += at(i, j) ? '1' : '0'; }
    for (const p of ['10111010000', '00001011101']) for (let k = line.indexOf(p); k >= 0; k = line.indexOf(p, k + 1)) sum += 40;
  }
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (m[r]![c]) dark++; if (r && c && m[r]![c] === m[r - 1]![c] && m[r]![c] === m[r]![c - 1] && m[r]![c] === m[r - 1]![c - 1]) sum += 3; }
  return sum + Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;
}

/** `mask` is only given by a test. */
export function qrCode(text: string, mask?: number): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)], room = (v: number) => { const [, a, d, b] = BLOCKS[v - 1]!; return a * d + b * (d + 1); };
  const version = BLOCKS.findIndex((_, i) => bytes.length * 8 + 4 + (i + 1 > 9 ? 16 : 8) <= room(i + 1) * 8) + 1;
  if (!bytes.length || !version) throw new Error('this text does not fit into the code');
  const [ec, firsts, size, seconds] = BLOCKS[version - 1]!, bits: number[] = [], put = (v: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  put(4, 4); put(bytes.length, version > 9 ? 16 : 8); for (const b of bytes) put(b, 8);
  const all = room(version); put(0, Math.min(4, all * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = Array.from({ length: bits.length / 8 }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => a * 2 + b, 0));
  for (let i = 0; data.length < all; i++) data.push(i % 2 ? 0x11 : 0xec);
  const blocks: number[][] = []; for (let i = 0, at = 0; i < firsts + seconds; i++) { const n = size + (i < firsts ? 0 : 1); blocks.push(data.slice(at, at + n)); at += n; }
  const checks = blocks.map((b) => check(b, ec)), stream: number[] = [];
  for (let i = 0; i <= size; i++) for (const b of blocks) if (i < b.length) stream.push(b[i]!);
  for (let i = 0; i < ec; i++) for (const c of checks) stream.push(c[i]!);

  const n = 17 + 4 * version, m = Array.from({ length: n }, () => Array<boolean>(n).fill(false)), fixed = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const set = (r: number, c: number, v: boolean) => { if (r >= 0 && c >= 0 && r < n && c < n) { m[r]![c] = v; fixed[r]![c] = true; } };
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]] as const) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const far = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(r0 + r, c0 + c, far !== 2 && far < 4); }
  for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const spots = ALIGN[version - 1]!, last = spots.at(-1);
  for (const r0 of spots) for (const c0 of spots) if (!((r0 === 6 && (c0 === 6 || c0 === last)) || (r0 === last && c0 === 6))) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  const format = (k: number, grid: (r: number, c: number, v: boolean) => void) => {
    const f = guard(k, 0x537, 10) ^ 0x5412, bit = (i: number) => ((f >> i) & 1) === 1; // level M is 00
    for (let i = 0; i < 15; i++) {
      grid(i < 6 ? i : i < 8 ? i + 1 : n - 15 + i, 8, bit(i));
      grid(8, i < 8 ? n - 1 - i : i === 8 ? 7 : 14 - i, bit(i));
    }
    grid(n - 8, 8, true);
  };
  format(0, set);
  if (version > 6) { const v = guard(version, 0x1f25, 12); for (let i = 0; i < 18; i++) { const on = ((v >> i) & 1) === 1, a = Math.floor(i / 3), b = n - 11 + (i % 3); set(a, b, on); set(b, a, on); } }
  let at = 0;
  for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right = 5;
    for (let k = 0; k < n; k++) for (const c of [right, right - 1]) { const r = up ? n - 1 - k : k; if (!fixed[r]![c]) { m[r]![c] = ((stream[at >> 3] ?? 0) >> (7 - (at & 7))) & 1 ? true : false; at++; } }
  }
  const drawn = (k: number) => { const out = m.map((row, r) => row.map((v, c) => (fixed[r]![c] ? v : v !== MASKS[k]!(r, c)))); format(k, (r, c, v) => { out[r]![c] = v; }); return out; };
  if (mask !== undefined) return drawn(mask);
  return MASKS.map((_, k) => drawn(k)).reduce((a, b) => (penalty(b) < penalty(a) ? b : a));
}

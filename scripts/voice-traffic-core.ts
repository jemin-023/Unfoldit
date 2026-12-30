/** Reads Android's own list of bytes per app, and says what a voice test proved. Anything that is not clear is "inconclusive", never "good". */
export interface Count { rx: number; rxPackets: number; tx: number; txPackets: number }
export interface Reading { boot: string; uid: number; version: string; /** Null: the app has no row. That is not zero. */ count: Count | null }
export type Step = 'control-1' | 'quiet' | 'online-en' | 'online-hi' | 'offline-en' | 'offline-hi' | 'back-online' | 'control-2';
/** `ok`: what the step was meant to do really happened, for example all 12 lines were spoken. */
export interface Interval { step: Step; from: Reading; to: Reading; ok: boolean }
export type Verdict = 'approved' | 'traffic-seen' | 'inconclusive';

/** Null when the list itself is missing, damaged or not in the known form. */
export function readCount(dump: string, uid: number): { count: Count | null } | null {
  const lines = dump.split(/\r?\n/), status = lines.some((l) => /^\s*mAppUidStatsMap: OK\s*$/.test(l)), at = lines.findIndex((l) => /^\s*mAppUidStatsMap:\s*$/.test(l));
  if (!status || at < 0 || !/^\s*uid rxBytes rxPackets txBytes txPackets\s*$/.test(lines[at + 1] ?? '')) return null;
  const rows: number[][] = [];
  // Android's own rows can have a negative number. The list ends where the next one begins; any other line that is not a row makes all of it unusable.
  for (const l of lines.slice(at + 2)) { if (/^\s*$|^\s*m\w+:/.test(l)) break; const m = /^\s*(-?\d+) (\d+) (\d+) (\d+) (\d+)\s*$/.exec(l); if (!m) return null; rows.push(m.slice(1).map(Number)); }
  const mine = rows.filter((r) => r[0] === uid);
  if (!rows.length || mine.length > 1) return null;
  return { count: mine[0] ? { rx: mine[0][1]!, rxPackets: mine[0][2]!, tx: mine[0][3]!, txPackets: mine[0][4]! } : null };
}
const NAMES = ['rx', 'rxPackets', 'tx', 'txPackets'] as const;
/** What was added in one interval, or null when the two readings cannot be compared. */
export function added(i: Pick<Interval, 'from' | 'to'>): Count | null {
  const { from, to } = i;
  if (from.boot !== to.boot || from.uid !== to.uid || from.version !== to.version || !to.count) return null;
  const a = from.count ?? { rx: 0, rxPackets: 0, tx: 0, txPackets: 0 }, d = Object.fromEntries(NAMES.map((n) => [n, to.count![n] - a[n]])) as unknown as Count;
  return NAMES.some((n) => d[n] < 0) ? null : d;
}
const nothing = (c: Count) => NAMES.every((n) => c[n] === 0);
export function verdict(all: readonly Interval[], language: 'en' | 'hi'): { verdict: Verdict; why: string } {
  const no = (why: string) => ({ verdict: 'inconclusive' as const, why }), order: Step[] = ['control-1', 'quiet', 'online-en', 'online-hi', 'offline-en', 'offline-hi', 'back-online', 'control-2'];
  if (all.length !== order.length || all.some((i, n) => i.step !== order[n])) return no('not every step was run, once and in order');
  const first = all[0]!.from;
  if (all.some((i) => [i.from, i.to].some((r) => r.boot !== first.boot || r.uid !== first.uid || r.version !== first.version))) return no('the phone restarted or the speech app changed');
  for (const step of ['control-1', 'control-2'] as const) { const i = all.find((x) => x.step === step)!, d = added(i); if (!i.ok || !d || !(d.rx > 0 && d.tx > 0)) return no(`${step} was not seen in the count`); }
  const rest = all.slice(1, -1);
  // Every byte belongs to an interval: what appears between two of them counts as well.
  const gaps = all.map((i, n) => (n ? added({ from: all[n - 1]!.to, to: i.from }) : null));
  if (gaps.some((g, n) => n > 0 && !g) || rest.some((i) => !i.from.count || !added(i))) return no('a count is missing or went back');
  for (let n = 1; n < all.length; n++) { const gap = gaps[n]!; if (n > 1 && !nothing(gap)) return { verdict: 'traffic-seen', why: `between ${all[n - 1]!.step} and ${all[n]!.step}` }; }
  // Shared steps speak for both languages. Traffic in the quiet time is not explained away.
  const seen = rest.filter((i) => ['quiet', 'back-online', `online-${language}`, `offline-${language}`].includes(i.step) && !nothing(added(i)!));
  if (seen.length) return { verdict: 'traffic-seen', why: seen.map((i) => i.step).join(', ') };
  if (rest.some((i) => !i.ok && ['quiet', 'back-online', `online-${language}`, `offline-${language}`].includes(i.step))) return no('not everything was spoken');
  return { verdict: 'approved', why: 'no byte was added, and both controls were seen' };
}

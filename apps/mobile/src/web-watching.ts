/** Reads the watched web pages again while the app is open: after unlocking, when it comes to the front, and on "Check now". */
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { reachAgent } from './screens/agent';
import { configuredAgentHost } from './agent/gateway';
import { session } from './session';
import { againBySearch, allWatches, isWatchDue, lookOnce, safeWords, type Place, type WebWatch } from './web-watch';

const listeners = new Set<() => void>();
export const tellWatches = () => { for (const f of [...listeners]) f(); };
export function useWatchNews(load: () => void): void {
  const latest = useRef(load); latest.current = load;
  useEffect(() => { const f = () => latest.current(); listeners.add(f); return () => { listeners.delete(f); }; }, []);
}

const inVault = <T>(f: (p: Place) => Promise<T>) => session.run((v) => f(v));
/** Null when nobody can read a page now. Only the address of a public page is sent. */
export async function pageReader(signal: AbortSignal) { const way = await reachAgent(signal, false); return 'failed' in way ? null : way; }

type Way = NonNullable<Awaited<ReturnType<typeof pageReader>>>;
export const readAgain = (way: Way, url: string, words: readonly string[]) => (way.again ?? againBySearch(way.transport, words))(url);

let round: Promise<void> | null = null;
/** `caseId`: that one now. Otherwise every page whose time has come, one after the other. */
export async function lookAtPages(caseId?: string): Promise<void> {
  await round?.catch(() => undefined);
  const mine = (async () => {
    const due = (await inVault(allWatches)).filter((x) => (caseId ? x.caseId === caseId : isWatchDue(x.watch, new Date())));
    if (!due.length) return;
    const way = await pageReader(AbortSignal.timeout(120_000));
    const again = async (w: WebWatch) => (way ? readAgain(way, w.url, [safeWords(w.title), w.words ?? '']) : { failed: 'offline' as const });
    for (const x of due) await lookOnce(inVault, x.caseId, again, () => new Date());
    tellWatches();
  })();
  round = mine;
  try { await mine; } finally { if (round === mine) round = null; }
}

export function followWebWatches(): () => void {
  if (!configuredAgentHost) return () => undefined;
  let last = -1;
  const go = () => { const { phase } = session; if (phase.at === 'open' && !phase.mustProtect && AppState.currentState === 'active' && !round) lookAtPages().catch(() => undefined); };
  const opened = () => { if (session.phase.at === 'open' && session.generation !== last) { last = session.generation; go(); } };
  opened();
  const off = session.subscribe(opened), front = AppState.addEventListener('change', (s) => { if (s === 'active') go(); });
  return () => { off(); front.remove(); };
}

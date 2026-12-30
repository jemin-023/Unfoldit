/** The one session of the app, its language, and the cover that hides everything while the app is not in front. */
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { StoreError, putReleases } from '@unfoldit/store';
import native from '../modules/vault/src';
import { CHECKED_ON, pages } from './case/example';
import { sayDate, sayPercents, translate, type Key, type Language, type Values } from './i18n';
import { Session } from './session-core';
import { openPublic, vaultFiles } from './store/expo-db';

export const session = new Session(native, vaultFiles, () => native.elapsed());
export const newId = () => Crypto.randomUUID();
/** The day on this phone's calendar when something was saved. */
export function localDay(at: string | number): string { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export const LOW_SPACE = 50 * 1024 * 1024;
export const lowSpace = () => native.freeBytes() < LOW_SPACE;

/** Public notices only. It is open while the app is locked, because there is nothing of the user's in it. */
async function savePublic() {
  const db = await openPublic();
  await putReleases(db, pages(false).map((p) => ({ sourceId: p.id, version: p.issued, title: p.title, issuer: 'University of Delhi', issued: p.issued, observed: CHECKED_ON, digest: p.digest, status: 'current' as const, body: JSON.stringify(p.lines) })));
  await db.close();
}

const LANGUAGE = 'language';
/** Kept outside the vault, because the locked screen needs it. It says nothing about any case. */
function savedLanguage(): Language {
  try { const v = SecureStore.getItem(LANGUAGE); if (v === 'en' || v === 'hi') return v; } catch { /* the phone's own language, then */ }
  return Intl.DateTimeFormat().resolvedOptions().locale.startsWith('hi') ? 'hi' : 'en';
}
/** Cases, unfinished text and every setting. The language on the screen changes only at the next start. */
export async function deleteAll(): Promise<void> { await session.deleteEverything(); await SecureStore.deleteItemAsync(LANGUAGE).catch(() => undefined); }
interface App {
  language: Language; setLanguage: (l: Language) => void;
  t: (key: Key, values?: Values) => string; date: (iso: string) => string; percents: (p: readonly string[]) => string;
  /** True while the app is not in front. */
  covered: boolean;
}
const Context = createContext<App | null>(null);
export function useApp(): App { const a = useContext(Context); if (!a) throw new Error('no app'); return a; }
export const useSession = () => { useSyncExternalStore((f) => session.subscribe(f), () => session.version); return session; };

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, set] = useState(savedLanguage), [covered, setCovered] = useState(AppState.currentState !== 'active');
  useEffect(() => {
    void session.start();
    savePublic().catch(() => undefined);
    const uncover = () => { setTimeout(() => { if (AppState.currentState === 'active') native.uncover(); }, 60); };
    uncover(); // the app may have been left and reopened before this code was running
    const state = AppState.addEventListener('change', (s) => {
      // The check for the time away comes before the cover is taken off.
      if (s === 'active') { session.comeBack(); setCovered(false); uncover(); } else { setCovered(true); session.leave(); }
    });
    const off = native.addListener('onDeviceLocked', () => session.lock());
    return () => { state.remove(); off.remove(); };
  }, []);
  useEffect(() => { native.promptWords(translate(language, 'lock.prompt'), translate(language, 'lock.promptText')); }, [language]);
  const setLanguage = useCallback((l: Language) => { set(l); try { SecureStore.setItem(LANGUAGE, l); } catch { /* it still holds until the app closes */ } }, []);
  const value = useMemo<App>(() => ({
    language, setLanguage, covered, t: (k, v) => translate(language, k, v), date: (d) => sayDate(language, d), percents: (p) => sayPercents(language, p),
  }), [language, setLanguage, covered]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** What to say when something failed. Null when the app locked in the meantime, because then there is nothing to say. */
export function failureKey(e: unknown): Key | null {
  if (e instanceof StoreError) return e.reason === 'closed' ? null : e.reason === 'full' ? 'common.full' : 'common.failed';
  return 'common.failed';
}
/** Runs one piece of work at a time and keeps its message. */
export function useWork(): { busy: boolean; message: Key | null; say: (k: Key | null) => void; work: (f: () => Promise<void>) => void } {
  const [busy, setBusy] = useState(false), [message, say] = useState<Key | null>(null);
  const work = useCallback((f: () => Promise<void>) => {
    setBusy(true); say(null);
    // One frame first, so "Working" is on the screen before a long text keeps the app busy.
    new Promise((r) => { setTimeout(r, 20); }).then(f).catch((e: unknown) => say(failureKey(e))).finally(() => setBusy(false));
  }, []);
  return { busy, message, say, work };
}

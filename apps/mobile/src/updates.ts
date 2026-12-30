/** The one updates object of the app, joined to the phone and to the session. Reviewing starts by itself whenever the vault opens. */
import { putReleases } from '@unfoldit/store';
import { PUBLIC_BUNDLE } from '@unfoldit/core';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import native from '../modules/vault/src';
import { isDue, takeWaiting } from './background';
import { paperNews } from './case/document';
import { CHECKED_ON, pages } from './case/example';
import { session } from './session';
import { openPublic } from './store/expo-db';
import { Updates, type CheckResult } from './updates-core';

export const updates = new Updates({ get: (path) => native.publicGet(path), digest: (text) => native.digestText(text), verify: (key, text, signature) => native.verifyFeed(key, text, signature), now: () => new Date(), publicDb: () => openPublic(), kept: (bundle, seq, made, revoked) => native.noteKept(bundle, seq, made, revoked) });
updates.documentLinker = paperNews;
export const textHash = async (text: string) => (await native.digestText(text)).sha256;
export const assetDigest = (asset: string) => native.digestAsset(asset);

/** Public notices only. This may run while the app is locked, because there is nothing of the user's in it. Only what is missing is added. */
export async function savePublic(): Promise<void> {
  await putReleases(await updates.db(), pages(false).map((p) => ({ sourceId: p.id, version: p.issued, title: p.title, issuer: 'University of Delhi', issued: p.issued, observed: CHECKED_ON, digest: p.digest, status: 'current' as const, body: JSON.stringify(p.lines) })));
}

let last = -1;
/** After every unlock, also when nothing new was received: private work may have been cut off. */
export function reviewAfterUnlock(done: () => void): () => void {
  const look = () => {
    const { phase, generation } = session;
    if (phase.at !== 'open' || phase.mustProtect || generation === last) return;
    last = generation;
    updates.review(phase.vault).then((n) => { if (n) done(); }, () => { last = -1; });
  };
  look();
  return session.subscribe(look);
}

/** Loads a screen again when something came in or a paper took something in while it was open. Several changes in a row count as one. */
export function useNews(load: () => void): void {
  const latest = useRef(load); latest.current = load;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = updates.onChange(() => { clearTimeout(timer); timer = setTimeout(() => latest.current(), 400); });
    return () => { off(); clearTimeout(timer); };
  }, []);
}

/** The lists this phone asks for: the public one, or that of a running test in the self-test app. */
const listsNow = () => { const { bundles } = native.checks(); return bundles.length ? bundles : [PUBLIC_BUNDLE]; };
export function setBackground(on: boolean, unmeteredOnly: boolean, words: string, bundles: string[] = listsNow()): void { native.scheduleChecks({ on, unmeteredOnly, bundles, words }); if (on) native.checkSoon(0); }
/** The button. The last answer is the one that is shown. */
export async function checkNow(): Promise<CheckResult> {
  let r: CheckResult = { ok: true, added: 0 }, added = 0;
  for (const b of listsNow()) { r = await updates.receive(b); if (!r.ok) return r; added += r.added; }
  return { ok: true, added };
}

let settling: Promise<void> | null = null;
/** Takes in what came while the app was closed, and asks once itself if the last good check is old. This is public work, so it also runs while the app is locked. */
const settle = () => (settling ??= (async () => {
  for (const b of listsNow()) {
    const r = await takeWaiting(updates, { read: (x) => native.readInbox(x), clear: (x) => native.clearInbox(x) }, b);
    if (!r && native.checks().on && isDue((await updates.state(b)).checkedAt, new Date())) await updates.receive(b);
  }
})().finally(() => { settling = null; }));
/** At the start, whenever the app comes to the front, and when the worker brings something while it is open. `done`: a paper changed. */
export function followBackground(done: () => void): () => void {
  const go = () => { settle().then(async () => { const { phase } = session; if (phase.at === 'open' && !phase.mustProtect && (await updates.review(phase.vault))) done(); }).catch(() => undefined); };
  go();
  const front = AppState.addEventListener('change', (s) => { if (s === 'active') go(); }), inbox = native.addListener('onInbox', go);
  return () => { front.remove(); inbox.remove(); };
}

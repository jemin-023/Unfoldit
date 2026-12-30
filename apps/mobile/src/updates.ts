/** The one updates object of the app, joined to the phone and to the session. Reviewing starts by itself whenever the vault opens. */
import { putReleases } from '@unfoldit/store';
import native from '../modules/vault/src';
import { CHECKED_ON, pages } from './case/example';
import { session } from './session';
import { openPublic } from './store/expo-db';
import { Updates } from './updates-core';

export const updates = new Updates({ get: (path) => native.publicGet(path), digest: (text) => native.digestText(text), verify: (key, text, signature) => native.verifyFeed(key, text, signature), now: () => new Date(), publicDb: () => openPublic() });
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

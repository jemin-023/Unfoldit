/** The one backup of the app, joined to the phone. It works only while the vault is open, because its key is sealed under the vault. */
import type { Vault } from '@unfoldit/store';
import native, { keys } from '../modules/vault/src/backup';
import vault from '../modules/vault/src';
import capture from '../modules/vault/src/capture';
import { Backup, BackupError, type Problem } from './backup-core';
import type { Key } from './i18n';

export const backup = new Backup({
  keys, digest: async (text) => (await vault.digestText(text)).sha256, digestBytes: (b) => vault.digestBytes(b), phoneName: () => native.phoneName(),
  files: { read: (id) => native.readFile(id), write: (id, b) => native.writeFile(id, b), remove: async (ids) => { await capture.removeFiles(ids); } },
  call: (method, path, body, auth) => (body !== undefined && typeof body !== 'string' ? native.callBytes(path, body) : native.callText(method, path, body ?? null, auth ?? null)),
});
export const storage = () => native.storage();
/** Leaves an unfinished set-up. */
export const dropCode = () => native.drop();
export const forgetKey = () => native.forget();
/** What went wrong with a backup, for the screen. Null when it was something else. */
export const problemKey = (e: unknown): Key | null => (e instanceof BackupError ? `backup.no.${e.problem satisfies Problem}` : null);

const HOURS = 6 * 3_600_000, PAUSE = 30 * 60_000;
let tried = 0;
/** After every change of the screen. A deletion goes out at once, a whole backup about every six hours. The notes about it are in the vault, so a failure shows in Settings. */
export async function followBackup(v: Vault): Promise<void> {
  if (!backup.on) return;
  if ((await v.untoldDeletions()).length) await backup.tellDeletions(v).catch(() => undefined);
  const last = await v.lastBackup(), now = Date.now();
  if (now - tried < PAUSE || (last && now - Date.parse(last.made) < HOURS)) return;
  tried = now;
  await backup.backUp(v).catch(() => undefined);
}

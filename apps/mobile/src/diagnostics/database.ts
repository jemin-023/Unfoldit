import type { SubtestGroup } from '@unfoldit/core';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import native from '../../modules/native-proof/src';
import { isWrongKeyError } from './evidence';

const NAME = 'phase0-proof.db';
const KEY = 'phase0-proof-key';
const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const random = async () => hex(await Crypto.getRandomBytesAsync(32));

async function open(key: string) {
  const db = await SQLite.openDatabaseAsync(NAME, { useNewConnection: true });
  try { await db.execAsync(`PRAGMA key = "x'${key}'"`); } catch (e) { await db.closeAsync(); throw e; }
  return db;
}

/** Throwaway data only. The real vault key is designed in Phase 2. */
export async function databaseSubtests(): Promise<SubtestGroup> {
  const group: SubtestGroup = {};
  const path = `${SQLite.defaultDatabaseDirectory}/${NAME}`;
  const plain = `${path}-control.txt`;
  await SQLite.deleteDatabaseAsync(NAME).catch(() => undefined);
  await SecureStore.setItemAsync(KEY, await random());
  const key = await SecureStore.getItemAsync(KEY);
  if (!key) return { 'cipher-present': { ok: false, reason: 'secure-storage-failed' } };

  const marker = `UNFOLDIT-MARKER-${await random()}`;
  const first = await open(key);
  let seen: { files: string[]; found: boolean };
  try {
    const row = await first.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version');
    if (!row?.cipher_version) return { 'cipher-present': { ok: false, reason: 'no-sqlcipher' } }; // nothing has been written yet
    group['cipher-present'] = { ok: true, reason: 'ok' };
    await first.execAsync('PRAGMA journal_mode = WAL; PRAGMA wal_autocheckpoint = 0; CREATE TABLE proof (marker TEXT NOT NULL);');
    await first.runAsync('INSERT INTO proof (marker) VALUES (?)', marker);
    seen = await native.findInFiles(path, marker); // the WAL file still exists here
  } finally { await first.closeAsync(); }

  const second = await open(key);
  try {
    const row = await second.getFirstAsync<{ marker: string }>('SELECT marker FROM proof');
    const same = row?.marker === marker;
    group['marker-read-back'] = { ok: same, reason: same ? 'ok' : 'marker-differs' };
  } finally { await second.closeAsync(); }

  let refused = 'wrong-key-accepted';
  try {
    const third = await open(await random());
    try { await third.getFirstAsync('SELECT marker FROM proof'); } finally { await third.closeAsync(); }
  } catch (e) { refused = isWrongKeyError(String(e)) ? 'ok' : 'other-error'; }
  group['wrong-key-rejected'] = { ok: refused === 'ok', reason: refused };

  const after = await native.findInFiles(path, marker);
  const complete = seen.files.includes('main') && seen.files.includes('-wal') && after.files.includes('main');
  const hidden = complete && !seen.found && !after.found;
  group['marker-not-in-files'] = { ok: hidden, reason: hidden ? 'ok' : complete ? 'marker-readable' : 'files-missing' };

  // Control: the same search must find the marker in an ordinary file.
  await native.writePlainFile(plain, marker);
  const found = (await native.findInFiles(plain, marker)).found;
  await native.deleteFile(plain);
  group['scanner-works'] = { ok: found, reason: found ? 'ok' : 'search-is-blind' };

  await SQLite.deleteDatabaseAsync(NAME);
  await SecureStore.deleteItemAsync(KEY);
  return group;
}

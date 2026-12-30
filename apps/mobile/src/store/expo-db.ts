/** The phone's side of the small database interface: SQLCipher through expo-sqlite, one connection for each file. */
import { Connection, PUBLIC_STEPS, StoreError, VAULT_STEPS, Vault, migrate, prepareVault, type Param, type Raw, type Row } from '@unfoldit/store';
import * as SQLite from 'expo-sqlite';
import native from '../../modules/vault/src';

export const VAULT_FILE = 'vault.db', PUBLIC_FILE = 'public.db', PUBLIC_FILE_TEST = 'selftest-public.db';

export async function openRaw(file: string): Promise<Raw> {
  const db = await SQLite.openDatabaseAsync(file, { useNewConnection: true });
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, p) => (await db.runAsync(sql, p as Param[])).changes,
    all: (sql, p) => db.getAllAsync<Row>(sql, p as Param[]),
    close: () => db.closeAsync(),
  };
}
/** The key goes in first. After that, and before anything is read or written, the cipher itself is checked. */
export async function openVaultFile(key: string, file = VAULT_FILE): Promise<{ vault: Vault; db: Connection; cipher: string }> {
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Error('bad key');
  const raw = await openRaw(file);
  try {
    if (!(await raw.all('PRAGMA cipher_version', []))[0]?.['cipher_version']) throw new StoreError('no-cipher');
    await raw.exec(`PRAGMA key = "x'${key}'"`);
    await raw.exec('PRAGMA cipher_memory_security = ON');
  } catch (e) { await raw.close(); throw e; }
  const db = new Connection(raw);
  try {
    const cipher = await prepareVault(db, true);
    await migrate(db, VAULT_STEPS);
    return { vault: new Vault(db, () => new Date()), db, cipher: cipher! };
  } catch (e) { await db.close(); throw e; }
}
export async function openPublic(file = PUBLIC_FILE): Promise<Connection> {
  const db = new Connection(await openRaw(file));
  await migrate(db, PUBLIC_STEPS);
  return db;
}
export const vaultFiles = {
  exists: () => native.databaseBytes(VAULT_FILE) >= 0,
  open: async (key: string) => (await openVaultFile(key)).vault,
  remove: async () => { if (native.databaseBytes(VAULT_FILE) >= 0) await SQLite.deleteDatabaseAsync(VAULT_FILE); },
};

/** Node's own SQLite behind the same small interface the phone uses, with places to break it. */
import { DatabaseSync } from 'node:sqlite';
import { Connection, VAULT_STEPS, Vault, migrate, prepareVault, type Param, type Raw, type Row } from '../src/index.ts';

export interface Broken { failOn?: RegExp; dieOn?: RegExp; slow?: RegExp; log?: string[] }
export function nodeRaw(path = ':memory:', broken: Broken = {}): Raw & { file: DatabaseSync } {
  const file = new DatabaseSync(path);
  const gate = async (sql: string) => {
    broken.log?.push(sql);
    if (broken.slow?.test(sql)) await new Promise((r) => setTimeout(r, 20)); else await null;
    if (broken.dieOn?.test(sql)) process.kill(process.pid, 'SIGKILL');
    if (broken.failOn?.test(sql)) throw new Error('Error code 13: database or disk is full');
  };
  return {
    file,
    exec: async (sql) => { await gate(sql); file.exec(sql); },
    run: async (sql, p) => { await gate(sql); return Number(file.prepare(sql).run(...(p as Param[])).changes); },
    all: async (sql, p) => { await gate(sql); return file.prepare(sql).all(...(p as Param[])).map((r) => ({ ...r })) as Row[]; },
    close: async () => { await null; file.close(); },
  };
}
export async function openVault(path = ':memory:', broken: Broken = {}, now = () => new Date('2026-12-30T10:00:00Z')) {
  const raw = nodeRaw(path, broken), db = new Connection(raw);
  await prepareVault(db, false);
  await migrate(db, VAULT_STEPS);
  return { raw, db, vault: new Vault(db, now) };
}

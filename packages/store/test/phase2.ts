/** A vault as Phase 2 left it: the saved rows of made-up cases put into the first step's tables, then moved on to the end of the given steps (which start with the first one). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Connection, VAULT_STEPS, Vault, migrate, prepareVault, type Db, type Param, type Step } from '../src/index.ts';
import { nodeRaw } from './node-db.ts';

export async function phase2(steps: readonly Step[], path = ':memory:') {
  const raw = nodeRaw(path), db = new Connection(raw);
  await prepareVault(db, false); await migrate(db, VAULT_STEPS.slice(0, 1));
  const { rows } = JSON.parse(readFileSync(join(import.meta.dirname, '../../fixtures/vaults/phase-02-text.json'), 'utf8')) as { rows: Record<string, Record<string, Param>[]> };
  for (const [table, list] of Object.entries(rows)) for (const r of list) await db.run(`INSERT INTO ${table} (${Object.keys(r).join()}) VALUES (${Object.keys(r).map(() => '?').join()})`, ...Object.values(r));
  await migrate(db, steps);
  return { raw, db, vault: new Vault(db, () => new Date('2026-12-30T11:00:00Z')) };
}

/** Every table with its columns and rows in a fixed order. With `only`, just those columns, so a table that grew can be compared with what it was. */
export type Snapshot = Record<string, { columns: string[]; rows: string[] }>;
export async function snapshot(db: Db, only?: Snapshot): Promise<Snapshot> {
  const out: Snapshot = {};
  const tables = await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'search_index%' ORDER BY name");
  for (const { name } of tables) {
    const all = (await db.all<{ name: string }>(`PRAGMA table_info(${name})`)).map((c) => c.name), columns = only ? (only[name]?.columns ?? []) : all;
    if (only && !only[name]) continue;
    const rows = await db.all(`SELECT ${columns.join() || '1'} FROM ${name} ORDER BY rowid`);
    out[name] = { columns, rows: rows.map((r) => JSON.stringify(r)) };
  }
  return out;
}

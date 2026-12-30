/** Two real databases and the packaged feed, as on the phone, for the tests of updates, repair and sending. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DraftView, DuView } from '@unfoldit/core';
import { Connection, PUBLIC_STEPS, VAULT_STEPS, Vault, migrate, prepareVault, type Param } from '@unfoldit/store';
import { nodeRaw, openVault, type Broken } from '../../../packages/store/test/node-db.ts';
import { readFile, type Unpack } from '../src/case/files.ts';
import type { FromFile } from '../src/case/text.ts';
import { toPackage, unzip } from '@unfoldit/fixtures/office';
import { Updates, packagedGet, type Get } from '../src/updates-core.ts';

export const digest = async (text: string) => ({ sha256: createHash('sha256').update(text).digest('hex'), bytes: Buffer.byteLength(text) });
export const SUP = 'ons-tus-2024/staff-management/supervisors', OLD = `${SUP}@2024-10-21`, NEW = `${SUP}@2024-11-21`;
export async function world(get: Get = packagedGet, broken: Broken = {}) {
  const pub = new Connection(nodeRaw()); await migrate(pub, PUBLIC_STEPS);
  let at = new Date('2026-12-30T10:00:00Z');
  const clock = { now: () => at, set: (iso: string) => { at = new Date(iso); } };
  const { vault, db } = await openVault(':memory:', broken, clock.now), asked: string[] = [];
  const updates = new Updates({ get: (p) => { asked.push(p); return get(p); }, digest, now: clock.now, publicDb: async () => pub });
  return { vault, db, pub, updates, asked, clock, get: async (id: string) => (await vault.openCase(id))! };
}
/** A vault as an earlier phase left it, opened by the app of today. */
export async function upgraded(file = 'phase-02-text.json', steps = 1): Promise<{ vault: Vault; db: Connection }> {
  const db = new Connection(nodeRaw()); await prepareVault(db, false); await migrate(db, VAULT_STEPS.slice(0, steps));
  const { rows } = JSON.parse(readFileSync(join(import.meta.dirname, '../../../packages/fixtures/vaults', file), 'utf8')) as { rows: Record<string, Record<string, Param>[]> };
  // A table may refer to one that is filled later, so the references are checked at the end.
  await db.exec('PRAGMA foreign_keys = OFF');
  for (const [table, list] of Object.entries(rows)) for (const r of list) await db.run(`INSERT INTO ${table} (${Object.keys(r).join()}) VALUES (${Object.keys(r).map(() => '?').join()})`, ...Object.values(r));
  await db.exec('PRAGMA foreign_keys = ON');
  if ((await db.all('PRAGMA foreign_key_check')).length) throw new Error('the sample does not fit together');
  await migrate(db, VAULT_STEPS);
  return { db, vault: new Vault(db, () => new Date('2026-12-30T11:00:00Z')) };
}
export const draft = (c: { evaluation: { result: unknown } }) => c.evaluation.result as DraftView, du = (c: { evaluation: { result: unknown } }) => c.evaluation.result as DuView;
export const actions = (c: Parameters<typeof draft>[0]) => draft(c).effects.map((e) => [e.action, e.from, e.to].filter(Boolean).join(' '));
export const SEVEN = ['change 62% 65%', 'change below above', 'refresh', 'keep', 'keep', 'ask', 'untouched'];
/** What the native module does on the phone. */
export const unpack: Unpack = async (b) => { try { return { ok: true, value: toPackage(unzip(Buffer.from(b))) }; } catch { return { ok: false, failure: 'damaged' }; } };
/** A file as the app has it after it was chosen. */
export async function given(name: string, bytes: Uint8Array): Promise<{ text: string; from: FromFile }> { const f = await readFile(name, bytes, unpack); if (!f.ok) throw new Error(f.problem); const file = { id: `file-${name}`, name, format: f.file.format, bytes, sha256: createHash('sha256').update(bytes).digest('hex') }; return { text: f.file.text, from: { file, boxes: f.file.boxes, unread: f.file.unread } }; }

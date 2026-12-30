/** Checks that only the phone can answer: the same store on Android's SQLCipher. Everything here is made up, and the key is published. */
import { StoreError, VAULT_STEPS, migrate, type NewCase, type SavedEvaluation } from '@unfoldit/store';
import * as SQLite from 'expo-sqlite';
import proof from '../../modules/native-proof/src';
import { answerCoverage, changeDate, newDuCase, newTextCase, onsText, relinkFor } from '../case/build';
import type { DraftView } from '@unfoldit/core';
import { PUBLIC_FILE_TEST, openPublic, openVaultFile } from '../store/expo-db';
import native from '../../modules/vault/src';
import { Updates, packagedGet } from '../updates-core';

/** Published on purpose. It protects nothing and is only in the self-test app. */
export const TEST_KEY = '7e57'.repeat(16);
const OTHER_KEY = '0b5e'.repeat(16), FILE = 'selftest.db', KILL = 'selftest-kill.db';
export const SAMPLE = 'phase-02-sample.db';
const pathOf = (f: string) => `${SQLite.defaultDatabaseDirectory}/${f}`;
const remove = (f: string) => SQLite.deleteDatabaseAsync(f).catch(() => undefined);
const reason = async (p: Promise<unknown>) => { try { await p; return 'nothing'; } catch (e) { return e instanceof StoreError ? e.reason : String(e); } };
function same(a: unknown, b: unknown, what: string) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what}: ${JSON.stringify(a)}`.slice(0, 160)); }

export async function storeChecks(): Promise<Record<string, string>> {
  const out: Record<string, string> = {}, check = async (name: string, f: () => Promise<void>) => { try { await f(); out[name] = 'ok'; } catch (e) { out[name] = `FAIL ${e instanceof Error ? e.message : String(e)}`; } };
  await remove(FILE);
  let { vault, db, cipher } = await openVaultFile(TEST_KEY, FILE);
  const ids = async (q: string) => (await vault.search(q)).map((c) => c.id).sort();
  const marker = `MARKER${Math.random().toString(36).slice(2).toUpperCase()}`;
  try {
    await check('cipher and settings', async () => { if (!/^4\./.test(cipher)) throw new Error(cipher); same((await db.all('PRAGMA foreign_keys'))[0], { foreign_keys: 1 }, 'foreign keys'); });
    await check('Hindi search keeps whole words', async () => {
      await vault.createCase(newTextCase('a', 'text', 'check', 'a', 'x', 'दिल्ली में पैसा वापस मिला।')); await vault.createCase(newTextCase('b', 'text', 'check', 'b', 'x', `दिल्ली से वापसी, "quoted" re\u0301sume\u0301 ${marker} 62%`));
      same([await ids('दिल्ली'), await ids('वापस'), await ids('वापसी'), await ids('r\u00e9sum\u00e9'), await ids('"quoted" दिल्ली')], [['a', 'b'], ['a'], ['b'], ['b'], ['b']], 'found');
    });
    await check('odd search text is harmless', async () => { for (const q of ['', '"', "'; DROP TABLE case_; --", '*', 'NEAR(', 'a AND', '\u0000', '\u093f', '-', '(', '😀']) await vault.search(q); same((await vault.listCases()).length, 2, 'cases'); });
    await check('deleted words leave the index', async () => { same((await db.all("SELECT v FROM search_index_config WHERE k = 'secure-delete'"))[0], { v: 1 }, 'setting'); await vault.deleteCase('a'); same([await ids('वापस'), await vault.openCase('a')], [[], null], 'left'); });
    await check('a failed transaction leaves nothing', async () => { await reason(db.transaction(async (tx) => { await tx.run("INSERT INTO setting VALUES ('x','y')"); throw new Error('stop'); })); same(await vault.settings(), {}, 'settings'); });
    await check('an interrupted migration leaves the old version', async () => { await reason(migrate(db, [...VAULT_STEPS, ['CREATE TABLE extra (a TEXT)', 'NOT SQL']])); same([(await db.all('PRAGMA user_version'))[0], (await db.all("SELECT name FROM sqlite_master WHERE name = 'extra'")).length], [{ user_version: VAULT_STEPS.length }, 0], 'version'); });
    await check('storage full, simulated', async () => {
      const pages = Number((await db.all<{ page_count: number }>('PRAGMA page_count'))[0]!.page_count);
      await db.all(`PRAGMA max_page_count = ${pages + 2}`);
      same(await reason(vault.createCase(newTextCase('big', 'text', 'check', 'big', 'x', 'Supervisors said 62% again.\n'.repeat(300)))), 'full', 'failure');
      await db.all('PRAGMA max_page_count = 1073741823');
      same([(await vault.listCases()).map((c) => c.id), (await db.all('PRAGMA integrity_check'))[0]], [['b'], { integrity_check: 'ok' }], 'after');
    });
    await check('nothing readable in the files, during and after a change', async () => {
      let during = { files: [] as string[], found: true };
      await db.transaction(async (tx) => { await tx.run('INSERT INTO setting VALUES (?,?)', 'marker', marker); await tx.run('UPDATE document_line SET text = text'); during = await proof.findInFiles(pathOf(FILE), marker); });
      const after = await proof.findInFiles(pathOf(FILE), marker);
      if (!during.files.includes('-journal')) throw new Error(`no journal seen: ${during.files.join()}`);
      same([during.found, after.found], [false, false], 'marker');
      await proof.writePlainFile(`${pathOf(FILE)}-control`, marker); const control = await proof.findInFiles(pathOf(FILE), marker); await proof.deleteFile(`${pathOf(FILE)}-control`);
      same(control.found, true, 'control');
    });
    await check('closing drops waiting work and refuses the rest', async () => {
      const first = db.transaction(async (tx) => { await tx.run("INSERT INTO setting VALUES ('one','1')"); await new Promise((r) => setTimeout(r, 30)); await tx.run("INSERT INTO setting VALUES ('two','2')"); }), waiting = reason(db.run("INSERT INTO setting VALUES ('three','3')"));
      await new Promise((r) => setTimeout(r, 10)); const closed = vault.close();
      same([await waiting, await reason(vault.listCases())], ['closed', 'closed'], 'refused'); await first; await closed;
      ({ vault, db, cipher } = await openVaultFile(TEST_KEY, FILE));
      const s = await vault.settings(); same([s['one'], s['two'], s['three'] ?? null], ['1', '2', null], 'saved');
    });
    await check('a wrong key opens nothing', async () => { await vault.close(); const r = await reason(openVaultFile(OTHER_KEY, FILE)); if (!/not a database/i.test(r)) throw new Error(r); ({ vault, db, cipher } = await openVaultFile(TEST_KEY, FILE)); same((await vault.listCases()).length, 1, 'cases'); });
    await check('a newer database is refused', async () => { await db.exec('PRAGMA user_version = 99'); await vault.close(); same(await reason(openVaultFile(TEST_KEY, FILE)), 'newer-database', 'reason'); });
  } finally { await vault.close().catch(() => undefined); await remove(FILE); }
  return out;
}

/** How long the slow parts take on this phone, for a text of a given number of figures. */
export async function timings(): Promise<string> {
  const out: string[] = [], line = 'Supervisors rated 62% of staff management time as very important, says the Office for National Statistics. ';
  for (const n of [5, 20, 60]) {
    const text = line.repeat(n).replace(/\. /g, '.\n\n'); let at = performance.now();
    const made = newTextCase('t', 'text', 'check', 't', 'x', text), link = performance.now() - at;
    await remove(FILE); const { vault } = await openVaultFile(TEST_KEY, FILE); at = performance.now(); await vault.createCase(made); const save = performance.now() - at; await vault.close(); await remove(FILE);
    out.push(`${n} figures: link ${Math.round(link)} ms, save ${Math.round(save)} ms`);
  }
  return out.join('; ');
}

const killCase = () => newTextCase('kill-0', 'text', 'check', 'kill-0', 'x', Array.from({ length: 60 }, () => 'Supervisors rated 62% of staff management time as very important, says the Office for National Statistics.').join('\n\n'));
/** Saves large cases without end. The script stops the app somewhere in the middle. */
export async function saveUntilKilled(tell: (n: number) => void): Promise<void> {
  await remove(KILL);
  // Worked out once and copied, so that nearly all of the time is spent writing.
  const { vault } = await openVaultFile(TEST_KEY, KILL), first = JSON.stringify(killCase());
  for (let i = 0; i < 500; i++) { await vault.createCase(JSON.parse(first.replaceAll('kill-0', `kill-${i}`)) as NewCase); tell(i + 1); }
  await vault.close();
}
export async function afterKill(): Promise<string> {
  const { vault, db } = await openVaultFile(TEST_KEY, KILL);
  try {
    const n = (await vault.listCases()).length, count = async (q: string) => Number((await db.all<{ n: number }>(q))[0]!.n);
    const lines = await count('SELECT count(*) AS n FROM document_line'), uses = await count('SELECT count(*) AS n FROM statement_use'), links = await count('SELECT count(*) AS n FROM use_link'), results = await count('SELECT count(*) AS n FROM evaluation'), found = await count('SELECT count(*) AS n FROM search_index');
    const one = killCase(), perLines = one.documents[0]!.lines.length, perUses = one.uses!.length;
    const whole = n > 0 && lines === perLines * n && uses === perUses * n && links === uses && results === n && found === 2 * n && (await db.all('PRAGMA integrity_check'))[0]?.['integrity_check'] === 'ok';
    return `${whole ? 'Whole' : 'BROKEN'}: ${n} cases, ${lines} lines, ${uses} uses`;
  } finally { await vault.close(); await remove(KILL); }
}

/** One filled vault with made-up data, kept in the repository as the upgrade test for Phase 10. */
export async function makeSample(): Promise<void> {
  await remove(SAMPLE);
  const { vault, db } = await openVaultFile(TEST_KEY, SAMPLE);
  try {
    const get = async (id: string) => (await vault.openCase(id))!;
    await vault.createCase(newDuCase('sample-du', 'Sample DU', 'check', false));
    await vault.saveRevision('sample-du', 1, answerCoverage(await get('sample-du'), 'dont-know'));
    await vault.saveRevision('sample-du', 2, changeDate(await get('sample-du'), '2026-12-22')!);
    await vault.createCase(newDuCase('sample-covered', 'Sample covered page', 'explain', true));
    await vault.createCase(newTextCase('sample-ons', 'ons', 'check', 'Sample ONS', 'ONS', onsText));
    await vault.createCase(newTextCase('sample-text', 'text', 'check', 'Sample text', 'x', 'पैसा वापस मिला। Staff rated 62% as very important.\n\nStaff rated 62% as very important.'));
    const c = await get('sample-text'), row = ((c.evaluation as SavedEvaluation).result as DraftView).rows[0]!;
    await vault.decideLink('sample-text', 1, row.useId, { choice: 'confirm', claimId: row.offer!.claimId, evidenceVersionId: row.offer!.evidenceVersionId }, relinkFor(c));
    await vault.createCase(newDuCase('sample-gone', 'Sample deleted', 'check', false)); await vault.deleteCase('sample-gone');
    await vault.pin('sample-du', true); await vault.set('grace', '60');
    await db.run("INSERT INTO receipt (id, case_id, revision, state, detail, created_at) VALUES ('sample-receipt','sample-du',1,'unknown','{}','2026-12-30T00:00:00.000Z')");
    await db.run("INSERT INTO applied_event (event_id, case_id, applied_at) VALUES ('sample-event','sample-ons','2026-12-30T00:00:00.000Z')");
    await db.run("INSERT INTO backup_checkpoint VALUES ('sample-backup','none','2026-12-30T00:00:00.000Z',NULL)");
  } finally { await vault.close(); }
}
export async function openSample(assetId: number): Promise<string> {
  await remove(SAMPLE);
  await SQLite.importDatabaseFromAssetAsync(SAMPLE, { assetId, forceOverwrite: true });
  const { vault, db } = await openVaultFile(TEST_KEY, SAMPLE);
  try {
    const c = await vault.openCase('sample-du'), text = await vault.openCase('sample-text');
    same([(await vault.listCases()).map((x) => x.id).sort(), c?.revision, c?.pinned, text?.links.map((l) => l.status), (await vault.search('वापस')).map((x) => x.id), (await db.all('SELECT id FROM deletion')).length, (await db.all('SELECT id FROM receipt')).length], [['sample-covered', 'sample-du', 'sample-ons', 'sample-text'], 3, true, ['confirmed', 'not-sure'], ['sample-text'], 1, 1], 'sample');
    // Upgraded to today's tables. The packaged update goes through the same checks and reaches each case once.
    await remove(PUBLIC_FILE_TEST);
    const updates = new Updates({ get: packagedGet, verify: async () => false, digest: (t) => native.digestText(t), now: () => new Date(), publicDb: () => openPublic(PUBLIC_FILE_TEST) });
    try {
      same(await updates.check(), { ok: true, added: 1 }, 'check'); await updates.review(vault); same(await updates.review(vault), 0, 'second review');
      const count = async (id: string) => { const v = ((await vault.openCase(id))!.evaluation as SavedEvaluation).result as DraftView; return ['change', 'refresh', 'keep', 'ask', 'untouched'].map((a) => v.effects.filter((e) => e.action === a).length); };
      same([await count('sample-ons'), (await vault.openCase('sample-du'))!.revision, (await db.all('SELECT id FROM receipt WHERE attempt_id IS NULL')).length, (await db.all('SELECT event_id FROM applied_event WHERE bundle IS NULL')).length], [[2, 1, 2, 1, 1], 3, 1, 1], 'after the update');
    } finally { await (await updates.db()).close(); await remove(PUBLIC_FILE_TEST); }
    return 'Opened: 4 cases, upgraded, one update taken in once';
  } finally { await vault.close(); await remove(SAMPLE); }
}

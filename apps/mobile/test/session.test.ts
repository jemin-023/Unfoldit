import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Connection, StoreError, type Vault } from '@unfoldit/store';
import type { Answer, KeyFailure, Slot } from '../modules/vault/src/index.ts';
import { Draft, Session, createUnlessCancelled, type Keys } from '../src/session-core.ts';
import { openVault } from '../../../packages/store/test/node-db.ts';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { newTextCase } from '../src/case/build.ts';

const ok = <T>(value: T): Answer<T> => ({ ok: true, value }), bad = (failure: KeyFailure) => ({ ok: false, failure }) as const;
const wait = (ms = 5) => new Promise((r) => setTimeout(r, ms));
function world(slots: Slot[] = []) {
  const folder = mkdtempSync(join(tmpdir(), 'unfoldit-session-')), path = join(folder, 'v.db');
  const w = { slots, file: false, now: 0, next: null as KeyFailure | null, hold: null as Promise<void> | null, failOpen: null as Error | null, opened: [] as Vault[], removed: 0, forgot: 0 };
  const ask = async (): Promise<Answer<string>> => { await w.hold; if (w.next) { const f = w.next; w.next = null; return bad(f); } return ok('key'); };
  const keys: Keys = {
    status: async () => ok({ exists: w.slots.length > 0, slots: w.slots, screenLock: true, lockSupported: true }),
    create: async () => { w.slots = ['device']; return ok('key'); }, openDevice: ask, openLocked: ask, openRecovery: async (c) => (c === 'good' ? ok('key') : bad('wrong-code')),
    turnLockOn: async () => ok('good'), newCode: async () => ok('good'), confirmCode: async (c) => { if (c !== 'good') return bad('wrong-code'); w.slots = ['locked', 'recovery']; return ok(null); },
    turnLockOff: async () => { if (w.next) { const f = w.next; w.next = null; return bad(f); } w.slots = ['device']; return ok(null); }, forget: async () => { w.forgot++; return ok(null); }, destroy: async () => { w.slots = []; return ok(null); },
  };
  const s = new Session(keys, { exists: () => w.file, open: async () => { if (w.failOpen) throw w.failOpen; const { vault } = await openVault(path); w.file = true; w.opened.push(vault); return vault; }, remove: async () => { w.removed++; w.file = false; rmSync(path, { force: true }); } }, () => w.now);
  return { w, s, gone: async () => { for (const v of w.opened) await v.close().catch(() => undefined); rmSync(folder, { recursive: true, force: true }); } };
}
const it = (name: string, slots: Slot[], work: (x: ReturnType<typeof world>) => Promise<void>) => test(name, async () => { const x = world(slots); if (slots.length) x.w.file = true; try { await work(x); } finally { await x.gone(); } });
const at = (s: Session): string => s.phase.at, must = (s: Session) => s.phase.at === 'open' && s.phase.mustProtect;
const closed = (e: unknown) => e instanceof StoreError && e.reason === 'closed';
const locked: Slot[] = ['locked', 'recovery'];

it('first start makes a vault, later starts open it', [], async ({ s, w }) => { await s.start(); assert.equal(at(s), 'open'); assert.deepEqual(w.slots, ['device']); });
it('a missing or damaged part is named, and nothing is reset', ['device'], async ({ s, w }) => {
  w.file = false; await s.start(); assert.deepEqual(s.phase, { at: 'broken', why: 'missing' });
  w.file = true; w.next = 'key-destroyed'; await s.start(); assert.deepEqual(s.phase, { at: 'broken', why: 'key' });
  w.next = 'invalid-state'; await s.start(); assert.deepEqual(s.phase, { at: 'broken', why: 'damaged' });
  for (const [e, why] of [[new StoreError('newer-database'), 'newer'], [new StoreError('no-cipher'), 'cipher'], [new Error('file is not a database'), 'damaged']] as const) { w.failOpen = e; await s.start(); assert.deepEqual(s.phase, { at: 'broken', why }); }
  assert.equal(w.removed, 0); assert.deepEqual(w.slots, ['device']);
});
it('with the lock on, nothing opens without asking, and each refusal is named', locked, async ({ s, w }) => {
  await s.start(); assert.deepEqual(s.phase, { at: 'locked', problem: null }); assert.equal(w.opened.length, 0);
  await assert.rejects(s.run((v) => v.listCases()), closed);
  for (const f of ['cancelled', 'unavailable', 'key-destroyed'] as const) { w.next = f; await s.unlock(); assert.deepEqual(s.phase, { at: 'locked', problem: f }); }
  await s.recover('bad'); assert.deepEqual(s.phase, { at: 'locked', problem: 'wrong-code' });
  await s.unlock(); assert.equal(at(s), 'open');
});
it('after a recovery the lock must be set up again', locked, async ({ s }) => {
  await s.start(); await s.recover('good');
  assert.ok(must(s));
  await s.dropCode(); assert.ok((await s.confirmCode('bad')).ok === false && must(s));
  await s.confirmCode('good'); assert.ok(at(s) === 'open' && !must(s));
});
it('leaving locks at once, or after a minute, measured on return', locked, async ({ s, w }) => {
  await s.start(); await s.unlock(); s.leave(); assert.equal(at(s), 'locked'); s.comeBack();
  await s.unlock(); await s.setGrace(60);
  w.now = 1000; s.leave(); assert.equal(at(s), 'open'); w.now = 60_999; s.comeBack(); assert.equal(at(s), 'open');
  w.now = 100_000; s.leave(); w.now = 160_000; s.comeBack(); assert.equal(at(s), 'locked');
  await s.unlock(); assert.equal(s.graceSeconds, 60, 'kept in the vault');
  s.lock(); assert.equal(at(s), 'locked');
});
it('with the lock off, leaving does not lock', ['device'], async ({ s, w }) => { await s.start(); s.leave(); w.now = 1e9; s.comeBack(); s.lock(); assert.equal(at(s), 'open'); });
it('a quick unlock never brings back work from the session before', locked, async ({ s, w }) => {
  await s.start(); await s.unlock();
  const old = w.opened[0]!;
  let go = () => undefined as void; const slow = new Promise<void>((r) => { go = r; });
  const late = s.run(async (v) => { const n = await v.listCases(); await slow; return n; }); late.catch(() => undefined);
  const screen = s.generation;
  s.lock(); const unlocking = s.unlock(); go();
  await assert.rejects(late, closed); await unlocking;
  assert.equal(at(s), 'open'); assert.notEqual(s.generation, screen);
  await assert.rejects(old.listCases(), closed); await assert.rejects(old.set('x', 'y'), closed);
  assert.deepEqual(await s.run((v) => v.listCases()), []);
});
it('a save under way when it locks is whole, and one that waits is dropped', locked, async ({ s }) => {
  await s.start(); await s.unlock();
  const make = (id: string) => newTextCase(id, 'text', 'check', id, 'x', '62% again');
  const first = s.run((v) => v.createCase(make('a'))), second = s.run((v) => v.createCase(make('b')));
  first.catch(() => undefined); second.catch(() => undefined);
  for (let i = 0; i < 10; i++) await null; s.lock();
  await assert.rejects(first, closed); await assert.rejects(second, closed);
  await s.unlock();
  assert.deepEqual((await s.run((v) => v.listCases())).map((c) => c.id), ['a']);
});
it('locked again while Android was still asking: the late yes opens nothing', locked, async ({ s, w }) => {
  await s.start(); let go = () => undefined as void; w.hold = new Promise<void>((r) => { go = r; });
  const u = s.unlock(); void s.start(); await wait(); go(); await u; w.hold = null;
  assert.equal(at(s), 'locked'); assert.equal(w.opened.length, 0);
});
it('Android’s unlock window does not count as leaving', locked, async ({ s, w }) => {
  await s.start(); let go = () => undefined as void; w.hold = new Promise<void>((r) => { go = r; });
  const u = s.unlock(); s.leave(); s.comeBack(); go(); await u; assert.equal(at(s), 'open');
});
it('leaving for good while Android was asking still locks', locked, async ({ s, w }) => {
  await s.start(); let go = () => undefined as void; w.hold = new Promise<void>((r) => { go = r; });
  const u = s.unlock(); s.leave(); go(); await u; assert.equal(at(s), 'open');
  await wait(1600); assert.equal(at(s), 'locked');
});
it('unfinished text is saved on the way out if the user agreed, and never after a cancel', locked, async ({ s }) => {
  await s.start(); await s.unlock();
  const kept = new Draft('d1', true), not = new Draft('d2', false), dropped = new Draft('d3', true);
  for (const d of [kept, not, dropped]) { d.text = `text ${d.id}`; s.beforeLeaving((v) => d.save(v)); }
  await s.run((v) => dropped.save(v)); const queued = s.run((v) => dropped.save(v)); await s.run((v) => dropped.cancel(v)); await queued;
  s.leave(); s.comeBack(); await s.unlock();
  assert.deepEqual((await s.run((v) => v.staged<{ text: string }>())).map((x) => x.payload.text), ['text d1']);
  await s.run((v) => kept.cancel(v)); s.leave(); s.comeBack(); await s.unlock();
  assert.deepEqual(await s.run((v) => v.staged()), []);
});
it('a cancel while the case is being written leaves no case', ['device'], async ({ s }) => {
  await s.start(); let stop = false;
  const p = createUnlessCancelled(s, newTextCase('a', 'text', 'check', 'a', 'x', 'secret 62%'), () => stop); stop = true;
  assert.equal(await p, 'cancelled');
  assert.deepEqual([await s.run((v) => v.listCases()), await s.run((v) => v.search('secret'))], [[], []]);
  assert.equal(await createUnlessCancelled(s, newTextCase('b', 'text', 'check', 'b', 'x', '62%'), () => false), 'saved');
});
it('delete everything leaves an empty vault without a lock', locked, async ({ s, w }) => {
  await s.start(); await s.unlock(); await s.run((v) => v.createCase(newTextCase('a', 'text', 'check', 'a', 'x', 'x')));
  await s.deleteEverything();
  assert.deepEqual([at(s), w.removed, w.slots], ['open', 1, ['device']]); assert.deepEqual(await s.run((v) => v.listCases()), []);
  assert.ok(Connection);
});
it('a screen that is made again does not open the vault a second time', ['device'], async ({ s, w }) => {
  await Promise.all([s.start(), s.start()]); await s.start();
  assert.equal(w.opened.length, 1); assert.equal(at(s), 'open');
});
it('a screen that is made again locks an open vault that has a lock, and closes it', locked, async ({ s, w }) => {
  await s.start(); await s.unlock(); await s.start();
  assert.equal(at(s), 'locked'); await wait(); assert.equal(w.opened[0]!.closed, true, 'no vault stays open behind the locked screen');
});

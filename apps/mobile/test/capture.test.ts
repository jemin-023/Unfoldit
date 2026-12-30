import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createJob, type Job, type PageTransform, type RawPage } from '@unfoldit/core';
import { StoreError, type Vault } from '@unfoldit/store';
import type { Answer, KeyFailure, Slot } from '../modules/vault/src/index.ts';
import { openVault } from '../../../packages/store/test/node-db.ts';
import { Session, type Keys } from '../src/session-core.ts';
import {
  LIMITS,
  ReadingJob,
  ShareQueue,
  mayGoOn,
  mayStart,
  validRawPage,
  type ReadingTools,
  type Refused,
  type Resources,
  type ShareNative,
  type TakeResult,
} from '../src/capture-core.ts';

const MB = 1024 * 1024;
const okAnswer = <T>(value: T): Answer<T> => ({ ok: true, value });
const badAnswer = (failure: KeyFailure) => ({ ok: false, failure }) as const;

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const okResources = (overrides: Partial<Resources> = {}): Resources => ({
  freeBytes: 500 * MB,
  heat: 'normal',
  battery: 80,
  charging: false,
  saver: false,
  memoryLow: false,
  ...overrides,
});

function makeJob(overrides: Partial<Job> = {}): Job {
  const base = createJob({
    id: 'job-1',
    request: 'add-document',
    trigger: 'user',
    caseRevision: '0',
    sourceVersions: {},
    permission: true,
    permissionEpoch: 1,
    versions: { model: 'mlkit-1', schema: '1', rules: '1' },
    limits: { pages: LIMITS.casePages, steps: 200, seconds: 600 },
  });
  if ('error' in base) throw new Error(base.error);
  return { ...base, ...overrides };
}

function makeRaw(pageId: string, reading: number, transform: PageTransform = { turn: 0, corners: null }): RawPage {
  return {
    pageId,
    reading,
    transform,
    width: 1000,
    height: 1400,
    latin: {
      state: 'done',
      lines: [{ text: '62%', box: [0.1, 0.1, 0.2, 0.05], angle: 0, words: [{ text: '62%', box: [0.1, 0.1, 0.2, 0.05], confidence: null }] }],
    },
    devanagari: { state: 'done', lines: [] },
    hidden: { state: 'none' },
    measures: {
      sharpness: 1,
      glare: 0,
      dark: 0,
      textHeight: 20,
      tiles: { columns: 1, rows: 1, light: [1], ink: [0.1] },
    },
  };
}

/** A page with a file of its own, or, with `shared`, page n of one file that all pages come from. */
async function addPage(vault: Vault, stagingId: string, pageId: string, shared?: { fileId: string; filePage: number }): Promise<void> {
  const fileId = shared?.fileId ?? `${stagingId}-${pageId}`;
  if (!shared) {
    await vault.beginFile({ stagingId }, { id: fileId, kind: 'page', mime: 'image/webp', pageId });
    await vault.fileReady({ id: fileId, kind: 'page', mime: 'image/webp', bytes: 10, sha256: `sha-${fileId}`, pageId });
  }
  await vault.changePages(stagingId, { add: pageId, fileId, filePage: shared?.filePage ?? 1 });
}
async function stagePages(vault: Vault, stagingId: string, pageIds: string[], sharedFile?: string): Promise<void> {
  await vault.stage(stagingId, { note: 'private' });
  if (sharedFile) {
    await vault.beginFile({ stagingId }, { id: sharedFile, kind: 'original', mime: 'application/pdf', pageId: null });
    await vault.fileReady({ id: sharedFile, kind: 'original', mime: 'application/pdf', bytes: 10, sha256: 'sha-pdf', pageId: null });
  }
  for (const [i, pageId] of pageIds.entries()) await addPage(vault, stagingId, pageId, sharedFile ? { fileId: sharedFile, filePage: i + 1 } : undefined);
}

function makeSessionWorld(slots: Slot[]) {
  const folder = mkdtempSync(join(tmpdir(), 'unfoldit-capture-'));
  const path = join(folder, 'v.db');
  const w = { slots, file: slots.length > 0, now: 0, opened: [] as Vault[] };
  const keys: Keys = {
    status: async () => okAnswer({ exists: w.slots.length > 0, slots: w.slots, screenLock: true, lockSupported: true }),
    create: async () => {
      w.slots = ['device'];
      return okAnswer('key');
    },
    openDevice: async () => okAnswer('key'),
    openLocked: async () => okAnswer('key'),
    openRecovery: async (c) => (c === 'good' ? okAnswer('key') : badAnswer('wrong-code')),
    turnLockOn: async () => okAnswer('good'),
    newCode: async () => okAnswer('good'),
    confirmCode: async () => okAnswer(null),
    turnLockOff: async () => okAnswer(null),
    forget: async () => okAnswer(null),
    destroy: async () => okAnswer(null),
  };
  const session = new Session(
    keys,
    {
      exists: () => w.file,
      open: async () => {
        const { vault } = await openVault(path);
        w.file = true;
        w.opened.push(vault);
        return vault;
      },
      remove: async () => {
        w.file = false;
        rmSync(path, { force: true });
      },
    },
    () => w.now,
  );
  const cleanup = async () => {
    for (const v of w.opened) await v.close().catch(() => undefined);
    rmSync(folder, { recursive: true, force: true });
  };
  return { w, session, cleanup };
}

// --- Part 1: resources and limits ---

test('mayGoOn checks heat, battery when not charging, and low memory', () => {
  assert.deepEqual(mayGoOn(okResources()), { ok: true });
  assert.deepEqual(mayGoOn(okResources({ heat: 'warm' })), { ok: true });
  assert.deepEqual(mayGoOn(okResources({ saver: true })), { ok: true });
  assert.deepEqual(mayGoOn(okResources({ battery: LIMITS.minBattery, charging: false })), { ok: true });
  assert.deepEqual(mayGoOn(okResources({ battery: 5, charging: true })), { ok: true });
  assert.deepEqual(mayGoOn(okResources({ heat: 'severe' })), { ok: false, why: 'heat' });
  assert.deepEqual(mayGoOn(okResources({ battery: 9, charging: false })), { ok: false, why: 'battery' });
  assert.deepEqual(mayGoOn(okResources({ memoryLow: true })), { ok: false, why: 'memory' });
});

test('mayStart requires at least twice file size plus 50 MB', () => {
  const fileBytes = 12 * MB;
  const needed = 2 * fileBytes + LIMITS.freeSpaceBufferBytes;
  assert.deepEqual(mayStart(needed, fileBytes), { ok: true });
  assert.deepEqual(mayStart(needed + 1024, fileBytes), { ok: true });
  assert.deepEqual(mayStart(needed - 1, fileBytes), { ok: false, why: 'space' });
  assert.deepEqual(mayStart(0, 0), { ok: false, why: 'space' });
  assert.deepEqual(mayStart(LIMITS.freeSpaceBufferBytes, 0), { ok: true });
  assert.deepEqual(mayStart(Number.NaN, fileBytes), { ok: false, why: 'space' });
  assert.deepEqual(mayStart(needed, -1), { ok: false, why: 'space' });
});

test('LIMITS holds the exported section 4 values', () => {
  assert.equal(LIMITS.fileBytes, 25 * MB);
  assert.equal(LIMITS.casePages, 40);
  assert.equal(LIMITS.caseBytes, 100 * MB);
  assert.equal(LIMITS.shareCount, 5);
  assert.equal(LIMITS.shareBytes, 50 * MB);
  assert.equal(LIMITS.freeSpaceFactor, 2);
  assert.equal(LIMITS.freeSpaceBufferBytes, 50 * MB);
  assert.equal(LIMITS.minBattery, 10);
});

test('validRawPage rejects wrong identity or missing/invalid fields', () => {
  const good = makeRaw('p1', 1);
  assert.equal(validRawPage(good, { pageId: 'p1', reading: 1 }), true);
  assert.equal(validRawPage(good, { pageId: 'p2', reading: 1 }), false);
  assert.equal(validRawPage(good, { pageId: 'p1', reading: 2 }), false);
  assert.equal(validRawPage(null, { pageId: 'p1', reading: 1 }), false);
  assert.equal(validRawPage({ ...good, width: 0 }, { pageId: 'p1', reading: 1 }), false);
  assert.equal(validRawPage({ ...good, transform: { turn: 45, corners: null } }, { pageId: 'p1', reading: 1 }), false);
  assert.equal(validRawPage({ ...good, latin: { state: 'done' } }, { pageId: 'p1', reading: 1 }), false);
  assert.equal(validRawPage({ ...good, hidden: { state: 'found', text: 123, spans: null } }, { pageId: 'p1', reading: 1 }), false);
  assert.equal(validRawPage({ ...good, measures: { ...good.measures, tiles: { columns: 1, rows: 1, light: ['x'], ink: [0] } } }, { pageId: 'p1', reading: 1 }), false);
});

// --- Part 2: ReadingJob ---

test('resumes at page 7 after heat pause and never calls recognise again for pages 1 to 6', async () => {
  const { vault } = await openVault();
  try {
    const ids = Array.from({ length: 12 }, (_, i) => `p${i + 1}`);
    await stagePages(vault, 'd1', ids);
    let heat: Resources['heat'] = 'normal';
    let optionalPaused = 0;
    const calls: string[] = [];
    const progress: [number, number][] = [];
    const tools: ReadingTools = {
      recognise: async (_fileId, _page, token, transform) => {
        calls.push(token.pageId);
        if (token.pageId === 'p6') heat = 'severe';
        return makeRaw(token.pageId, token.reading, transform);
      },
      resources: () => okResources({ heat }),
      optional: { pause: () => { optionalPaused++; } },
    };
    const job = new ReadingJob(tools, vault, makeJob(), 'd1');
    assert.equal(await job.run((d, o) => progress.push([d, o])), 'paused');
    assert.equal(job.pausedFor, 'heat');
    assert.equal(job.state.at, 'deferred');
    assert.ok(optionalPaused >= 1);
    assert.deepEqual(calls, ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
    assert.deepEqual(progress, [[1, 12], [2, 12], [3, 12], [4, 12], [5, 12], [6, 12]]);

    heat = 'normal';
    const secondCalls: string[] = [];
    tools.recognise = async (_fileId, _page, token, transform) => {
      secondCalls.push(token.pageId);
      return makeRaw(token.pageId, token.reading, transform);
    };
    assert.equal(await job.run((d, o) => progress.push([d, o])), 'read');
    assert.equal(job.pausedFor, null, 'going on clears the reason');
    assert.equal(job.state.at, 'verify');
    assert.deepEqual(secondCalls, ['p7', 'p8', 'p9', 'p10', 'p11', 'p12']);
    assert.deepEqual(progress.slice(6), [[7, 12], [8, 12], [9, 12], [10, 12], [11, 12], [12, 12]]);
    const pages = (await vault.stagedPages('d1')).pages;
    assert.ok(pages.every((p) => p.state === 'read'));
  } finally {
    await vault.close();
  }
});

test('reads waiting pages in position order and passes the file and the page of it that each page names', async () => {
  const { vault } = await openVault();
  try {
    await stagePages(vault, 'd1', ['a', 'b', 'c'], 'pdf-1');
    await vault.changePages('d1', { order: ['c', 'a', 'b'] });
    const seen: [string, number, string][] = [];
    const tools: ReadingTools = {
      recognise: async (fileId, page, token, transform) => {
        seen.push([fileId, page, token.pageId]);
        return makeRaw(token.pageId, token.reading, transform);
      },
      resources: () => okResources(),
    };
    const job = new ReadingJob(tools, vault, makeJob(), 'd1');
    assert.equal(await job.run(() => undefined), 'read');
    assert.deepEqual(seen, [['pdf-1', 3, 'c'], ['pdf-1', 1, 'a'], ['pdf-1', 2, 'b']]);
    assert.equal(job.pausedFor, null);
  } finally {
    await vault.close();
  }
});

test('a lock during page 7 writes nothing from the old session, even with a very fast unlock', async () => {
  const world = makeSessionWorld(['locked', 'recovery']);
  try {
    await world.session.start();
    await world.session.unlock();
    const oldVault = world.session.phase.at === 'open' ? world.session.phase.vault : (() => { throw new Error('not open'); })();
    const ids = Array.from({ length: 12 }, (_, i) => `p${i + 1}`);
    await stagePages(oldVault, 'd1', ids);

    const p7Started = deferred<void>();
    const p7Release = deferred<RawPage>();
    const tools: ReadingTools = {
      recognise: async (_fileId, _page, token, transform) => {
        if (token.pageId === 'p7') {
          p7Started.resolve();
          return p7Release.promise;
        }
        return makeRaw(token.pageId, token.reading, transform);
      },
      resources: () => okResources(),
    };
    const job = new ReadingJob(tools, oldVault, makeJob(), 'd1');
    const runPromise = job.run(() => undefined);
    await p7Started.promise;

    const oldGen = world.session.generation;
    world.session.lock();
    const unlocking = world.session.unlock();
    p7Release.resolve(makeRaw('p7', 1));

    assert.equal(await runPromise, 'cancelled');
    assert.equal(job.state.at, 'cancelled');
    await unlocking;
    assert.notEqual(world.session.generation, oldGen);

    const after = await world.session.run((v) => v.stagedPages('d1'));
    assert.deepEqual(
      after.pages.map((p) => p.state),
      [...Array.from({ length: 6 }, () => 'read'), ...Array.from({ length: 6 }, () => 'waiting')],
    );
  } finally {
    await world.cleanup();
  }
});

test('closed vault ends the job as cancelled and writes nothing later', async () => {
  const { vault } = await openVault();
  await stagePages(vault, 'd1', ['p1', 'p2']);
  const p1Started = deferred<void>();
  const p1Release = deferred<RawPage>();
  const job = new ReadingJob(
    {
      recognise: async () => {
        p1Started.resolve();
        return p1Release.promise;
      },
      resources: () => okResources(),
    },
    vault,
    makeJob(),
    'd1',
  );
  const runPromise = job.run(() => undefined);
  await p1Started.promise;
  await vault.close();
  p1Release.resolve(makeRaw('p1', 1));
  assert.equal(await runPromise, 'cancelled');
  assert.equal(job.state.at, 'cancelled');
  await assert.rejects(vault.stagedPages('d1'), (e) => e instanceof StoreError && e.reason === 'closed');
});

test('page-7 result after a new crop, retake, or removal is stale (with lock off and with 60s grace)', async () => {
  for (const mode of ['lock-off', 'grace-60'] as const) {
    const slots: Slot[] = mode === 'lock-off' ? ['device'] : ['locked', 'recovery'];
    const world = makeSessionWorld(slots);
    try {
      await world.session.start();
      if (mode === 'grace-60') {
        await world.session.unlock();
        await world.session.setGrace(60);
      }
      const vault = world.session.phase.at === 'open' ? world.session.phase.vault : (() => { throw new Error('not open'); })();
      await stagePages(vault, 'd1', ['p6', 'p7', 'p8']);

      // Crop while p7 is running
      const cropStarted = deferred<void>();
      const cropRelease = deferred<RawPage>();
      const turns: number[] = [];
      let firstP7 = true;
      const cropJob = new ReadingJob(
        {
          recognise: async (_fileId, _page, token, transform) => {
            if (token.pageId === 'p7' && firstP7) {
              firstP7 = false;
              cropStarted.resolve();
              return cropRelease.promise;
            }
            if (token.pageId === 'p7') turns.push(transform.turn);
            return makeRaw(token.pageId, token.reading, transform);
          },
          resources: () => okResources(),
        },
        vault,
        makeJob(),
        'd1',
      );
      const cropRun = cropJob.run(() => undefined);
      await cropStarted.promise;
      if (mode === 'grace-60') {
        world.w.now = 1000;
        world.session.leave();
        world.w.now = 30_000;
        world.session.comeBack();
        assert.equal(world.session.phase.at, 'open');
      }
      await vault.changePages('d1', { pageId: 'p7', transform: { turn: 90, corners: null } });
      cropRelease.resolve(makeRaw('p7', 1, { turn: 0, corners: null }));
      assert.equal(await cropRun, 'read');
      assert.deepEqual(turns, [90]);

      // Retake while p7 is running (new reading & fileId)
      await vault.changePages('d1', { pageId: 'p7', transform: { turn: 0, corners: null } });
      await vault.beginFile({ stagingId: 'd1' }, { id: 'p7-new', kind: 'page', mime: 'image/webp', pageId: null });
      await vault.fileReady({ id: 'p7-new', kind: 'page', mime: 'image/webp', bytes: 120, sha256: 'new', pageId: null });
      const retakeStarted = deferred<void>();
      const retakeRelease = deferred<RawPage>();
      const fileIdsSeen: string[] = [];
      firstP7 = true;
      const retakeJob = new ReadingJob(
        {
          recognise: async (fileId, _page, token, transform) => {
            if (token.pageId === 'p7' && firstP7) {
              firstP7 = false;
              retakeStarted.resolve();
              return retakeRelease.promise;
            }
            fileIdsSeen.push(fileId);
            return makeRaw(token.pageId, token.reading, transform);
          },
          resources: () => okResources(),
        },
        vault,
        makeJob(),
        'd1',
      );
      const retakeRun = retakeJob.run(() => undefined);
      await retakeStarted.promise;
      await vault.changePages('d1', { retake: 'p7', fileId: 'p7-new' });
      retakeRelease.resolve(makeRaw('p7', 3));
      assert.equal(await retakeRun, 'read');
      assert.deepEqual(fileIdsSeen, ['p7-new']);

      // Removal while p8 is running
      await addPage(vault, 'd1', 'p9');
      await vault.changePages('d1', { pageId: 'p8', transform: { turn: 0, corners: null } });
      const removeStarted = deferred<void>();
      const removeRelease = deferred<RawPage>();
      const readAfterRemove: string[] = [];
      let firstP8 = true;
      const removeJob = new ReadingJob(
        {
          recognise: async (_fileId, _page, token, transform) => {
            if (token.pageId === 'p8' && firstP8) {
              firstP8 = false;
              removeStarted.resolve();
              return removeRelease.promise;
            }
            readAfterRemove.push(token.pageId);
            return makeRaw(token.pageId, token.reading, transform);
          },
          resources: () => okResources(),
        },
        vault,
        makeJob(),
        'd1',
      );
      const removeRun = removeJob.run(() => undefined);
      await removeStarted.promise;
      await vault.changePages('d1', { remove: 'p8' });
      removeRelease.resolve(makeRaw('p8', 2));
      assert.equal(await removeRun, 'read');
      assert.deepEqual(readAfterRemove, ['p9']);
      assert.deepEqual((await vault.stagedPages('d1')).pages.map((p) => p.pageId), ['p6', 'p7', 'p9']);
    } finally {
      await world.cleanup();
    }
  }
});

test('generation bump from another page does not lose or repeat finished pages and bounded stale retries stop looping', async () => {
  const { vault } = await openVault();
  try {
    await stagePages(vault, 'd1', ['p1', 'p2', 'p3']);
    const calls: string[] = [];
    let bumped = false;
    const job = new ReadingJob(
      {
        recognise: async (_fileId, _page, token, transform) => {
          calls.push(`${token.pageId}@g${token.generation}`);
          if (token.pageId === 'p2' && !bumped) {
            bumped = true;
            await vault.changePages('d1', { pageId: 'p3', transform: { turn: 180, corners: null } });
          }
          return makeRaw(token.pageId, token.reading, transform);
        },
        resources: () => okResources(),
      },
      vault,
      makeJob(),
      'd1',
    );
    assert.equal(await job.run(() => undefined), 'read');
    assert.deepEqual(calls, ['p1@g1', 'p2@g1', 'p2@g2', 'p3@g2']);
    assert.ok((await vault.stagedPages('d1')).pages.every((p) => p.state === 'read'));

    // Now test endless stale bumping does not loop forever
    await stagePages(vault, 'd2', ['a', 'b']);
    let attempts = 0;
    const loopJob = new ReadingJob(
      {
        recognise: async (_fileId, _page, token, transform) => {
          attempts++;
          await vault.changePages('d2', { pageId: 'b', transform: { turn: (attempts % 2 === 0 ? 0 : 90), corners: null } });
          return makeRaw(token.pageId, token.reading, transform);
        },
        resources: () => okResources(),
      },
      vault,
      makeJob(),
      'd2',
    );
    assert.equal(await loopJob.run(() => undefined), 'paused');
    assert.equal(loopJob.pausedFor, 'busy', 'results that keep going stale are the phone being busy, not out of memory');
    assert.equal(attempts, LIMITS.maxStaleRetries + 1);
    assert.deepEqual((await vault.stagedPages('d2')).pages.map((p) => p.state), ['waiting', 'waiting']);
  } finally {
    await vault.close();
  }
});

test('cancel during a page drops the late result (both resolve and reject) and leaves no row after cancelStaged', async () => {
  const { vault } = await openVault();
  try {
    await stagePages(vault, 'd1', ['p1', 'p2', 'p3']);
    const p2Started = deferred<void>();
    const p2Release = deferred<RawPage>();
    const job = new ReadingJob(
      {
        recognise: async (_fileId, _page, token, transform) => {
          if (token.pageId === 'p2') {
            p2Started.resolve();
            return p2Release.promise;
          }
          return makeRaw(token.pageId, token.reading, transform);
        },
        resources: () => okResources(),
      },
      vault,
      makeJob(),
      'd1',
    );
    const runPromise = job.run(() => undefined);
    await p2Started.promise;
    job.cancel();
    p2Release.resolve(makeRaw('p2', 1));
    assert.equal(await runPromise, 'cancelled');
    assert.equal(job.state.at, 'cancelled');
    assert.deepEqual((await vault.stagedPages('d1')).pages.map((p) => p.state), ['read', 'waiting', 'waiting']);

    // Cancel followed by late rejection must not mark problem
    const p2RejectStarted = deferred<void>();
    const p2Reject = deferred<RawPage>();
    const job2 = new ReadingJob(
      {
        recognise: async () => {
          p2RejectStarted.resolve();
          return p2Reject.promise;
        },
        resources: () => okResources(),
      },
      vault,
      makeJob(),
      'd1',
    );
    const run2 = job2.run(() => undefined);
    await p2RejectStarted.promise;
    job2.cancel();
    await vault.cancelStaged('d1');
    p2Reject.reject(new Error('ocr crash'));
    assert.equal(await run2, 'cancelled');
    assert.deepEqual(await vault.stagedPages('d1'), { generation: 0, pages: [] });
  } finally {
    await vault.close();
  }
});

test('failing page and bad native output are each tried once more, marked problem/invalid-proposal, and next page is still read', async () => {
  const { vault } = await openVault();
  try {
    await stagePages(vault, 'd1', ['fail2', 'bad2', 'retry-ok', 'good']);
    const counts = new Map<string, number>();
    const bump = (id: string) => {
      const n = (counts.get(id) ?? 0) + 1;
      counts.set(id, n);
      return n;
    };
    const job = new ReadingJob(
      {
        recognise: async (_fileId, _page, token, transform) => {
          const n = bump(token.pageId);
          if (token.pageId === 'fail2') throw new Error('native error');
          if (token.pageId === 'bad2') {
            return n === 1
              ? makeRaw('wrong-id', token.reading, transform)
              : ({ ...makeRaw(token.pageId, token.reading, transform), latin: { state: 'done' } } as unknown as RawPage);
          }
          if (token.pageId === 'retry-ok' && n === 1) {
            return makeRaw(token.pageId, token.reading + 5, transform);
          }
          return makeRaw(token.pageId, token.reading, transform);
        },
        resources: () => okResources(),
      },
      vault,
      makeJob(),
      'd1',
    );
    const progress: [number, number][] = [];
    assert.equal(await job.run((d, o) => progress.push([d, o])), 'read');
    assert.equal(counts.get('fail2'), 2);
    assert.equal(counts.get('bad2'), 2);
    assert.equal(counts.get('retry-ok'), 2);
    assert.equal(counts.get('good'), 1);
    assert.equal(job.pageStates.get('fail2'), 'invalid-proposal');
    assert.equal(job.pageStates.get('bad2'), 'invalid-proposal');
    assert.equal(job.pageStates.get('retry-ok'), 'read');
    assert.equal(job.pageStates.get('good'), 'read');
    assert.deepEqual(
      (await vault.stagedPages('d1')).pages.map((p) => p.state),
      ['problem', 'problem', 'read', 'read'],
    );
    assert.deepEqual(progress, [[1, 4], [2, 4], [3, 4], [4, 4]]);
  } finally {
    await vault.close();
  }
});

test('severe heat between first bad output and retry pauses without marking page as problem', async () => {
  const { vault } = await openVault();
  try {
    await stagePages(vault, 'd1', ['p1']);
    let heat: Resources['heat'] = 'normal';
    let calls = 0;
    const tools: ReadingTools = {
      recognise: async (_fileId, _page, token, transform) => {
        calls++;
        if (calls === 1) {
          heat = 'severe';
          throw new Error('transient');
        }
        return makeRaw(token.pageId, token.reading, transform);
      },
      resources: () => okResources({ heat }),
    };
    const job = new ReadingJob(tools, vault, makeJob(), 'd1');
    assert.equal(await job.run(() => undefined), 'paused');
    assert.equal(calls, 1);
    assert.equal((await vault.stagedPages('d1')).pages[0]!.state, 'waiting');
    heat = 'normal';
    assert.equal(await job.run(() => undefined), 'read');
    assert.equal(calls, 2);
    assert.equal((await vault.stagedPages('d1')).pages[0]!.state, 'read');
  } finally {
    await vault.close();
  }
});

test('never more than one recognise call open when run() is called twice or two jobs exist for one draft', async () => {
  const { vault } = await openVault();
  try {
    await stagePages(vault, 'd1', ['p1', 'p2', 'p3']);
    let inFlight = 0;
    let maxInFlight = 0;
    const called: string[] = [];
    const gates = new Map<string, ReturnType<typeof deferred<RawPage>>>();

    const tools: ReadingTools = {
      recognise: async (_fileId, _page, token, transform) => {
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        called.push(token.pageId);
        const gate = deferred<RawPage>();
        gates.set(token.pageId, gate);
        try {
          return await gate.promise;
        } finally {
          inFlight--;
          void transform;
        }
      },
      resources: () => okResources(),
    };

    const j1 = new ReadingJob(tools, vault, makeJob({ id: 'j1' }), 'd1');
    const j2 = new ReadingJob(tools, vault, makeJob({ id: 'j2' }), 'd1');
    const r1a = j1.run(() => undefined);
    const r1b = j1.run(() => undefined);
    const r2 = j2.run(() => undefined);

    assert.equal(r1a, r1b);
    for (const id of ['p1', 'p2', 'p3']) {
      while (!gates.has(id)) await null;
      assert.equal(inFlight, 1);
      gates.get(id)!.resolve(makeRaw(id, 1));
    }

    assert.deepEqual(await Promise.all([r1a, r1b, r2]), ['read', 'read', 'read']);
    assert.equal(maxInFlight, 1);
    assert.deepEqual(called, ['p1', 'p2', 'p3']);
  } finally {
    await vault.close();
  }
});

test('controller acceptResult refuses job without permission or without read operation', async () => {
  const { vault } = await openVault();
  try {
    await stagePages(vault, 'd1', ['p1']);
    let calls = 0;
    const tools: ReadingTools = {
      recognise: async (_fileId, _page, token) => {
        calls++;
        return makeRaw(token.pageId, token.reading);
      },
      resources: () => okResources(),
    };
    const noPerm = new ReadingJob(tools, vault, makeJob({ permission: false }), 'd1');
    assert.equal(await noPerm.run(() => undefined), 'cancelled');
    const noRead = new ReadingJob(tools, vault, makeJob({ allowedOperations: ['evaluate'] }), 'd1');
    assert.equal(await noRead.run(() => undefined), 'cancelled');
    assert.equal(calls, 0);
    assert.equal((await vault.stagedPages('d1')).pages[0]!.state, 'waiting');
  } finally {
    await vault.close();
  }
});

// --- Part 3: ShareQueue ---

function fakeShareNative(options: {
  interrupted?: boolean;
  take?: (id: string) => Promise<TakeResult>;
} = {}) {
  const dropped: string[] = [];
  const taken: string[] = [];
  const native: ShareNative = {
    interrupted: () => options.interrupted ?? false,
    take: async (id) => {
      taken.push(id);
      if (options.take) return options.take(id);
      return { ok: true, text: `content:${id}` };
    },
    drop: async (id) => {
      dropped.push(id);
    },
  };
  return { native, dropped, taken };
}

test('ShareQueue enforces 5 items and 50 MB limits, preserves first five, and rejects invalid/duplicate items', () => {
  const { native } = fakeShareNative();
  const q = new ShareQueue(native, { locked: false, generation: 1 });
  for (let i = 1; i <= 5; i++) {
    assert.deepEqual(q.add({ id: `s${i}`, kind: 'pdf', bytes: 10 * MB }), { ok: true });
  }
  assert.deepEqual(q.add({ id: 's6', kind: 'pdf', bytes: 1 }), { ok: false, why: 'queue-full' });
  assert.equal(q.size, 5);
  assert.equal(q.totalBytes, 50 * MB);

  const qBytes = new ShareQueue(native, { locked: false, generation: 1 });
  assert.deepEqual(qBytes.add({ id: 'a', kind: 'pdf', bytes: 30 * MB }), { ok: true });
  assert.deepEqual(qBytes.add({ id: 'b', kind: 'image', bytes: 21 * MB }), { ok: false, why: 'queue-full' });
  assert.deepEqual(qBytes.add({ id: 'a', kind: 'text', bytes: 10 }), { ok: false, why: 'unreadable' });
  assert.deepEqual(qBytes.add({ id: 'c', kind: 'text', bytes: -1 }), { ok: false, why: 'unreadable' });
  assert.deepEqual(qBytes.add({ id: '', kind: 'text', bytes: 1 }), { ok: false, why: 'unreadable' });
  assert.equal(qBytes.size, 1);
});

test('ShareQueue hides kind and size while locked, offers FIFO once after unlock, and takes once per generation', async () => {
  const { native, dropped, taken } = fakeShareNative();
  const q = new ShareQueue(native, { locked: true, generation: 0 });
  assert.deepEqual(q.add({ id: 'first', kind: 'pdf', bytes: 1234 }), { ok: true });
  assert.deepEqual(q.add({ id: 'second', kind: 'text', bytes: 56 }), { ok: true });

  const lockedOffer = q.offer();
  assert.deepEqual(lockedOffer, { state: 'waiting' });
  assert.deepEqual(Object.keys(lockedOffer), ['state']);

  q.unlock(1);
  assert.deepEqual(q.offer(), { state: 'offered', id: 'first', kind: 'pdf', bytes: 1234, generation: 1 });
  assert.deepEqual(q.offer(), { state: 'empty' });

  assert.deepEqual(await q.take('first', 1), { ok: true, text: 'content:first' });
  assert.deepEqual(await q.take('first', 1), { ok: false, why: 'stale' });
  assert.deepEqual(taken, ['first']);
  assert.deepEqual(dropped, ['first']);

  assert.deepEqual(q.offer(), { state: 'offered', id: 'second', kind: 'text', bytes: 56, generation: 1 });
  assert.deepEqual(await q.drop('second', 1), { ok: true });
  assert.deepEqual(await q.take('second', 1), { ok: false, why: 'stale' });
  assert.deepEqual(dropped, ['first', 'second', 'second']);
  assert.deepEqual(q.offer(), { state: 'empty' });
});

test('ShareQueue refuses late take/drop after lock or generation change and drops the copy', async () => {
  const { native, dropped } = fakeShareNative();
  const q = new ShareQueue(native, { locked: false, generation: 1 });
  q.add({ id: 'a', kind: 'pdf', bytes: 100 });
  q.add({ id: 'b', kind: 'image', bytes: 200 });

  assert.deepEqual(q.offer(), { state: 'offered', id: 'a', kind: 'pdf', bytes: 100, generation: 1 });
  q.lock(2);
  assert.deepEqual(await q.take('a', 1), { ok: false, why: 'locked' });
  assert.deepEqual(await q.drop('a', 1), { ok: false, why: 'locked' });
  assert.deepEqual(dropped, ['a', 'a']);

  q.unlock(3);
  assert.deepEqual(q.offer(), { state: 'offered', id: 'b', kind: 'image', bytes: 200, generation: 3 });
  q.unlock(4);
  assert.deepEqual(await q.take('b', 3), { ok: false, why: 'stale' });
  assert.deepEqual(dropped, ['a', 'a', 'b']);
});

test('ShareQueue drops in-flight take if locked, dropped, or superseded while awaiting', async () => {
  const gate = deferred<TakeResult>();
  const { native, dropped } = fakeShareNative({ take: () => gate.promise });
  const q = new ShareQueue(native, { locked: false, generation: 1 });
  q.add({ id: 'x', kind: 'text', bytes: 10 });
  assert.equal(q.offer().state, 'offered');

  const first = q.take('x', 1);
  const second = q.take('x', 1);
  assert.deepEqual(await second, { ok: false, why: 'stale' });
  assert.deepEqual(dropped, []);

  q.lock(2);
  gate.resolve({ ok: true, text: 'secret' });
  assert.deepEqual(await first, { ok: false, why: 'locked' });
  assert.deepEqual(dropped, ['x']);
});

test('ShareQueue passes through drop during in-flight take as stale and drops copy', async () => {
  const gate = deferred<TakeResult>();
  const { native, dropped } = fakeShareNative({ take: () => gate.promise });
  const q = new ShareQueue(native, { locked: false, generation: 1 });
  q.add({ id: 'y', kind: 'text', bytes: 10 });
  assert.equal(q.offer().state, 'offered');

  const taking = q.take('y', 1);
  assert.deepEqual(await q.drop('y', 1), { ok: false, why: 'stale' });
  gate.resolve({ ok: true, text: 'late' });
  assert.deepEqual(await taking, { ok: false, why: 'stale' });
  assert.deepEqual(dropped, ['y']);
});

test('ShareQueue after restart leaves nothing and reports lost once when native says interrupted', () => {
  const interrupted = fakeShareNative({ interrupted: true });
  const q1 = new ShareQueue(interrupted.native, { locked: false, generation: 1 });
  assert.deepEqual(q1.offer(), { state: 'lost' });
  assert.deepEqual(q1.offer(), { state: 'empty' });

  q1.add({ id: 'before-restart', kind: 'pdf', bytes: 50 });
  assert.equal(q1.size, 1);
  q1.restart();
  assert.equal(q1.size, 0);
  assert.deepEqual(q1.offer(), { state: 'lost' });
  assert.deepEqual(q1.offer(), { state: 'empty' });

  const clean = fakeShareNative({ interrupted: false });
  const q2 = new ShareQueue(clean.native, { locked: false, generation: 1 });
  assert.deepEqual(q2.offer(), { state: 'empty' });
});

test('ShareQueue drops in-flight take if restarted while awaiting', async () => {
  const gate = deferred<TakeResult>();
  const { native, dropped } = fakeShareNative({ interrupted: true, take: () => gate.promise });
  const q = new ShareQueue(native, { locked: false, generation: 1 });
  assert.deepEqual(q.offer(), { state: 'lost' });
  q.add({ id: 'r1', kind: 'text', bytes: 10 });
  assert.equal(q.offer().state, 'offered');

  const taking = q.take('r1', 1);
  q.restart();
  gate.resolve({ ok: true, text: 'stale-after-restart' });
  assert.deepEqual(await taking, { ok: false, why: 'stale' });
  assert.deepEqual(dropped, ['r1']);
  assert.deepEqual(q.offer(), { state: 'lost' });
  assert.deepEqual(q.offer(), { state: 'empty' });
});

test('ShareQueue forwards every Refused reason and cancelled result from native take', async () => {
  const refusals: (Refused | 'cancelled')[] = [
    'too-large',
    'too-many-pages',
    'type',
    'damaged',
    'password',
    'needs-android-11',
    'low-space',
    'unreadable',
    'queue-full',
    'not-text',
    'cancelled',
  ];
  for (const why of refusals) {
    const { native } = fakeShareNative({ take: async () => ({ ok: false, why }) });
    const q = new ShareQueue(native, { locked: false, generation: 1 });
    q.add({ id: `item-${why}`, kind: 'pdf', bytes: 10 });
    assert.equal(q.offer().state, 'offered');
    assert.deepEqual(await q.take(`item-${why}`, 1), { ok: false, why });
  }
});

test('a page with no file is a problem and is never given to the reader', async () => {
  const { vault } = await openVault();
  try {
    await vault.stage('d1', {}); await vault.changePages('d1', { add: 'nofile' }); await addPage(vault, 'd1', 'ok');
    const seen: string[] = [];
    const job = new ReadingJob({ recognise: async (_f, _p, token, transform) => { seen.push(token.pageId); return makeRaw(token.pageId, token.reading, transform); }, resources: () => okResources() }, vault, makeJob(), 'd1');
    assert.equal(await job.run(() => undefined), 'read');
    assert.deepEqual(seen, ['ok']);
    assert.deepEqual((await vault.stagedPages('d1')).pages.map((p) => [p.pageId, p.state]), [['nofile', 'problem'], ['ok', 'read']]);
  } finally {
    await vault.close();
  }
});

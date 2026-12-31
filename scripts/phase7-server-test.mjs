// The whole chain on this PC, with a throwaway database, key and people: a file changes at the same address, people review it, and it goes out signed.
// node scripts/phase7-server-test.mjs      It uses its own ports only if 8765, 8766 and 8770 are free.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash, createPublicKey, verify as check } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chainOf, checkManifest, checkPage, readDirectory, readPage, watchState } from '../packages/core/src/index.ts';
// A Python step stops this program for seconds, and the server closes an idle connection after five. Without a moment to notice that, the next
// request goes into the closed connection and fails with "other side closed". This was the failure that came and went on a busy computer.
const fetch = async (...given) => { await new Promise((resolve) => { setTimeout(resolve, 20); }); return globalThis.fetch(...given); };

const root = join(import.meta.dirname, '..'), api = join(root, 'services/api'), folder = mkdtempSync(join(tmpdir(), 'unfoldit-phase7-'));
const env = { ...process.env, UNFOLDIT_API_DATA: folder, UNFOLDIT_TEST_SOURCE: '1', UNFOLDIT_FEED_KEY: join(folder, 'feed-k1.pem'), UNFOLDIT_PUBLISHER_CLOCK: '', UNFOLDIT_PUSH_KEY: join(folder, 'none.json') };
delete env.UNFOLDIT_PUBLISHER_CLOCK;
const py = (...a) => execFileSync('uv', ['run', '--no-sync', 'python', ...a], { cwd: api, env, encoding: 'utf8' }).trim(), site = (c) => execFileSync(process.execPath, [join(root, 'scripts/test-source.mjs'), c], { env });
const wait = async (url) => { for (let n = 0; n < 100; n++) { try { await fetch(url); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } throw new Error(`no answer from ${url}`); };
for (const port of [8765, 8766, 8770]) await new Promise((ok, no) => { const s = createServer().once('error', () => no(new Error(`port ${port} is in use`))).listen(port, '127.0.0.1', () => s.close(ok)); });

const started = [], start = (cmd, args, cwd) => started.push(spawn(cmd, args, { cwd, env, stdio: ['ignore', 'ignore', 'inherit'] }));
const P = 'http://127.0.0.1:8765', S = 'http://127.0.0.1:8766', hash = async (t) => createHash('sha256').update(t).digest('hex');
const text = async (path) => { const r = await fetch(P + path); assert.equal(r.status, 200, path); return r.text(); };
let done = false;
try {
  const [name, publicKey] = py(join(root, 'scripts/new-feed-key.py'), 'k1', folder).split(' ');
  const verify = async (k, t, s) => k === name && check('sha256', Buffer.from(t), createPublicKey({ key: Buffer.from(publicKey, 'base64'), format: 'der', type: 'spki' }), Buffer.from(s, 'base64'));
  // Only the made-up site is asked here.
  const only = "from app.db import open_db; from app.worker import prepare; d=open_db(); prepare(d); d.execute(\"UPDATE source SET next_try='2099-01-01T00:00:00Z' WHERE id<>'demo-du'\")";
  py('-c', only); site('restore');
  start(process.execPath, [join(root, 'scripts/test-source.mjs'), 'serve'], root);
  start('uv', ['run', '--no-sync', 'python', 'serve.py', '--quiet'], api);
  await Promise.all([wait(P), wait(S), wait('http://127.0.0.1:8770')]);
  const look = () => py('-c', `${only}; import sys; from app.worker import once; from app.staff_main import revoked; from app.signing import load_key; d.execute("UPDATE source SET next_try=NULL WHERE id='demo-du'"); print(once(d, load_key(), revoked()))`);

  /** What a phone does. */
  const phone = async (at) => {
    const m = await checkManifest({ body: await text('/v1/bundles/demo-1/manifest'), bundle: 'demo-1', at, now: new Date().toISOString(), revoked: [], verify });
    assert.ok(m.ok, JSON.stringify(m));
    const page = await text('/v1/bundles/demo-1/events?after=0&limit=20'), events = readPage(page).events;
    assert.equal(await chainOf(events, hash), m.manifest.chain); assert.equal(events.length, m.manifest.seq);
    const releases = new Map(await Promise.all(events.map(async (e) => [e.release, await text(`/v1/releases/${e.release}`)])));
    const all = await checkPage({ bundle: 'demo-1', after: 0, page, releases, digest: async (t) => ({ sha256: await hash(t), bytes: Buffer.byteLength(t) }) });
    assert.ok(all.ok);
    const d = await text(`/v1/directories/${m.manifest.directory}`); assert.equal(await hash(d), m.manifest.directory);
    return { events: all.events, state: watchState(readDirectory(d).sources[0], m.manifest.expires, new Date().toISOString()) };
  };
  assert.match(look(), /ok, 0 to review/);
  assert.deepEqual(await phone(0).then((x) => [x.events.length, x.state]), [3, 'checked']);

  site('replace'); assert.match(look(), /ok, 1 to review/);
  assert.equal((await phone(3)).events.length, 3, 'nothing goes out without a person');
  const cookie = {}, H = { Origin: S, 'Content-Type': 'application/json' };
  for (const [who, roles] of [['Writer', 'author,publisher'], ['Checker', 'reviewer']]) {
    const token = py('-m', 'app.staff', 'add', who, roles).split('\n').at(-1), r = await fetch(`${S}/staff/session`, { method: 'POST', headers: H, body: JSON.stringify({ token }) });
    cookie[who] = r.headers.get('set-cookie').split(';')[0];
  }
  const id = (await (await fetch(`${S}/staff/proposals`, { headers: { Cookie: cookie.Writer } })).json()).proposals[0].id;
  const act = async (who, action, expected, form) => (await fetch(`${S}/v1/reviews`, { method: 'POST', headers: { ...H, Cookie: cookie[who] }, body: JSON.stringify({ proposal: id, expected, action, reason: 'server test', ...(form ? { form } : {}) }) })).status;
  assert.equal(await act('Writer', 'write', 1, { type: 'date-change', title: 'Made-up notice: date moved again', published: '2026-12-30', until: '2026-12-23', quote: 'moved to Wednesday, December 23, 2026.', note: { en: 'Made up: the date moves to 23 December 2026.', hi: 'बनाया गया: तारीख 23 दिसंबर 2026 हो जाती है।' } }), 200);
  assert.equal(await act('Writer', 'approve', 2), 403); assert.equal(await act('Checker', 'approve', 2), 200); assert.equal(await act('Writer', 'publish', 3), 200);
  const after = await phone(3), last = after.events.at(-1).release;
  assert.deepEqual([after.events.length, last.simulated, last.change.notice.extends, last.change.notice.fields.lastAdmissionDate.value.value], [4, true, 'demo-du-2026-12-16', '2026-12-23']);
  assert.equal(JSON.parse(await text('/v1/bundles/public-1/events')).events.length, 1, 'the made-up one stays out of the public list');

  for (const [c, code] of [['break', 'no-list'], ['down', 'http-503']]) { site(c); assert.match(look(), new RegExp(code)); const x = await phone(4); assert.deepEqual([x.state, x.events.length], ['unable', 4]); }
  site('restore'); assert.match(look(), /ok/); assert.equal((await phone(4)).state, 'checked');
  for (const path of ['/staff/proposals', '/v1/reviews', '/review.js']) assert.equal((await fetch(P + path)).status, 404);
  done = true;
} finally { for (const s of started) s.kill('SIGINT'); await new Promise((r) => setTimeout(r, 500)); rmSync(folder, { recursive: true, force: true }); }
if (done) console.log('Phase 7 server test passed: change, review by two, signed release, broken source, recovery.');

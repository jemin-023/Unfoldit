import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DRIVE_SCOPE, Drive, MAX_DRIVE_FILE } from '../src/drive-core.ts';
import { fakeDrive } from './fake-drive.ts';

const md5 = async (b: Uint8Array) => createHash('md5').update(b).digest('hex');
async function connected(...ids: string[]) {
  const g = fakeDrive(); g.add('f1', 'Notice.pdf', 'first notice'); g.add('f2', 'Fees.pdf', 'fees'); g.add('f3', 'Diary.pdf', 'private diary'); g.s.choose = ids.length ? ids : ['f1', 'f2'];
  const drive = new Drive(g.door, g.http, g.keep, md5);
  assert.equal(await drive.connect(), 'connected');
  return { g, drive, states: async () => Object.fromEntries((await drive.state()).files.map((f) => [f.id, f.state])) };
}
const text = (r: Awaited<ReturnType<Drive['fetch']>>) => (r.ok ? Buffer.from(r.bytes).toString() : r.problem);

test('without a sign-in window nothing is asked and nothing is kept', async () => {
  const g = fakeDrive(), d = new Drive(null, g.http, g.keep, md5);
  assert.deepEqual([await d.connect(), await d.look(), await d.fetch('f1'), await d.state()], ['off', 'off', { ok: false, problem: 'off' }, { connected: false, files: [] }]);
  assert.deepEqual([g.asked, g.box.written], [[], []]);
});
test('only the files that were picked are known, and the rest of the Drive is never listed', async () => {
  const { g, drive } = await connected();
  assert.deepEqual((await drive.state()).files.map((f) => f.name), ['Notice.pdf', 'Fees.pdf']);
  assert.equal(text(await drive.fetch('f1')), 'first notice'); assert.equal(text(await drive.fetch('f3')), 'not-picked'); assert.equal(text(await drive.fetch('../changes')), 'not-picked');
  assert.ok(!g.asked.some((a) => /\/files(?:\?|$)|f3|drive\/v3\/drives/.test(a)));
  for (const a of g.asked) assert.match(a, /^GET https:\/\/www\.googleapis\.com\/drive\/v3\//);
});
test('a wider permission than picked files is given back at once', async () => {
  for (const scopes of [[DRIVE_SCOPE, 'https://www.googleapis.com/auth/drive'], ['https://www.googleapis.com/auth/drive.readonly'], [DRIVE_SCOPE, 'openid'], []]) {
    const g = fakeDrive(); g.add('f1', 'a', 'a'); g.s.choose = ['f1']; g.s.scopes = scopes;
    const d = new Drive(g.door, g.http, g.keep, md5);
    assert.equal(await d.connect(), 'too-wide'); assert.equal(g.revoked.length, 1); assert.equal(g.box.text, null); assert.ok(!g.asked.some((a) => a.includes('/drive/v3/')));
  }
});
test('closing the window changes nothing', async () => {
  const { g, drive } = await connected(); const before = g.box.text;
  g.s.cancel = true; assert.equal(await drive.connect(), 'cancelled'); assert.equal(g.box.text, before);
});
test('the token is never kept, and nothing but the token of the moment is sent', async () => {
  const { g, drive } = await connected(); await drive.look(); await drive.fetch('f1');
  for (const w of g.box.written) assert.doesNotMatch(w, /secret-token|Bearer|first notice/);
  assert.ok(!g.asked.some((a) => a.includes('secret-token')));
});
test('changed, moved, renamed, binned, deleted and closed files are told apart', async () => {
  const { g, drive, states } = await connected('f1', 'f2');
  assert.equal(await drive.look(), 'looked'); assert.deepEqual(await states(), { f1: 'same', f2: 'same' });
  g.change('f1', { parents: ['b'] }); await drive.look(); assert.deepEqual(await states(), { f1: 'same', f2: 'same' }, 'a moved file is the same file');
  g.change('f1', { bytes: Buffer.from('second notice'), modifiedTime: '2026-12-30T00:00:00Z' }); await drive.look(); assert.equal((await states()).f1, 'changed');
  assert.equal(text(await drive.fetch('f1')), 'second notice'); assert.equal((await states()).f1, 'same');
  g.change('f1', { name: 'Other.pdf', bytes: Buffer.from('third') }); await drive.look(); assert.equal((await states()).f1, 'renamed');
  assert.equal(text(await drive.fetch('f1')), 'ask-name', 'another name may be another paper, so a person decides'); await drive.acceptName('f1'); assert.equal((await states()).f1, 'changed'); assert.equal((await drive.state()).files[0]!.name, 'Other.pdf');
  assert.equal(text(await drive.fetch('f1')), 'third');
  g.change('f1', { trashed: true }); g.change('f2', { canDownload: false }); await drive.look(); assert.deepEqual(await states(), { f1: 'trashed', f2: 'no-access' });
  assert.equal(text(await drive.fetch('f2')), 'no-access');
  g.change('f1', { trashed: false }); g.change('f2', null); await drive.look(); assert.deepEqual(await states(), { f1: 'same', f2: 'gone' }); assert.equal(text(await drive.fetch('f2')), 'gone');
});
test('many changes over several pages, and strangers in the list are ignored', async () => {
  const { g, drive, states } = await connected();
  for (let n = 0; n < 7; n++) g.change('f3', { modifiedTime: `2026-12-0${n + 1}T00:00:00Z` });
  g.change('f2', { bytes: Buffer.from('new fees') }); await drive.look();
  assert.deepEqual(await states(), { f1: 'same', f2: 'changed' }); assert.doesNotMatch(g.box.text!, /f3|Diary/);
});
test('a lost place in the list of changes means that each file is looked at', async () => {
  const { g, drive, states } = await connected();
  g.change('f1', { bytes: Buffer.from('x') }); g.change('f2', null); g.s.forgetPlace = true;
  assert.equal(await drive.look(), 'looked'); assert.deepEqual(await states(), { f1: 'changed', f2: 'gone' });
  assert.equal(await drive.look(), 'looked');
});
test('ended access is renewed quietly once, and otherwise asks for a sign-in and keeps the list', async () => {
  const { g, drive, states } = await connected();
  g.endTokens(); assert.equal(await drive.look(), 'looked');
  g.endTokens(); g.s.quiet = false; assert.equal(await drive.look(), 'sign-in'); assert.deepEqual(await states(), { f1: 'same', f2: 'same' }); assert.equal((await drive.state()).connected, true);
  g.s.quiet = true; g.s.break = () => ({ status: 401 }); const n = g.asked.length; assert.equal(await drive.look(), 'sign-in'); assert.ok(g.asked.length - n <= 2, 'it does not go round in circles');
  // After a restart there is no token, and one is asked for quietly.
  g.s.break = null; const later = new Drive(g.door, g.http, g.keep, md5); assert.equal(await later.look(), 'looked');
  // A renewal that comes with more than was agreed is refused too.
  g.endTokens(); g.s.scopes = [DRIVE_SCOPE, 'https://www.googleapis.com/auth/drive']; assert.equal(await later.look(), 'sign-in'); assert.equal(g.revoked.length, 1);
});
test('busy or offline means later, and a wrong state is never made up', async () => {
  const { g, drive, states } = await connected();
  g.change('f1', null);
  for (const b of [() => 'offline' as const, () => ({ status: 503 }), () => ({ status: 429 }), () => ({ status: 403, body: { error: { errors: [{ reason: 'userRateLimitExceeded' }] } } }), () => ({ status: 200, body: { nonsense: true } })]) {
    g.s.break = b; const before = g.box.text; assert.equal(await drive.look(), 'later'); assert.equal(g.box.text, before); assert.equal(text(await drive.fetch('f2')), 'later');
  }
  g.s.break = null; await drive.look(); assert.deepEqual(await states(), { f1: 'gone', f2: 'same' });
});
test('content that is not what Drive announced is refused', async () => {
  const { g, drive } = await connected();
  g.s.wrongBytes = true; assert.equal(text(await drive.fetch('f1')), 'damaged');
  g.s.wrongBytes = false; g.change('f1', { bytes: Buffer.alloc(MAX_DRIVE_FILE + 1) }); const n = g.asked.length; assert.equal(text(await drive.fetch('f1')), 'too-large'); assert.ok(!g.asked.slice(n).some((a) => a.includes('alt=media')));
  g.change('f2', { mimeType: 'application/vnd.google-apps.document' }); assert.equal(text(await drive.fetch('f2')), 'not-a-file');
});
test('after disconnecting, access is over: at Google, on the phone and for every later call', async () => {
  const { g, drive } = await connected();
  assert.equal(await drive.disconnect(), 'disconnected'); assert.equal(g.revoked.length, 1); assert.equal(g.box.text, null); assert.equal(g.tokens.size, 0);
  const n = g.asked.length; assert.deepEqual([await drive.look(), text(await drive.fetch('f1')), await drive.state()], ['not-connected', 'not-connected', { connected: false, files: [] }]); assert.equal(g.asked.length, n);
  assert.equal(await new Drive(g.door, g.http, g.keep, md5).look(), 'not-connected');
});
test('disconnecting works without a network, and says that Google was not told', async () => {
  const { g, drive } = await connected(); g.s.break = () => 'offline';
  assert.equal(await drive.disconnect(), 'only-here'); assert.equal(g.box.text, null); const n = g.asked.length; assert.equal(await drive.look(), 'not-connected'); assert.equal(g.asked.length, n);
  // No token after a restart: a new one is asked for quietly, only to give the access back.
  const b = await connected(), again = new Drive(b.g.door, b.g.http, b.g.keep, md5); assert.equal(await again.disconnect(), 'disconnected'); assert.equal(b.g.revoked.length, 1);
});
test('an answer that comes after disconnecting is dropped', async () => {
  for (const what of ['look', 'fetch', 'connect'] as const) {
    const { g, drive } = await connected(); let go = () => {}; g.s.wait = new Promise((r) => { go = r; });
    const late = what === 'look' ? drive.look() : what === 'fetch' ? drive.fetch('f1') : drive.connect(); await new Promise((r) => setTimeout(r, 5));
    const off = drive.disconnect(); go(); await off;
    const r = await late; assert.ok(r === 'not-connected' || (typeof r === 'object' && !r.ok && r.problem === 'not-connected'), what);
    assert.equal(g.box.text, null, what); assert.equal(g.tokens.size, 0, `${what}: a token that came late is given back too`);
  }
});
test('no screen and no build uses this yet', () => {
  for (const f of ['App.tsx', 'screens/settings.tsx', 'capture.ts', 'session.tsx']) assert.doesNotMatch(readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), /drive-core/);
});

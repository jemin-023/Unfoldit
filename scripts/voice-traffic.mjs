// Watches from this PC what the phone's speech app sends while it speaks made-up lines. Only the self-test app is used, and only totals are kept.
//   node scripts/voice-traffic.mjs facts | refuse | reconnect | control | test       (cable in, phone unlocked, leave it alone)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { APP, find, launch, nodes, sh, sleep, tap } from './phone.mjs';
import { added, readCount, verdict } from './voice-traffic-core.ts';

const ENGINE = 'com.google.android.tts', say = (...a) => console.log(new Date().toTimeString().slice(0, 8), ...a);
if (!APP.endsWith('.selftest')) throw new Error('self-test app only');
const users = sh('pm list users').match(/UserInfo\{\d+/g) ?? [];
if (users.length !== 1) throw new Error('more than one user on this phone: which one speaks is not certain');
const uid = Number(/uid:(\d+)\s*$/m.exec(sh(`pm list packages -U ${ENGINE}`))?.[1]);
const boot = () => sh('cat /proc/sys/kernel/random/boot_id'), version = () => sh(`dumpsys package ${ENGINE} | grep -m1 versionCode=`).match(/versionCode=(\d+)/)?.[1] ?? '';
const sharedUid = sh('pm list packages -U').split('\n').filter((l) => new RegExp(`uid:${uid}\\s*$`).test(l.trim()));
if (sharedUid.length !== 1) throw new Error(`UID ${uid} is shared by several apps`);
function read() { const c = readCount(sh('dumpsys netstats'), uid); if (!c) throw new Error('INCONCLUSIVE: the list of bytes per app cannot be read'); return { boot: boot(), uid, version: version(), count: c.count }; }
const same = (a, b) => JSON.stringify(a.count) === JSON.stringify(b.count);

const open = async () => { launch(); await sleep(1500); await tap('tab-settings', { scroll: false }); await find('voice-result'); };
/** Presses one button of the test screen and waits for its answer. */
async function ask(button, seconds = 150) {
  await tap(button); const end = Date.now() + seconds * 1000;
  while (Date.now() < end) { await sleep(1000); let n; try { n = nodes().find((x) => x.id === 'voice-result'); } catch { continue; } if (n && !/^(Running|Not run)$/.test(n.text)) return n.text; }
  return 'NO ANSWER';
}
const online = async () => { for (let i = 0; i < 60; i++) { if (/NetworkAgentInfo\{[^\n]*VALIDATED/.test(sh('dumpsys connectivity')) || /&VALIDATED/.test(sh('dumpsys connectivity | grep -m5 VALIDATED || true'))) return true; await sleep(1000); } return false; };
const flight = async (on) => { sh(`cmd connectivity airplane-mode ${on ? 'enable' : 'disable'}`); await sleep(3000); if (sh('settings get global airplane_mode_on') !== (on ? '1' : '0')) throw new Error('airplane mode did not change'); if (!on && !(await online())) throw new Error('INCONCLUSIVE: the phone is not online'); };
/** One request of the speech app itself, with a made-up line in a voice that needs the network. */
async function control(step) {
  const from = read(), at = Date.now(); let first = null, done = null;
  const speaking = ask('voice-online-en').then((r) => { done = r; });
  while (Date.now() - at < 100_000) { await sleep(300); if (first === null && !same(from, read())) first = Date.now() - at; if (done && first !== null) break; }
  await speaking; await sleep(5000);
  const to = read(); say(step, done, 'added', JSON.stringify(added({ from, to })), 'first seen after', first, 'ms');
  return { step, from, to, ok: /^DONE .* 3 of 3$/.test(done ?? ''), firstSeenMs: first, said: done };
}
/** Until nothing was added for two minutes. */
async function settle(minutes = 10) { let last = read(), since = Date.now(); const end = since + minutes * 60_000; while (Date.now() < end) { await sleep(5000); const now = read(); if (!same(last, now)) { last = now; since = Date.now(); } if (Date.now() - since > 120_000) return true; } return false; }

const steps = {
  async facts() { await open(); say(await ask('voice-facts', 40)); say('uid', uid, JSON.stringify(read())); },
  async refuse() { await open(); say(await ask('voice-refuse', 60)); },
  async reconnect() {
    await open(); say(await ask('voice-hold', 60)); sh(`am force-stop ${ENGINE}`); say('the speech app was stopped; Android may connect again by itself'); await sleep(8000); say(await ask('voice-held', 60)); say(await ask('voice-refuse', 60));
  },
  async control() { await open(); await control('control'); },
  async test() {
    const was = sh('settings get global airplane_mode_on'), all = [], facts = {};
    sh('svc power stayon usb');
    try {
      await flight(false); await open(); facts.app = JSON.parse((await ask('voice-facts', 40)).replace(/^FACTS /, ''));
      const step = async (name, work, wait) => { const from = read(), ok = await work(); await sleep(wait); const to = read(); all.push({ step: name, from, to, ok: ok !== false, ...(typeof ok === 'string' ? { said: ok } : {}) }); say(name, typeof ok === 'string' ? ok : '', JSON.stringify(added({ from, to }))); };
      const speak = (l) => async () => { const r = await ask(`voice-offline-${l}`, 240); if (!/^DONE .* 12 of 12$/.test(r)) { say(r); return false; } return r; };
      const one = await control('control-1'); all.push(one);
      if (!added(one) || !(added(one).rx > 0 && added(one).tx > 0)) { say('The control was not seen. The observer proves nothing here, so the test stops.'); return; }
      const wait = Math.max(30_000, (one.firstSeenMs ?? 0) * 3);
      if (!(await settle())) { say('INCONCLUSIVE: the speech app never became quiet'); }
      one.to = read(); // what trickled in after the control belongs to the control
      await step('quiet', async () => true, 120_000);
      await step('online-en', speak('en'), wait); await step('online-hi', speak('hi'), wait);
      const before = read(); await flight(true); await open();
      await step('offline-en', speak('en'), 5000); await step('offline-hi', speak('hi'), 5000);
      void before;
      await step('back-online', async () => { await flight(false); return true; }, 600_000);
      await open(); all.push(await control('control-2'));
    } finally {
      sh('svc power stayon false'); sh(`cmd connectivity airplane-mode ${was === '1' ? 'enable' : 'disable'}`);
      const result = { on: new Date().toISOString(), phone: sh('getprop ro.build.fingerprint'), engine: facts.app && { app: facts.app.app, versionCode: facts.app.versionCode, versionName: facts.app.versionName, signers: facts.app.signers }, uid, intervals: all.map((i) => ({ step: i.step, ok: i.ok, said: i.said ?? null, added: added(i), firstSeenMs: i.firstSeenMs })), en: verdict(all, 'en'), hi: verdict(all, 'hi') };
      const folder = join(import.meta.dirname, '../docs/signoff'); mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, 'phase-04-voice-traffic.json'), `${JSON.stringify(result, null, 1)}\n`); say('English:', JSON.stringify(result.en)); say('Hindi:', JSON.stringify(result.hi));
    }
  },
};
if (!steps[process.argv[2]]) throw new Error(`Steps: ${Object.keys(steps).join(', ')}`);
await steps[process.argv[2]]();

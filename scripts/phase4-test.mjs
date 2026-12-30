// Checks Phase 4 on the self-test app, through the screen like a user. It types no PIN and touches no other app.
//   node scripts/phase4-test.mjs page covered updates case     (cable in, phone unlocked, sound on)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readCount } from './voice-traffic-core.ts';
import { APP, find, home, launch, nodes, sh, sleep, tap } from './phone.mjs';

if (!APP.endsWith('.selftest')) throw new Error('This test is only for the self-test app');
const speech = (f) => JSON.parse(readFileSync(join(import.meta.dirname, '../packages/fixtures/speech', f), 'utf8'));
const entries = speech('public-script.json').entries, approvals = speech('voice-approvals.json').approvals;
const bad = [], say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a), check = (good, what) => { say(good ? 'ok  ' : 'FAIL', what); if (!good) bad.push(what); };
const now = () => { try { return nodes(); } catch { return []; } }, id = (list, x) => list.find((n) => n.id === x);
const tab = (n) => tap(`tab-${n}`, { scroll: false }), start = async () => { launch(); await sleep(2000); };
const top = async () => { sh(Array.from({ length: 7 }, () => 'input swipe 540 600 540 2100 90').join('; ')); await sleep(600); };
/** Android's own view of who is playing. It does not depend on what the app says about itself. */
const playing = (pkg = APP) => { const uid = /uid:(\d+)/.exec(sh(`pm list packages -U ${pkg}`))?.[1]; return sh('dumpsys audio').split('\n').some((l) => l.includes('AudioPlaybackConfiguration') && l.includes(`u/pid:${uid}/`) && /state:started/.test(l)); };
const press = async () => { await tap('listen-play'); await sleep(200); if (id(now(), 'listen-first-ok')) await tap('listen-first-ok'); };
/** How many sounds of an app Android itself has noted as started, with their numbers. */
const started = (pkg = APP) => { const uid = /uid:(\d+)/.exec(sh(`pm list packages -U ${pkg}`))?.[1], mine = new Set(), on = new Set(); for (const l of sh('dumpsys audio').split('\n')) { const made = /new player piid:(\d+) uid\/pid:(\d+)\//.exec(l), go = /player piid:(\d+) (?:event|state):started/.exec(l); if (made?.[2] === uid) mine.add(made[1]); if (go && mine.has(go[1])) on.add(go[1]); } return on; };
/** Follows the marked line until the end. Reading the screen is slow, so a short line can be missed; Android's own list cannot miss it. */
async function follow(want, seconds) {
  const seen = []; let sound = false, quiet = 0; const end = Date.now() + seconds * 1000;
  while (Date.now() < end && quiet < 4) { const p = playing() || playing('com.google.android.tts'); sound ||= p; const n = p ? now().find((x) => x.id === 'now-line') : null; quiet = p ? 0 : quiet + 1; if (!p) await sleep(350); if (n && seen.at(-1) !== n.text) seen.push(n.text); }
  let at = -1; const inOrder = seen.every((w) => { at = want.indexOf(w, at + 1); return at >= 0; });
  return { seen, sound, inOrder };
}
const settings = async () => { await tab('home'); await tab('settings'); };
const wipe = async () => { await start(); await settings(); await tap('delete-all'); await tap('delete-all-yes'); await sleep(2500); await tab('home'); };
const view = async (v) => { await top(); await tap(`view-${v}`, { scroll: false }); await sleep(900); };
const DATES = /\d|December|November|दिसंबर|नवंबर|percent|प्रतिशत|%/;
/** What the Listen bar shows, wherever it is on the page. */
const bar = async () => { const seen = new Map(); await top(); for (let i = 0; i < 9; i++) { for (const n of now()) if (/^(heard-|listen)/.test(n.id)) seen.set(n.id === 'heard-now' || !n.id.startsWith('heard-') ? `${n.id}|${n.text}` : n.id, n.text || n.desc); if ([...seen.keys()].some((k) => k.startsWith('listen-close'))) break; sh('input swipe 540 1700 540 900 300'); await sleep(400); } await top(); return seen; };
/** What the phone counted for this app itself. */
const own = () => { const uid = Number(/uid:(\d+)/.exec(sh(`pm list packages -U ${APP}`))?.[1]), c = readCount(sh('dumpsys netstats'), uid); if (!c) throw new Error('the list of bytes cannot be read'); return c.count ?? { rx: 0, rxPackets: 0, tx: 0, txPackets: 0 }; };
const lines = (release, l) => entries.filter((e) => e.release === release && e.language === l).map((e) => e.shown);
const language = async (l) => { await tap(`listen-language-${l}`); await sleep(700); };
const longLine = async () => { await press(); for (let i = 0; i < 20 && !playing(); i++) await sleep(200); return playing(); };

const PARTS = {
  /** `page`: a DU case whose 15 December page is opened from Evidence. */
  async page() {
    await wipe(); await tap('add'); await tap('source-du'); await tap('goal-check'); await tap('review'); for (let i = 0; i < 3; i++) { await tap('page-next'); await sleep(600); } await sleep(1200);
    const before = JSON.stringify(own());
    await view('evidence'); await tap('notice-du-2026-12-15'); await sleep(1500); await tap('listen'); await sleep(800);
    for (const l of ['en', 'hi']) { await language(l); await top(); const was = started(); await press(); const want = lines('du-2026-12-15', l), { seen, sound, inOrder } = await follow(want, 75), count = [...started()].filter((x) => !was.has(x)).length; check(sound && count === want.length, `${l}: Android noted ${count} of ${want.length} sounds`); check(inOrder && seen.length >= 4, `${l}: the marked lines are right and in order (${seen.length} read in time)`); await sleep(1000); check(!playing(), `${l}: silent at the end`); }
    await top(); check(await longLine(), 'playing again'); home(); await sleep(400); check(!playing(), 'leaving the app: silent'); await start(); await sleep(1500); check(!playing(), 'back in the app: still silent');
    await top(); check(/Stopped/.test((await find('listen-state')).text), 'it says that it stopped');
    check(await longLine(), 'play works again'); await tap('listen-pause'); await sleep(300); check(!playing(), 'pause: silent');
    await longLine(); await tap('listen-next'); await sleep(1500); const at = now().find((n) => n.id === 'listen-at')?.text ?? ''; await tap('listen-previous'); check(/^Line \d+ of 8$/.test(at), `next line: ${at}`); await tap('listen-close'); await sleep(400); check(!playing(), 'closed: silent');
    check(JSON.stringify(own()) === before, `UnfoldIt itself used no network: ${before}`);
  },
  /** The covered page, and the way from the clear page to it while the clear recording is still being prepared. */
  async covered() {
    await wipe(); await tap('add'); await tap('source-covered'); await tap('goal-check'); await tap('review'); for (let i = 0; i < 2; i++) { await tap('page-next'); await sleep(600); } await tap('go-on-without'); await sleep(1500);
    await tap('listen'); await sleep(1500); const answer = [...(await bar()).values()].filter((x) => !/^Line \d+ of \d+$/.test(x)); check(answer.length > 4 && !answer.some((x) => DATES.test(x)), `the answer names no date and no percentage: ${answer.length} texts`); await tap('listen-close');
    await tap('source-line'); await sleep(1500); await tap('listen'); await sleep(700);
    for (const l of ['en', 'hi']) { await language(l); await press(); const want = lines('du-2026-12-15.covered', l), { seen, sound } = await follow(want, 20); check(sound && seen.length === 1 && seen[0] === want[0] && !DATES.test(seen[0]), `${l}: only the covered lines: ${seen.join(' / ')}`); const all = [...(await bar()).entries()].filter(([k]) => k.startsWith('heard-')); check(all.length >= 1 && !all.some(([k, x]) => k !== 'heard-now' && DATES.test(x)), `${l}: nothing else is in the bar`); await sleep(5000); check(!playing(), `${l}: silent after it`); }
    await tap('back'); await sleep(700); await top(); await tap('show-clear'); await sleep(1800); await top(); await tap('source-line'); await sleep(1500); await tap('listen'); await sleep(700); await language('en');
    const play = await find('listen-play');
    sh(`input tap ${Math.round(play.x)} ${Math.round(play.y)}; input keyevent KEYCODE_BACK`); await sleep(900); check(!playing(), 'left the clear page while it was being prepared: silent');
    await view('history'); await tap('version-1-open'); await sleep(1500); await top(); await tap('source-line'); await sleep(1500); check(!playing(), 'covered page open: silent'); await tap('listen'); await sleep(700); await language('en'); await press(); const { seen } = await follow(lines('du-2026-12-15.covered', 'en'), 15); check(seen[0] === lines('du-2026-12-15.covered', 'en')[0], 'and there only its own recording'); await tap('listen-close');
  },
  async updates() {
    await wipe(); await tap('try-demo'); await sleep(2500); await tap('demo-next'); await sleep(3500); await tab('updates'); await sleep(1200); const release = 'ons-tus-2024.2024-11-21'; await tap(`listen-${release}`); await sleep(700);
    for (const l of ['en', 'hi']) { await language(l); await press(); const want = lines(release, l), { seen, sound } = await follow(want, 20); check(sound && seen[0] === want[0], `${l}: the ONS note`); await tap('listen-pause').catch(() => undefined); }
    check(!playing(), 'silent'); await tap('listen-close');
  },
  /** Private lines: spoken by the phone where its voice was approved, and otherwise text only. */
  async case() {
    await wipe(); await tap('add'); await tap('source-du'); await tap('goal-check'); await tap('review'); for (let i = 0; i < 3; i++) { await tap('page-next'); await sleep(600); } await sleep(1200); await top(); const before = JSON.stringify(own());
    await tap('listen'); await sleep(2500);
    for (const l of ['en', 'hi']) {
      await language(l); await sleep(1200); await top(); const yes = approvals.some((a) => a.language === l), list = now();
      if (!yes) { check(!!id(list, 'listen-not-verified') && !id(list, 'listen-play'), `${l}: not verified, text only`); continue; }
      await press(); const { seen, sound } = await follow([], 100); check(sound, `${l}: the phone voice speaks`); say(seen.join(' | ')); check(seen.length >= 5, `${l}: ${seen.length} of 7 lines read in time`); const half = seen.find((x) => /50%/.test(x) && !/100%/.test(x)), full = seen.find((x) => /100%/.test(x) && !/50%/.test(x)); check(/10 (December|दिसंबर)/.test(half ?? '') && /20 (December|दिसंबर)/.test(full ?? ''), `${l}: each figure with its own date`);
      await top(); await press(); await sleep(2500); home(); await sleep(500); check(!playing('com.google.android.tts'), `${l}: leaving the app: silent`); await start(); await sleep(1200); check(!playing('com.google.android.tts'), `${l}: still silent`);
    }
    check(JSON.stringify(own()) === before, 'UnfoldIt itself used no network');
    await settings(); await tap('own-text'); await sleep(1500); await tab('cases'); await tap('case-text'); await sleep(1200); await view('evidence'); await tap('listen'); await sleep(2500); const list = now(); check(approvals.some((a) => a.language === 'en') ? !!id(list, 'listen-play') : !!id(list, 'listen-not-verified'), 'own text: the phone voice, or text only'); check(!list.some((n) => /sarvam/i.test(n.text + n.desc)), 'Sarvam is not offered');
    await tap('listen-close');
  },
};
if (process.argv.length < 3) { console.log(Object.keys(PARTS).join(', ')); process.exit(1); }
sh('svc power stayon usb');
try { for (const p of process.argv.slice(2)) { say(`-- ${p}`); try { await PARTS[p](); } catch (e) { check(false, `${p} stopped: ${e.message}`); } } } finally { sh('svc power stayon false'); }
say(bad.length ? `${bad.length} failed:\n${bad.join('\n')}` : 'All passed'); process.exitCode = bad.length ? 1 : 0;

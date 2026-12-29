// Runs the Phase 0 proofs on the self-test app. node scripts/self-test.mjs <step>
// Steps: first-open, tabs, run, voice, cold-share, warm-share, cancel-share, background, process-death, force-stop, export
import { readFileSync } from 'node:fs';
import { APP, adb, find, home, launch, nodes, pid, sh, sleep, tap } from './phone.mjs';

const step = process.argv[2];
const say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const openProof = async () => { launch(); await sleep(1500); await tap('tab-settings', { scroll: false }); await tap('open-proof'); };
const card = async (title) => (await find(new RegExp(`^${title}: `))).text;
const elapsed = () => Math.round(Number(sh('cat /proc/uptime').split(' ')[0]) * 1000);

/** Shares the notice as a person does: Android's Files screen, long press, Share, then the app under test. */
async function shareNotice() {
  sh('am start -n com.google.android.documentsui/com.android.documentsui.ViewDownloadsActivity');
  await sleep(2000);
  const file = await find(/^UnfoldIt-public-test-notice\.pdf$/);
  sh(`input swipe ${Math.round(file.x)} ${Math.round(file.y)} ${Math.round(file.x)} ${Math.round(file.y)} 900`);
  await sleep(800);
  await tap(/^Share$/, { scroll: false });
  await sleep(1500);
  await tap(APP.endsWith('.pilot') ? /^UnfoldIt$/ : /^UnfoldIt Test$/);
  return 'shared from Files';
}
/** Watches Android's own job list from outside, without opening the app. */
async function waitForJob(limitMs) {
  const start = Date.now();
  let listed = false;
  while (Date.now() - start < limitMs) {
    const jobs = sh(`dumpsys jobscheduler | grep -E "^ +JOB " | grep -c "${APP}/" || true`);
    // A quick job can be gone before the first look, so also give it time to have been due.
    if (Number(jobs) > 0 && !listed) { listed = true; say("job is waiting in Android's list"); }
    if (Number(jobs) === 0 && Date.now() - start > 60_000) return Math.round((Date.now() - start) / 1000);
    await sleep(5000);
  }
  return null;
}
async function trial(kind, afterLeaving) {
  await openProof();
  // Say "changed" on the command line when the phone's Autostart or battery setting was changed for this trial.
  const wanted = process.argv[3] ?? 'default';
  const label = async () => nodes().find((n) => /^Phone settings: /.test(n.text))?.text.split(': ')[1];
  await find(/^Phone settings: /);
  if ((await label()) !== wanted) { await tap('settings-kind'); if ((await label()) !== wanted) throw new Error('settings label did not change'); }
  say('phone settings recorded as', wanted);
  await tap(`start-${kind}`);
  await sleep(500);
  const before = pid();
  home();
  await sleep(2500);
  await afterLeaving?.();
  say('left the app, process', before, '->', pid() || 'none');
  const took = await waitForJob(15 * 60_000 + 10_000);
  say(took === null ? 'job still listed at the limit' : `no job waiting in Android's list, ${took} s after leaving`, 'process', pid() || 'none');
  await sleep(3000);
  await openProof();
  say(await card('Background job'));
  say((await find('job-lines')).text);
}

const steps = {
  'first-open': async () => {
    if (sh('settings get global airplane_mode_on') !== '1') throw new Error('Airplane mode is off');
    say(launch()); await sleep(2500);
    const text = nodes().filter((n) => n.pkg === APP && n.text).map((n) => n.text);
    if (!text.includes('Home') || !pid()) throw new Error('The app did not open. See: adb logcat -b crash');
    say('text on screen:', text.join(' | '));
  },
  tabs: async () => { for (const t of ['Home', 'Cases', 'Updates', 'Settings']) { await tap(`tab-${t.toLowerCase()}`, { scroll: false }); say(t, '->', nodes().find((n) => n.pkg === APP && n.text === t && n.y < 600)?.text ?? 'NOT SHOWN'); } },
  run: async () => {
    await openProof(); await tap('run'); await sleep(6000);
    for (const [title, id] of [['Encrypted database', 'database-lines'], ['PDF page', 'pdf-lines']]) { say(await card(title)); say((await find(id)).text); }
  },
  voice: async () => { await openProof(); await tap('play'); await sleep(9000); say(await card('Offline voice')); say((await find('voice-lines')).text); },
  'cold-share': async () => { home(); sh(`am force-stop ${APP}`); await sleep(1500); if (pid()) throw new Error('still running'); say(await shareNotice()); await sleep(4000); await tap('share-accept'); say(await card('Share')); say((await find('share-lines')).text); },
  'warm-share': async () => { await openProof(); home(); await sleep(1500); if (!pid()) throw new Error('app is not open'); say(await shareNotice()); await sleep(3000); await tap('share-accept'); say((await find('share-lines')).text); },
  'cancel-share': async () => { await openProof(); home(); await sleep(1500); say(await shareNotice()); await sleep(3000); await tap('share-cancel'); await sleep(800); home(); await sleep(1500); await openProof(); say(await card('Share')); say((await find('share-lines')).text); },
  background: () => trial('background'),
  'process-death': () => trial('process-death', async () => { for (let i = 0; i < 5 && pid(); i++) { sh(`am kill ${APP}`); await sleep(1200); } if (pid()) throw new Error('process was not killed'); }),
  'force-stop': () => trial('force-stop', async () => { sh(`am force-stop ${APP}`); await sleep(800); }),
  export: async () => {
    const { sessionCode } = JSON.parse(readFileSync(`D:/UnfoldIt-tools/proof/${APP.split('.').at(-1)}.manifest.json`, 'utf8').replace(/^\uFEFF/, ''));
    await openProof(); await tap('session-code'); sh(`input text ${sessionCode}`); await sleep(500); sh('input keyevent KEYCODE_BACK'); await sleep(700);
    await tap('export'); await sleep(3000);
    await tap(/^(save|SAVE|Save)$/, { scroll: false }); await sleep(2500);
    say((await find('message')).text);
  },
};
if (!steps[step]) throw new Error(`Steps: ${Object.keys(steps).join(', ')}`);
say(step, 'phone clock', elapsed());
await steps[step]();

// Runs the Phase 0 proofs on the self-test app. node scripts/self-test.mjs <step>
// Steps: first-open, tabs, run, voice, cold-share, warm-share, cancel-share, background, process-death, force-stop, export
import { readFileSync } from 'node:fs';
import { APP, adb, find, home, launch, nodes, pid, sh, sleep, tap } from './phone.mjs';

const step = process.argv[2];
const NOTICE = '/sdcard/Download/UnfoldIt-public-test-notice.pdf';
const say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const openProof = async () => { launch(); await sleep(1500); await tap('tab-Settings', { scroll: false }); await tap('open-proof'); };
const card = async (title) => (await find(new RegExp(`^${title}: `))).text;
const elapsed = () => Math.round(Number(sh('cat /proc/uptime').split(' ')[0]) * 1000);

/** Shares the notice through Android's own media address, as the Files app does. */
function shareNotice() {
  const row = sh(`content query --uri content://media/external/downloads --projection _id --where "_display_name='UnfoldIt-public-test-notice.pdf'"`);
  const id = row.match(/_id=(\d+)/g)?.at(-1)?.slice(4);
  if (!id) throw new Error('The test notice is not in Downloads');
  return sh(`am start -n ${APP}/com.unfoldit.app.MainActivity -a android.intent.action.SEND -t application/pdf --eu android.intent.extra.STREAM content://media/external/downloads/${id} --grant-read-uri-permission`);
}
/** Watches Android's own job list from outside, without opening the app. */
async function waitForJob(limitMs) {
  const start = Date.now();
  let seen = false;
  while (Date.now() - start < limitMs) {
    const jobs = sh(`dumpsys jobscheduler ${APP} | grep -c "JOB #.*${APP}" || true`);
    if (Number(jobs) > 0) seen = true; else if (seen) return Math.round((Date.now() - start) / 1000);
    await sleep(5000);
  }
  return null;
}
async function trial(kind, afterLeaving) {
  await openProof();
  await tap(`start-${kind}`);
  await sleep(500);
  const before = pid();
  home();
  await sleep(2500);
  await afterLeaving?.();
  say('left the app, process', before, '->', pid() || 'none');
  const took = await waitForJob(15 * 60_000 + 10_000);
  say(took === null ? 'job still listed at the limit' : `job left Android's list after ${took} s`, 'process', pid() || 'none');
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
  tabs: async () => { for (const t of ['Home', 'Cases', 'Updates', 'Settings']) { await tap(`tab-${t}`, { scroll: false }); say(t, '->', nodes().find((n) => n.pkg === APP && n.text === t && n.y < 600)?.text ?? 'NOT SHOWN'); } },
  run: async () => {
    await openProof(); await tap('run'); await sleep(6000);
    for (const [title, id] of [['Encrypted database', 'database-lines'], ['PDF page', 'pdf-lines']]) { say(await card(title)); say((await find(id)).text); }
  },
  voice: async () => { await openProof(); await tap('play'); await sleep(9000); say(await card('Offline voice')); say((await find('voice-lines')).text); },
  'cold-share': async () => { home(); sh(`am force-stop ${APP}`); await sleep(1500); if (pid()) throw new Error('still running'); say(shareNotice()); await sleep(4000); await tap('share-accept'); say(await card('Share')); say((await find('share-lines')).text); },
  'warm-share': async () => { await openProof(); home(); await sleep(1500); if (!pid()) throw new Error('app is not open'); say(shareNotice()); await sleep(3000); await tap('share-accept'); say((await find('share-lines')).text); },
  'cancel-share': async () => { await openProof(); home(); await sleep(1500); say(shareNotice()); await sleep(3000); await tap('share-cancel'); await sleep(800); home(); await sleep(1500); await openProof(); say(await card('Share')); say((await find('share-lines')).text); },
  background: () => trial('background'),
  'process-death': () => trial('process-death', async () => { for (let i = 0; i < 5 && pid(); i++) { sh(`am kill ${APP}`); await sleep(1200); } if (pid()) throw new Error('process was not killed'); }),
  'force-stop': () => trial('force-stop', async () => { sh(`am force-stop ${APP}`); await sleep(800); }),
  export: async () => {
    const { sessionCode } = JSON.parse(readFileSync('D:/UnfoldIt-tools/proof/selftest.manifest.json', 'utf8').replace(/^\uFEFF/, ''));
    await openProof(); await tap('session-code'); sh(`input text ${sessionCode}`); await sleep(500); sh('input keyevent KEYCODE_BACK'); await sleep(700);
    await tap('export'); await sleep(3000);
    await tap(/^(save|SAVE|Save)$/, { scroll: false }); await sleep(2500);
    say((await find('message')).text);
  },
};
if (!steps[step]) throw new Error(`Steps: ${Object.keys(steps).join(', ')}`);
say(step, 'phone clock', elapsed());
await steps[step]();

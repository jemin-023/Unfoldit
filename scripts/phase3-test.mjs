// Checks Phase 3 on the self-test app, through the screen like a user. It types no PIN and touches no other app.
//   node scripts/phase3-test.mjs vault      the Phase 2 sample vault, upgraded on the phone
//   node scripts/phase3-test.mjs connected  a paragraph saved first, then the update over USB (scripts/publisher.ps1 must run)
//   node scripts/phase3-test.mjs repair     accept, warning, undo, decline, edit, restart
//   node scripts/phase3-test.mjs history    after repair: what History says
//   node scripts/phase3-test.mjs office     demo set: approval, changed word, unknown send, block, made-up update
//   node scripts/phase3-test.mjs stage      own text saved, review paused, update received, app closed. Nothing is worked out yet
//   node scripts/phase3-test.mjs offline    then: airplane mode on and cable out. A script on the phone goes on alone
//   node scripts/phase3-test.mjs result     cable back in: reads what the phone wrote down
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { APP, adb, find, home, launch, nodes, sh, sleep, tap } from './phone.mjs';

if (!APP.endsWith('.selftest')) throw new Error('This test is only for the self-test app');
const bad = [], say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a), check = (good, what) => { say(good ? 'ok  ' : 'FAIL', what); if (!good) bad.push(what); };
const SEVEN = '2 to change · 1 with new evidence · 2 kept · 1 to answer · 1 untouched';
const text = async (id) => (await find(id)).text, shown = (re) => nodes().some((n) => re.test(n.text) || re.test(n.desc));
const top = async () => { sh(Array.from({ length: 9 }, () => 'input swipe 540 600 540 2100 90').join('; ')); await sleep(700); };
const tab = (name) => tap(`tab-${name}`, { scroll: false }), settings = async () => { await tab('home'); await tab('settings'); };
const start = async () => { launch(); await sleep(2500); }, stop = async () => { home(); await sleep(700); sh(`am force-stop ${APP}`); await sleep(800); };
const wait = async (id, busy, seconds = 60) => { for (let i = 0; i < seconds; i++) { const t = await text(id); if (!busy.test(t)) return t; await sleep(1000); } return 'timed out'; };
const wipe = async () => { await start(); await settings(); await tap('delete-all'); await tap('delete-all-yes'); await sleep(2500); await tab('home'); };
const own = async () => { await settings(); await tap('own-text'); check((await wait('own-result', /^Running|^Not run|^Paused/)) === 'Saved', 'the ONS draft is saved as own text'); };
const openOwn = async () => { await tab('cases'); await tap('case-text'); await sleep(1200); };

/** How many versions History has, and whether the results are anywhere on the answer page, not only where it opens. */
const versions = async () => { await tap('view-history', { scroll: false }); await sleep(900); return nodes().filter((n) => /^version-\d+$/.test(n.id)).length; };
const whole = async () => { await tap('view-answer', { scroll: false }); await sleep(500); return find('effect-counts', { tries: 6 }).then(() => true, () => false); };

const PARTS = {
  async vault() {
    await start(); await settings();
    for (const [run, result, good] of [['store-run', 'store-result', /^Passed/], ['keys-run', 'keys-result', /^Passed/], ['sample-open', 'sample-result', /upgraded, one update taken in once$/]]) { await tap(run); const r = await wait(result, /^Running|^Not run/); check(good.test(r), `${run}: ${r}`); }
  },
  async connected() {
    await wipe(); await own(); await openOwn();
    await find('warning'); check(!shown(/to change/), 'before the update there is no correction');
    await tab('updates'); await tap('check-updates'); const r = await wait('check-state', /^Working/); say(r); check(/New updates|Checked, no changes/.test(r), 'the check worked over USB');
    await openOwn(); check((await text('effect-counts')) === SEVEN, `seven results: ${await text('effect-counts')}`);
    await tab('updates'); await tap('check-updates'); await sleep(2500); await top(); check((await text('check-state')) === 'Checked, no changes', 'a second check finds nothing new');
    adb('reverse', '--remove', 'tcp:8765'); await top(); await tap('check-updates'); await sleep(2500); await top(); check((await text('check-state')) === 'Unable to check', 'cut off: "Unable to check"'); check(/2026/.test(await text('last-check')), 'the last good check stays'); adb('reverse', 'tcp:8765', 'tcp:8765');
  },
  async repair() {
    await openOwn(); await tap('effect-0-accept'); await sleep(1500);
    await top(); check(/“65%” and “below our 64% cutoff”/.test((await find(/belong together/)).text), 'a warning names both passages');
    await stop(); await start(); await openOwn(); await tap('undo-0'); await sleep(1500); await top(); check((await text('effect-counts')) === SEVEN, 'undo brings the proposal back');
    await tap('effect-0-decline'); await sleep(1500); await stop(); await start(); await openOwn();
    check(/^1 to change · 1 with new evidence · 3 kept/.test(await text('effect-counts')), `declined, also after a restart: ${await text('effect-counts')}`);
  },
  async history() {
    await openOwn(); await tap('view-history', { scroll: false }); await sleep(900); check(shown(/You kept “62%” and declined “65%”/), 'History says so');
  },
  async office() {
    await tab('home'); await tap('try-demo'); await sleep(2500);
    await tap('demo-next'); await sleep(2500); await top(); check((await text('effect-counts')) === SEVEN, 'demo: the correction');
    await tab('cases'); await tap('case-demo-du'); await sleep(1000); check((await text('headline')) === '50% or 100%', 'DU, 18 December'); await tap('ask-office'); await sleep(1800);
    await tap('office-approve'); await sleep(1200); await top(); check(shown(/^Approved$/), 'approved');
    await tap('office-text'); sh('input keyevent KEYCODE_MOVE_END'); sh('input text X'); await sleep(500); sh('input keyevent KEYCODE_BACK'); await sleep(500); await tap('office-save'); await sleep(1200); await top();
    check((await text('approval-reason')) === 'The text was changed.', 'one changed letter ends the approval');
    await tap('office-approve'); await sleep(1200); await top(); await tap('office-send'); await tap('try-no-answer'); await sleep(1500); await top();
    check(/We do not know whether it arrived/.test(await text('attempt-0-office')), 'no answer: we do not know'); await find('blocked'); check(true, 'the same question is blocked');
    await stop(); await start(); await tab('cases'); await tap('case-demo-du'); await sleep(900); await tap('ask-office'); await sleep(1500); check(/We do not know/.test(await text('attempt-0-office')), 'still unknown after a restart');
    await tap('say-not'); await sleep(1200); await tap('office-approve'); await sleep(1200); await top(); check(shown(/^Approved$/), 'after "it did not arrive" a new approval is possible');
    await tap('back'); await sleep(1000); await top(); await tap('demo-next'); await sleep(2500); await tap('ask-office'); await sleep(1500);
    check((await text('approval-reason')) === 'A source changed. Check the question again.', 'the made-up update ends it');
  },
  async stage() {
    // Everything of the test app is cleared, public updates too. "Delete everything" keeps those, and then the text would be compared at once.
    if (!/Success/.test(sh(`pm clear ${APP}`))) throw new Error('the test app could not be cleared');
    await start(); await own(); await openOwn(); check(await versions() === 1 && !(await whole()), 'before the update: one version, and no result anywhere on the page');
    await settings(); await tap('pause'); await tab('updates'); await tap('check-updates'); await find('last-check'); for (let i = 0; i < 10 && !shown(/Last check that worked/); i++) await sleep(500);
    check(shown(/Last check that worked/), 'the update was received'); check(!nodes().some((n) => /^update-text/.test(n.id)), 'and no case has taken it in');
    await openOwn(); check(await versions() === 1 && !(await whole()), 'still one version and no result'); await stop(); check(true, 'the app is closed');
  },
  async offline() {
    // Runs on the phone itself, so it goes on without the cable. It waits for both: airplane mode on, and no power from USB.
    const dir = '/sdcard/Download/unfoldit-offline', script = `#!/system/bin/sh
D=${dir}; rm -rf $D; mkdir -p $D
note() { echo "$(date +%H:%M:%S) airplane=$(settings get global airplane_mode_on) $(dumpsys battery | grep -i 'USB powered' | tr -s ' ') wifi=$(settings get global wifi_on) $1" >> $D/log.txt; }
grab() { uiautomator dump $D/$1.xml >/dev/null 2>&1; }
point() { grep -o "[^<]*$1\\"[^>]*" $D/$2.xml | grep -o 'bounds="[^"]*"' | head -1 | tr -c '0-9' ' '; }
press() { set -- $(point "$1" $2); [ -n "$4" ] && input tap $((($1+$3)/2)) $((($2+$4)/2)); }
${process.env.UNFOLDIT_DRY ? 'ok=1; i=720' : 'ok=0; i=0'}; while [ $i -lt 720 ]; do [ "$(settings get global airplane_mode_on)" = 1 ] && dumpsys battery | grep -q 'USB powered: false' && ok=1 && break; i=$((i+1)); sleep 5; done
[ $ok = 1 ] || exit 0
note "alone"; sleep 5; input keyevent KEYCODE_WAKEUP
for turn in 1 2; do
  am force-stop ${APP}; sleep 1; note "open $turn"; am start -n ${APP}/com.unfoldit.app.MainActivity >/dev/null; sleep 8
  grab "home$turn"; press "tab-cases" "home$turn"; sleep 3; grab "cases$turn"; press "case-text" "cases$turn"; sleep 4
  n=0; while [ $n -lt 8 ]; do grab "case$turn-$n"; grep -q effect-counts $D/case$turn-$n.xml && break; input swipe 540 1800 540 900 400; sleep 1; n=$((n+1)); done; note "read $turn"
  press "tab-updates" "case$turn-$n"; sleep 3; n=0; while [ $n -lt 4 ]; do grab "updates$turn-$n"; input swipe 540 1800 540 700 400; sleep 1; n=$((n+1)); done
done
am force-stop ${APP}; note "done"
`;
    const local = join(tmpdir(), 'unfoldit-offline.sh'); writeFileSync(local, script); adb('push', local, '/data/local/tmp/unfoldit-offline.sh');
    sh('nohup setsid sh /data/local/tmp/unfoldit-offline.sh >/dev/null 2>&1 &'); say('Waiting on the phone. Now: airplane mode on, unplug, leave it unlocked for about 2 minutes.');
  },
  async result() {
    const log = sh('cat /sdcard/Download/unfoldit-offline/log.txt'); console.log(log);
    check(/done$/.test(log), 'the phone finished'); check(!/airplane=0|powered: true/.test(log), 'airplane mode on and no cable the whole time');
    for (const t of [1, 2]) {
      const xml = sh(`cat /sdcard/Download/unfoldit-offline/case${t}-*.xml`), up = sh(`cat /sdcard/Download/unfoldit-offline/updates${t}-*.xml`);
      check(xml.includes(SEVEN), `opening ${t}: the seven results`); check(new Set([...up.matchAll(/resource-id="(update-text-[^"]*)"/g)].map((m) => m[1])).size === 1, `opening ${t}: one review of this text`);
    }
    await start(); await openOwn(); check((await versions()) === 2 && shown(/A source update was compared with this case/), 'History has the text and exactly one review');
  },
};
for (const p of process.argv.slice(2)) { say(`-- ${p}`); try { await PARTS[p](); } catch (e) { check(false, `${p} stopped: ${e.message}`); } }
say(bad.length ? `${bad.length} failed:\n${bad.join('\n')}` : 'All passed'); process.exitCode = bad.length ? 1 : 0;

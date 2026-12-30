// Checks Phase 2 on the self-test app, through the screen like a user.
//   node scripts/vault-test.mjs [part ...]      parts: data, kill, cases, covered, links, search, draft, marker, all (airplane mode on)
//   node scripts/vault-test.mjs traffic         Wi-Fi or mobile network on: does the app send or receive anything by itself?
// It never types a PIN and never photographs a recovery code. The lock itself is tried by a person.
import { randomBytes } from 'node:crypto';
import { APP, adb, find, home, launch, nodes, pid, sh, sleep, tap } from './phone.mjs';

if (!APP.endsWith('.selftest')) throw new Error('This test is only for the self-test app');
const parts = process.argv.slice(2), bad = [];
const say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const check = (good, what) => { say(good ? 'ok  ' : 'FAIL', what); if (!good) bad.push(what); };
const text = async (id, o) => (await find(id, o)).text;
const shown = (re) => nodes().some((n) => re.test(n.text) || re.test(n.desc));
const top = async () => { sh(Array.from({ length: 7 }, () => 'input swipe 540 600 540 2100 90').join('; ')); await sleep(700); };
const tab = async (name) => { await tap(`tab-${name}`, { scroll: false }); };
/** Leaves and comes back, so the page starts at its top. */
const settings = async () => { await tab('home'); await tab('settings'); };
const stop = async () => { home(); await sleep(800); sh(`am force-stop ${APP}`); await sleep(800); if (pid()) throw new Error('still running'); };
const start = async () => { launch(); await sleep(2500); };
const type = async (id, words) => { await tap(id); await sleep(400); sh(`input text '${words.replaceAll(' ', '%s')}'`); await sleep(900); sh('input keyevent KEYCODE_BACK'); await sleep(500); };
const wait = async (id, busy, seconds = 40) => { for (let i = 0; i < seconds; i++) { const t = await text(id); if (!busy.test(t)) return t; await sleep(1000); } return 'timed out'; };
const clear = async (id, n) => { await tap(id); sh('input keyevent KEYCODE_MOVE_END'); sh(`input keyevent ${'KEYCODE_DEL '.repeat(n)}`); await sleep(300); };
/** Starts from an empty app, using the app's own button. The self-test app holds nothing real. */
async function wipe() {
  await start(); await settings(); await tap('delete-all'); await tap('delete-all-yes'); await sleep(2500);
  await tab('home');
}
/** The DU case of a fresh demo set. */
async function openDu() { await tap('try-demo'); await sleep(2000); await tab('home'); await tap('case-demo-du'); await sleep(900); }
async function setDate(iso) { await clear('try-date', 10); sh(`input text ${iso}`); await sleep(500); sh('input keyevent KEYCODE_BACK'); await sleep(400); await tap('try-run'); }

const PARTS = {
  async data() {
    await start(); await settings(); await tap('store-run');
    const r = await wait('store-result', /^Running|^Not run/); check(/^Passed/.test(r), `database on the phone: ${r}`);
    await tap('keys-run'); const k = await wait('keys-result', /^Running|^Not run/); check(/^Passed/.test(k), `keys on the phone: ${k}`);
    await tap('sample-open'); const s = await wait('sample-result', /^Running|^Not run/); check(s === 'Opened: 4 cases, upgraded, one update taken in once', `committed sample vault: ${s}`);
  },
  async kill() {
    for (const ms of [700, 1150]) {
      await start(); await settings(); await tap('kill-start');
      if (!/^Saved \d+/.test(await wait('kill-result', /^Starting|^Not run/))) throw new Error('nothing was saved');
      await sleep(ms);
      sh(`am force-stop ${APP}`); await sleep(700); check(!pid(), `killed ${ms} ms into saving`);
      await start(); await settings(); await tap('kill-check');
      const r = await wait('kill-result', /^Running|^Not run/); check(/^Whole: \d+ cases/.test(r), `after the kill: ${r}`);
    }
  },
  async cases() {
    await wipe(); await openDu();
    check((await text('headline')) === '50% or 100%', '18 December shows 50% or 100%');
    check(/50% if the 10 December 2026 date applies/.test(await text('reason-not-covered')) && /100% if you are covered by the 20 December 2026 date/.test(await text('reason-covered')), 'one reason for each answer');
    check(/29 December 2026/.test(await text('as-of')), 'the day the papers were checked');
    await tap('source-line'); check(/December 20, 2026/.test(await text('page-quote')), 'the deciding line opens with its exact words');
    await find('page-picture'); check(nodes().filter((n) => n.id.endsWith('page-highlight')).length >= 1, 'the line is highlighted on the page');
    sh('input keyevent KEYCODE_BACK'); await sleep(700);
    await setDate('2027-01-05'); check((await text('try-headline')) === '0%' && (await text('what-if')) === 'What if, not saved', '5 January as "what if" shows 0%');
    await top(); check((await text('headline')) === '50% or 100%', 'the saved answer did not change');
    await setDate('2026-12-22'); await tap('use-date'); await sleep(1200); await top();
    check((await text('headline')) === '50%', '"Use this date" saves 22 December');
    check((await text('national-state')) === 'Unresolved' && !shown(/80%/), 'the national rule is unresolved, with no figures for this date');
    await stop(); await start(); await tap('case-demo-du'); await sleep(900);
    check((await text('headline')) === '50%', 'still 50% after a force stop');
    await tap('view-history'); check(/50%$/.test(await text('version-2-result')) && /50% or 100%$/.test(await text('version-1-result')), 'History has both versions');
    await tap('version-1-open'); check((await text('headline')) === '50% or 100%' && /cannot|not change/.test(await text('old-version')), 'the old version opens for reading only');
    await tap('latest'); await tap('view-plan'); check(/20/.test((await find('turn-2026-12-21')).text), 'Plan lists the days on which the answer changes');
    check((await text('plan-nothing')) === 'Nothing is scheduled or sent.', 'nothing is scheduled');
  },
  async covered() {
    await wipe(); await tap('add'); await tap('source-covered'); await tap('goal-check'); await tap('review');
    for (let i = 0; i < 2; i++) { await tap('page-next'); await sleep(600); }
    check(shown(/covered and cannot be read/), 'the covered part is named'); await tap('go-on-without'); await sleep(1500);
    check((await text('headline')) === 'More evidence is needed', 'no answer from the older date');
    let seen = ''; for (let i = 0; i < 8; i++) { seen += nodes().map((n) => `${n.text} ${n.desc}`).join(' '); sh('input swipe 540 1700 540 900 250'); await sleep(400); }
    // The warning names the assumed steps only when there is an answer, so no percentage may be on this screen.
    check(!/\d+%/.test(seen) && !/December 20,|20 December/.test(seen), 'no percentage and no covered date anywhere on the screen');
    await top(); await tap('show-clear'); await sleep(1200); await top(); check((await text('headline')) === '50% or 100%', 'the clear page gives the answer');
    await tap('view-history'); check(/More evidence is needed$/.test(await text('version-1-result')), 'History keeps the earlier result');
  },
  async links() {
    await wipe(); await tap('add'); await tap('source-paste');
    await tap('offer-not-now'); await sleep(500); check(shown(/only copy/), 'the lost-phone warning comes before the first own text'); await tap('keep-no');
    const s = 'Staff management was rated very important 62% of the time.';
    await type('text', `${s} ${s}`); await tap('text-next'); await tap('goal-check'); await tap('save'); await sleep(1500);
    await tap('row-0-yes'); await sleep(1200); await stop(); await start(); await tap('case-text'); await sleep(900);
    check((await text('row-0-state')) === 'Linked, confirmed by you', 'Yes is kept after a restart');
    check((await text('row-1-state')) === 'Not sure', 'the same sentence further on is still not confirmed');
    const offered = async (i) => { await find(`row-${i}-ask`); return nodes().filter((n) => /·/.test(n.text)).map((n) => n.text).join('|'); };
    const before = await offered(1); await tap('row-1-no'); await sleep(1200); await stop(); await start(); await tap('case-text'); await sleep(900);
    await find('row-1-state'); check((await offered(1).catch(() => 'none')) !== before, 'No is kept after a restart: another figure, or none, is offered');
    await top(); await tap('row-0-reset'); await sleep(1200); await top(); check((await text('row-0-state')) === 'Not sure', 'Reset link goes back to not sure');
  },
  async search() {
    await wipe(); await openDu(); await tab('cases');
    await type('search', 'Thursday'); await find('case-demo-du', { tries: 6 }); check(true, 'a word inside a notice finds the case');
    await tap('clear'); await type('search', 'Thurs'); await find('none', { tries: 6 }); check(true, 'half a word finds nothing');
    await tap('clear'); await type('search', '"*('); await sleep(600); check(shown(/No case|Cases/), 'odd characters do no harm');
    await tab('home'); await tap('case-demo-du'); await tap('delete'); await tap('delete-yes'); await sleep(1200); await tab('cases'); await type('search', 'Thursday'); await find('none', { tries: 6 }); check(true, 'a deleted case is not found');
  },
  async draft() {
    await wipe(); await tap('add'); await tap('source-paste'); await tap('offer-not-now'); await tap('keep-yes');
    await type('text', 'Unfinished 62% words'); await sleep(900); await stop(); await start();
    check(shown(/Unfinished text/), 'the unfinished text is offered again'); await tap('draft-open'); await sleep(900);
    check(/Unfinished 62% words/.test(await text('text')), 'with its words'); await tap('cancel'); await sleep(1200);
    check(!shown(/Unfinished text/), 'after Cancel it is gone'); await stop(); await start(); check(!shown(/Unfinished text/), 'and stays gone');
    await tab('cases'); await type('search', 'Unfinished'); await find('none', { tries: 6 }); check(true, 'and search does not find it');
  },
  async marker() {
    await wipe();
    const marker = `UNFOLDIT${randomBytes(6).toString('hex').toUpperCase()}`, reversed = [...marker].reverse().join('');
    adb('logcat', '-c');
    await tap('add'); await tap('source-paste'); await tap('offer-not-now'); await tap('keep-yes'); await type('text', `${marker} 62% of supervisors`); await sleep(900);
    const scan = async (when) => {
      await settings(); await tap('open-engine'); await tap('scan-text'); await sleep(400); sh(`input text ${reversed}`); await sleep(500); sh('input keyevent KEYCODE_BACK'); await sleep(400); await tap('scan-run');
      const r = await wait('scan-result', /^Searching|^Not run/); check(/^Not found\..*Planted control found\./.test(r), `${when}: ${r}`); await tab('home');
    };
    await stop(); await start(); await scan('unfinished text, all files of the app');
    await tap('draft-open'); await sleep(700); await tap('text-next'); await tap('goal-check'); await tap('save'); await sleep(1500);
    check(shown(new RegExp(marker)), 'the case shows the marker'); await stop(); await start(); await scan('saved case, all files of the app');
    const lines = adb('logcat', '-d').split('\n').filter((l) => l.includes(marker)), typed = lines.filter((l) => /\badbd\s*: adbd service requested '.*raw:input text /.test(l));
    check(typed.length > 0, "the log search works: it finds this script's own typing"); check(lines.length === typed.length, `nothing else in the phone log (${lines.length - typed.length} other lines)`);
  },
};

/** After a person turned the lock on in the self-test app and has it open. Locks it, and looks for anything private that is left. */
async function locked() {
  await tab('home'); await find('case-demo-du'); check(true, 'open, with the example on the screen');
  await tab('settings'); await tap('lock-now'); await sleep(1500);
  const quiet = (when) => { const l = nodes().filter((n) => n.pkg === APP); check(l.some((n) => /UnfoldIt is locked|UnfoldIt लॉक है/.test(n.text)) || !l.some((n) => n.text), `${when}: only the locked screen`); check(!l.some((n) => /DU |ONS|50%|December|Search|case-/.test(`${n.text} ${n.desc} ${n.id}`)), `${when}: no case text`); };
  sh('input keyevent KEYCODE_BACK'); await sleep(1200); // closes Android's unlock window, which counts as a cancel
  launch(); await sleep(1500); sh('input keyevent KEYCODE_BACK'); await sleep(1000); launch(); await sleep(1200); quiet('after Lock now');
  await stop(); await start(); sh('input keyevent KEYCODE_BACK'); await sleep(1000); launch(); await sleep(1200); quiet('after a restart');
}

const net = () => {
  // Android's own counters for this app, since the phone was started. Received and sent are kept apart.
  const uid = sh(`cmd package list packages -U ${APP}`).split('\n').find((l) => l.startsWith(`package:${APP} `))?.match(/uid:(\d+)/)?.[1];
  const boot = sh('cat /proc/sys/kernel/random/boot_id');
  // The screen of the self-test app shows the counters Android gives to the app itself.
  return { uid, boot };
};
async function counters() {
  await settings(); await tap('traffic-read'); await sleep(600);
  const m = /^received (-?\d+) sent (-?\d+)$/.exec(await text('traffic-result')); return m ? { rx: Number(m[1]), tx: Number(m[2]), ...net() } : null;
}
/** Exit code 2 means inconclusive: the counters could not be trusted, so the run proves nothing. */
async function traffic() {
  // Airplane mode with Wi-Fi on also counts as connected. The control request at the end shows whether it really is.
  const unsure = (why) => { say('INCONCLUSIVE', why); process.exit(2); };
  const usable = (a, b) => a && b && a.rx >= 0 && a.tx >= 0 && a.uid === b.uid && a.boot === b.boot && b.rx >= a.rx && b.tx >= a.tx;
  await start();
  const a = await counters(); await sleep(8000); const b = await counters();
  if (!usable(a, b)) unsure('the counters are missing or were reset');
  check(b.rx === a.rx && b.tx === a.tx, `quiet baseline: received ${b.rx - a.rx}, sent ${b.tx - a.tx} bytes`);
  await PARTS.cases(); await PARTS.draft();
  const c = await counters(); if (!usable(b, c)) unsure('the counters were reset during the run');
  check(c.rx === b.rx && c.tx === b.tx, `ordinary use: received ${c.rx - b.rx}, sent ${c.tx - b.tx} bytes`);
  // The control has its own interval. It fetches one public test address and carries nothing from the app.
  await tap('traffic-control'); await sleep(5000); const d = await counters();
  if (!usable(c, d) || d.rx <= c.rx || d.tx <= c.tx) unsure('the counters did not notice the control request');
  say('ok  ', `control request noticed: received ${d.rx - c.rx}, sent ${d.tx - c.tx} bytes`);
  say('This shows only that no traffic was seen during this run.');
}

if (parts[0] === 'traffic') await traffic();
else if (parts[0] === 'locked') await locked();
else {
  if (sh('settings get global airplane_mode_on') !== '1') throw new Error('Turn airplane mode on first');
  for (const p of !parts.length || parts[0] === 'all' ? Object.keys(PARTS) : parts) { say(`-- ${p}`); try { await PARTS[p](); } catch (e) { check(false, `${p} stopped: ${e.message}`); } }
}
say(bad.length ? `${bad.length} failed:\n${bad.join('\n')}` : 'All passed');
process.exitCode = bad.length ? 1 : 0;

// Checks the Phase 1 screen on the self-test app: the three cards, and that pasted text leaves nothing behind.
//   node scripts/engine-test.mjs [cards|suggest|paste]   (airplane mode on)
import { randomBytes } from 'node:crypto';
import { APP, adb, find, home, launch, nodes, pid, sh, sleep, tap } from './phone.mjs';

if (!APP.endsWith('.selftest')) throw new Error('This test is only for the self-test app');
const which = process.argv[2] ?? 'all', bad = [];
const say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const check = (good, what) => { say(good ? 'ok  ' : 'FAIL', what); if (!good) bad.push(what); };
const open = async () => { launch(); await sleep(1500); await tap('tab-Settings', { scroll: false }); await tap('open-engine'); await sleep(800); };
const text = async (id) => (await find(id)).text;
const top = async () => { for (let i = 0; i < 14; i++) sh('input swipe 540 700 540 2000 150'); await sleep(500); };
const shown = (re) => nodes().some((n) => re.test(n.text));
if (sh('settings get global airplane_mode_on') !== '1') throw new Error('Turn airplane mode on first');

/** Scrolls from the answer down to the list of notices, which comes after the question. */
async function asked() {
  for (let i = 0; i < 12; i++) {
    if (shown(/Does an official list/)) return true;
    if (nodes().some((n) => n.id.endsWith('du-notices') && n.h > 40)) return false;
    sh('input swipe 540 1500 540 1000 250'); await sleep(400);
  }
  throw new Error('the list of notices was not reached');
}

async function cards() {
  await open();
  check(!/OLD/.test(await text('engine-build')), 'the JavaScript belongs to this build');
  for (const [date, answer, asks] of [['2026-12-18', '50% or 100%', true], ['2026-12-22', '50%', false], ['2027-01-05', '0%', false]]) {
    await top(); await tap(`du-${date}`); 
    check((await text('du-answer')) === answer, `${date} shows ${answer}`);
    check((await asked()) === asks, `${date} ${asks ? 'asks' : 'does not ask'} about coverage`);
  }
  await top(); await tap('du-moved');
  check((await text('du-answer')) === '0% or 50%', 'moved date: 5 January becomes 0% or 50%');
  await top(); await tap('du-moved');
  check((await text('du-answer')) === '0%', 'moved date off: 0% again');
  await top(); await tap('du-2026-12-18'); await tap('du-cover-dont-know');
  await top(); check((await text('du-answer')) === '50% or 100%', '"I don\'t know" keeps both answers');
  await tap('ons-apply');
  check((await text('ons-summary')) === '2 changes, 1 with new evidence, 2 kept, 1 question, 1 untouched', 'ONS correction counts');
}

async function suggest() {
  await open(); await tap('paste-text'); await sleep(600);
  sh("input text '62%%sof%ssupervisors%scalled%sstaff%smanagement%svery%simportant.'"); await sleep(1200);
  sh('input keyevent KEYCODE_BACK'); await sleep(600);
  await tap('paste-check'); await sleep(800);
  check(/^Is it this figure\? 62%: supervisors/.test(await text('paste-rows-ask-0')), 'an unsure figure is offered');
  await tap('paste-rows-yes-0');
  check((await find(/^Linked, confirmed by you$/)).text.length > 0, '"Yes" links it');
}

async function paste() {
  const marker = `UNFOLDIT${randomBytes(6).toString('hex').toUpperCase()}`, reversed = [...marker].reverse().join('');
  adb('logcat', '-c');
  await open(); await tap('paste-text'); await sleep(600);
  sh(`input text ${marker}%s62%%sof%ssupervisors`); await sleep(1200);
  check(nodes().some((n) => n.text.includes(marker)), 'the marker was typed');
  sh('input keyevent KEYCODE_BACK'); await sleep(600);
  await tap('paste-check'); await sleep(800);
  const old = pid();
  home(); await sleep(1500); sh(`am force-stop ${APP}`); await sleep(1500);
  check(!pid(), 'the app was closed');
  await open();
  check(pid() !== old, 'the app started again');
  const field = await find('paste-text');
  check(!field.text.includes(marker) && !shown(new RegExp(marker)), 'the pasted text is gone after reopening');
  await tap('scan-text'); await sleep(500); sh(`input text ${reversed}`); await sleep(600); sh('input keyevent KEYCODE_BACK'); await sleep(600);
  await tap('scan-run'); await sleep(8000);
  const result = await text('scan-result');
  check(/^Not found\..*Planted control found\./.test(result), `the app's own files: ${result}`);
  // Only whether it is there. The log itself is not printed. The phone's USB service records this script's own typing command, and only that line is set aside.
  const lines = adb('logcat', '-d').split('\n').filter((l) => l.includes(marker)), typed = lines.filter((l) => /\badbd\s*: adbd service requested '.*raw:input text /.test(l));
  check(typed.length > 0, 'the log search works: it finds this script\'s own typing command');
  check(lines.length === typed.length, `nothing else in the phone log holds the marker (${lines.length - typed.length} other lines)`);
  say('Not checked, because a script cannot see them: the keyboard\'s own memory, the clipboard history and the recent-apps picture.');
}
if (which === 'cards' || which === 'all') await cards();
if (which === 'suggest' || which === 'all') await suggest();
if (which === 'paste' || which === 'all') await paste();
say(bad.length ? `${bad.length} failed` : 'All passed');
process.exitCode = bad.length ? 1 : 0;

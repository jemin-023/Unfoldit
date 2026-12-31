// Drives the self-test app through the screen, like a user. It never reads the app's private files.
import { execFileSync } from 'node:child_process';

// adb.exe on Windows, plain adb elsewhere.
const adbPath = `${process.env.ANDROID_HOME}/platform-tools/adb${process.platform === 'win32' ? '.exe' : ''}`;
// The self-test app, unless UNFOLDIT_APP names the pilot app.
export const APP = process.env.UNFOLDIT_APP ?? 'com.unfoldit.app.selftest';
export const adb = (...a) => adbTry(0, a);
function adbTry(tries, a) {
  try { return execFileSync(adbPath, a, { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) {
    if (/INJECT_EVENTS/.test(e.stderr)) { console.error('The phone refuses taps from the PC. Turn on "USB debugging (Security settings)" in Developer options.'); process.exit(3); }
    // The command never reached the phone, so it is safe to send it again once the cable is back.
    if (/no devices\/emulators found|device '[^']*' not found|device offline/.test(e.stderr) && tries < 20) {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000);
      return adbTry(tries + 1, a);
    }
    throw new Error(`adb ${a.join(' ')}: ${(e.stderr || e.message).trim().split('\n')[0]}`);
  }
}
export const sh = (command) => adb('shell', command).trim();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const unescape = (s) => s.replaceAll('&#10;', '\n').replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&apos;', "'").replaceAll('&amp;', '&');

export function nodes() {
  const xml = adb('exec-out', 'uiautomator dump /dev/tty');
  return [...xml.matchAll(/<node ((?:[^>"']|"[^"]*"|'[^']*')*?)\/?>/g)].map(([, a]) => {
    const get = (n) => { const m = a.match(new RegExp(`(?:^| )${n}=(?:"([^"]*)"|'([^']*)')`)); return unescape(m?.[1] ?? m?.[2] ?? ''); };
    const [x1, y1, x2, y2] = get('bounds').match(/\d+/g)?.map(Number) ?? [0, 0, 0, 0];
    return { id: get('resource-id'), text: get('text'), desc: get('content-desc'), pkg: get('package'), x: (x1 + x2) / 2, y: (y1 + y2) / 2, h: y2 - y1 };
  });
}
const matches = (want) => (n) => n.h > 20 && (want instanceof RegExp ? want.test(n.text) || want.test(n.desc) : n.id === want || n.id.endsWith(`/${want}`));

/** Drags, holds, and lets go. The page is then at rest, so a tap that follows is not taken as "stop scrolling". */
export function drag(down) {
  const [from, to] = down ? [2050, 350] : [350, 2050], move = (type, y) => `input motionevent ${type} 540 ${y}`;
  // Several steps, as a finger makes them. With one or two, a text field under the finger keeps the whole movement.
  sh([move('DOWN', from), ...[0.1, 0.3, 0.55, 0.8, 1, 1].map((x) => move('MOVE', Math.round(from + (to - from) * x))), move('UP', to)].join('; '));
}

/** Finds something on the screen, scrolling if asked. Throws when it is not there. */
export async function find(want, { scroll = true, tries = 28 } = {}) {
  let down = true, before = '';
  for (let i = 0; i < tries; i++) {
    let list = [];
    try { list = nodes(); } catch { /* the screen was still moving */ }
    const n = list.find(matches(want));
    if (n) return n;
    if (scroll && list.length) {
      // Nothing moved since the last swipe: this end is reached, so look the other way. Slow enough not to fly past anything.
      const now = list.map((x) => `${x.id}${x.text}${x.y}`).join('|');
      if (now === before) down = !down;
      before = now;
      drag(down);
    }
    await sleep(150);
  }
  throw new Error(`Not on screen: ${want}`);
}
/** What is only just visible above the tab bar is brought up first, so that the tap does not land on a tab. */
// Since the simple start screen, these stand behind the menu, the "+" or a button of Settings. They are opened first.
const BEHIND = { 'tab-home': ['menu'], 'tab-cases': ['menu'], 'tab-updates': ['menu'], 'tab-settings': ['menu'], add: ['plus'], 'open-engine': ['open-developer'], 'open-proof': ['open-developer'] };
export async function tap(want, options) {
  if (Object.hasOwn(BEHIND, want) && !nodes().some(matches(want))) for (const first of BEHIND[want]) await tap(first, { scroll: first === 'open-developer' });
  if (want === 'add') want = 'way-more';
  let n = await find(want, options);
  if (n.y > 2050 && options?.scroll !== false) { sh('input swipe 30 1700 30 1100 400'); await sleep(700); n = await find(want, options); }
  sh(`input tap ${Math.round(n.x)} ${Math.round(n.y)}`); await sleep(700); return n; }
export const home = () => sh('input keyevent KEYCODE_HOME');
export const launch = () => sh(`am start -W -n ${APP}/com.unfoldit.app.MainActivity -a android.intent.action.MAIN -c android.intent.category.LAUNCHER`);
export const pid = () => { try { return sh(`pidof ${APP}`); } catch { return ''; } };

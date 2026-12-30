// Drives the Task 1 reading trial in the self-test app by testID, samples the memory of both processes, and reads back the JSON from the log.
// Usage: node scripts/phase5-trial.mjs run <testID> [out.json] [--sample]   |   node scripts/phase5-trial.mjs mem   (one memory sample)
import { writeFileSync } from 'node:fs';
import { APP, adb, find, launch, nodes, pid, sh, sleep, tap } from './phone.mjs';

const TAG = 'UnfoldItTrial';
const sizeOf = (p) => { const out = sh(`dumpsys meminfo ${p}`); return Number(/TOTAL PSS:\s+(\d+)/.exec(out)?.[1] ?? /^\s+TOTAL\s+(\d+)/m.exec(out)?.[1] ?? NaN); };
/** Total PSS in kB of the main process and the reader process, or null when one is not running. */
export function sample() {
  const main = pid(); let reader = '';
  try { reader = sh(`pgrep -f ${APP}:reader`).split('\n')[0]; } catch { /* not running */ }
  return { t: Date.now(), main: main ? sizeOf(main) : null, reader: reader ? sizeOf(reader) : null, readerPid: reader || null };
}
const resultText = async () => { try { return (await find('rt-result')).text; } catch { return ''; } };

/** Taps a trial button, waits for DONE or FAILED, and returns what the log says between BEGIN and END (or the screen text). */
export async function runTrial(id, { sampling = false, timeoutMs = 20 * 60_000 } = {}) {
  adb('shell', `rm -f /sdcard/Android/data/${APP}/files/trial/*.json`);
  await tap(id);
  const samples = []; const t0 = Date.now(); let text = '';
  while (Date.now() - t0 < timeoutMs) {
    if (sampling) samples.push(sample());
    await sleep(sampling ? 700 : 1500);
    text = await resultText();
    if (/^(DONE|FAILED)/.test(text)) break;
  }
  // The answer is written by the app where the PC can fetch it. (This phone shows no log lines of the app.)
  const dir = `/sdcard/Android/data/${APP}/files/trial`;
  let json = null;
  try { json = JSON.parse(adb('exec-out', `cat ${dir}/$(ls -t ${dir} | head -1)`)); } catch { /* fall back to the screen text */ }
  return { text, json, samples, log: [], ms: Date.now() - t0 };
}

if (process.argv[1] === import.meta.filename) {
  const [cmd, id, out, flag] = process.argv.slice(2);
  if (cmd === 'mem') console.log(JSON.stringify(sample()));
  else if (cmd === 'run') {
    const r = await runTrial(id, { sampling: flag === '--sample' || out === '--sample' });
    const peak = (k) => Math.max(...r.samples.map((s) => s[k] ?? 0), 0);
    console.log(JSON.stringify({ text: r.json ? '(json in file)' : r.text.slice(0, 2000), ms: r.ms, peakMainKb: peak('main'), peakReaderKb: peak('reader'), samples: r.samples.length }));
    if (out && out !== '--sample') writeFileSync(out, JSON.stringify({ json: r.json, text: r.text, samples: r.samples, steps: r.log }, null, 1));
  } else { console.error('usage: phase5-trial.mjs run <testID> [out.json] [--sample] | mem'); process.exit(2); }
}

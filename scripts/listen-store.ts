/** What the listening page may do: choose a voice, approve one exact sound for one exact entry, or mark it wrong. It cannot make a sound. */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Recording, ScriptEntry } from '../packages/core/src/index.ts';

export interface Made { file: string; sound: string; entry: string; language: 'en' | 'hi'; text: string; speaker: string; model: string; pace: number }
const read = <T,>(p: string, otherwise: T): T => (existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : otherwise);
const write = (p: string, v: unknown) => { mkdirSync(join(p, '..'), { recursive: true }); writeFileSync(`${p}.new`, `${JSON.stringify(v, null, 1)}\n`); renameSync(`${p}.new`, p); };
const digest = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');

export class ListenStore {
  readonly made: string; readonly speech: string;
  constructor(made: string, speech: string) { this.made = made; this.speech = speech; }
  entries() { return read<{ entries: ScriptEntry[] }>(join(this.speech, 'public-script.json'), { entries: [] }).entries; }
  sounds() { return Object.values(read<Record<string, Made>>(join(this.made, 'made.json'), {})).filter((m) => /^[0-9a-f]{32}\.mp3$/.test(m.file) && existsSync(join(this.made, m.file)) && digest(join(this.made, m.file)) === m.sound); }
  voices() { return read<Partial<Record<'en' | 'hi', string>>>(join(this.made, 'voices.json'), {}); }
  #file() { return read<{ note: string; recordings: Recording[] }>(join(this.speech, 'recordings.json'), { note: '', recordings: [] }); }
  marks() { return read<Record<string, { state: 'wrong'; sound: string }>>(join(this.made, 'marks.json'), {}); }

  view() {
    const sounds = this.sounds(), voices = this.voices(), approved = this.#file().recordings, marks = this.marks();
    return {
      voices, samples: sounds.filter((m) => m.entry.startsWith('sample.')),
      lines: this.entries().map((e) => {
        // The sound made last for these words in the chosen voice, whichever entry it was made for.
        const m = sounds.filter((x) => !x.entry.startsWith('sample.') && x.language === e.language && x.text === e.spoken && x.speaker === voices[e.language]).at(-1) ?? null;
        const ok = !!m && approved.some((r) => r.id === e.id && r.scriptDigest === e.scriptDigest && r.soundDigest === m.sound);
        return { id: e.id, language: e.language, covered: e.covered, lines: e.lines, shown: e.shown, spoken: e.spoken, scriptDigest: e.scriptDigest, sound: m && { file: m.file, digest: m.sound }, state: ok ? 'approved' : m && marks[e.id]?.sound === m.sound ? 'wrong' : 'open' };
      }),
    };
  }
  chooseVoice(language: string, speaker: string): boolean {
    if ((language !== 'en' && language !== 'hi') || !this.sounds().some((m) => m.entry.startsWith(`sample.${speaker}.`) && m.language === language)) return false;
    write(join(this.made, 'voices.json'), { ...this.voices(), [language]: speaker });
    return true;
  }
  /** Only for the very words and the very sound that were on the page. */
  mark(id: string, scriptDigest: string, soundDigest: string, state: 'approved' | 'wrong', today: string): boolean {
    const line = this.view().lines.find((l) => l.id === id), entry = this.entries().find((e) => e.id === id);
    if (!line?.sound || !entry || line.scriptDigest !== scriptDigest || line.sound.digest !== soundDigest) return false;
    const m = this.sounds().find((x) => x.sound === soundDigest)!, file = this.#file(), marks = this.marks();
    const rest = file.recordings.filter((r) => r.id !== id);
    if (state === 'approved') {
      mkdirSync(join(this.speech, 'audio'), { recursive: true });
      copyFileSync(join(this.made, m.file), join(this.speech, 'audio', m.file));
      if (digest(join(this.speech, 'audio', m.file)) !== soundDigest) return false;
      const order = new Map(this.entries().map((e, i) => [e.id, i]));
      rest.push({ id, scriptDigest, file: m.file, soundDigest, approvedOn: today, model: m.model, speaker: m.speaker, pace: m.pace });
      rest.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
      delete marks[id];
    } else marks[id] = { state: 'wrong', sound: soundDigest };
    write(join(this.speech, 'recordings.json'), { ...file, recordings: rest });
    write(join(this.made, 'marks.json'), marks);
    const used = new Set(rest.map((r) => r.file));
    for (const f of existsSync(join(this.speech, 'audio')) ? readdirSync(join(this.speech, 'audio')) : []) if (f.endsWith('.mp3') && !used.has(f)) unlinkSync(join(this.speech, 'audio', f)); // the original stays in the made folder
    return true;
  }
}

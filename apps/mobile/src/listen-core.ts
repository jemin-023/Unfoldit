/**
 * What Listen does, step by step. It holds no text longer than the screen that opened it, never starts by itself, and goes on to the next
 * line only when the last one really ended and everything it rests on is still the same.
 */
import type { SpeechLanguage } from '@unfoldit/core';

export type Way = { kind: 'recording'; file: string; soundDigest: string } | { kind: 'phone'; text: string; language: SpeechLanguage };
export type Silent = 'not-spoken' | 'no-recording' | 'not-verified';
export interface HeardLine { id: string; shown: string; language: SpeechLanguage; way: Way | Silent }
/** `key` names the exact page, version, case and language. Another key is another thing to listen to. */
export interface Queue { key: string; lines: readonly HeardLine[]; still: (line: HeardLine) => boolean }
export interface Sound { play(after: number, way: Way, speed: number): number; silence(): void }
export interface SoundEvent { id: number; type: 'started' | 'finished' | 'stopped' | 'failed'; reason?: string | null }
/** `starting`: asked for, not heard yet. A line is marked only when it is heard. */
export type Listening = 'ready' | 'starting' | 'playing' | 'stopped' | 'failed' | 'ended';
export type Why = 'pause' | 'left' | 'changed' | 'lost' | null;

export class Listener {
  state: Listening = 'ready'; why: Why = null; index = 0; speed = 1; version = 0;
  queue: Queue | null = null;
  #id = 0; // 0: nothing of ours is playing
  readonly #sound: Sound; readonly #listeners = new Set<() => void>();
  constructor(sound: Sound) { this.#sound = sound; }
  subscribe(f: () => void) { this.#listeners.add(f); return () => { this.#listeners.delete(f); }; }
  #tell() { this.version++; for (const f of [...this.#listeners]) f(); }
  get line(): HeardLine | null { return this.queue?.lines[this.index] ?? null; }
  /** The line to mark on the screen: the one that is really heard. */
  get heard(): string | null { return this.state === 'playing' ? this.line?.id ?? null : null; }

  /** The same thing again changes nothing. Anything else ends the old sound at once, also one that is still being prepared. */
  open(q: Queue): void {
    if (this.queue?.key === q.key) { this.queue = q; if (this.index >= q.lines.length) { this.#end('stopped', 'changed'); this.index = 0; } return; }
    this.#quiet();
    this.queue = q; this.index = Math.max(0, q.lines.findIndex((l) => typeof l.way === 'object')); this.state = 'ready'; this.why = null; this.#tell();
  }
  close(key?: string): void {
    if (key !== undefined && this.queue?.key !== key) return;
    this.#quiet(); this.queue = null; this.index = 0; this.state = 'ready'; this.why = null; this.#tell();
  }
  #quiet() { this.#id = 0; this.#sound.silence(); }
  #end(state: Listening, why: Why) { this.#quiet(); this.state = state; this.why = why; this.#tell(); }

  /** Always from the start of the line. Android cannot pause a voice in the middle, and one rule for both is easier to know. */
  play(): void { if (this.state === 'ended') this.index = Math.max(0, this.#next(-1, 1)); this.#start(0); }
  pause(): void { if (this.#busy) this.#end('stopped', 'pause'); }
  get #busy() { return this.state === 'starting' || this.state === 'playing'; }
  next(): void { this.#step(1); }
  previous(): void { this.#step(-1); }
  setSpeed(x: number): void { if (x === this.speed) return; this.speed = x; if (this.#busy) this.#start(0); else this.#tell(); }
  /** Something the lines rest on changed, or the app is being left. */
  interrupt(why: 'left' | 'changed'): void { if (this.queue && this.#busy) this.#end('stopped', why); }

  #next(from: number, by: 1 | -1): number { const l = this.queue?.lines ?? []; for (let i = from + by; i >= 0 && i < l.length; i += by) if (typeof l[i]!.way === 'object') return i; return -1; }
  canStep(by: 1 | -1): boolean { return this.#next(this.index, by) >= 0; }
  #step(by: 1 | -1) { const to = this.#next(this.index, by); if (to < 0) return; const go = this.#busy; if (go) this.#quiet(); this.index = to; if (go) this.#start(0); else { this.state = 'ready'; this.why = null; this.#tell(); } }
  #start(after: number) {
    const l = this.line;
    if (!this.queue || !l || typeof l.way !== 'object') return;
    if (!this.queue.still(l)) return this.#end('stopped', 'changed');
    const id = this.#sound.play(after, l.way, this.speed);
    if (id <= 0) return this.#end(after ? 'stopped' : 'failed', after ? 'left' : null);
    this.#id = id; this.state = 'starting'; this.why = null; this.#tell();
  }

  /** From the phone. Whatever belongs to an older playback ID is dropped here as well. */
  event(e: SoundEvent): void {
    if (!this.#id || e.id !== this.#id) return;
    if (e.type === 'started') { if (this.state === 'starting') { this.state = 'playing'; this.#tell(); } return; }
    if (e.type === 'stopped') { this.#id = 0; this.state = 'stopped'; this.why = e.reason === 'left' || e.reason === 'locked' ? 'left' : 'lost'; return this.#tell(); }
    if (e.type === 'failed') return this.#end('failed', null);
    const to = this.#next(this.index, 1);
    if (to < 0) return this.#end('ended', null);
    this.index = to; this.#start(e.id);
  }
}

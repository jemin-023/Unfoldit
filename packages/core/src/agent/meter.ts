import contract from './contract.json' with { type: 'json' };
import type { StopReason, Usage } from './types.ts';

/** Time, money and the user's "stop" for one run. Time that waits for the user does not count. */
export class Meter {
  readonly usage: Usage = { in: 0, out: 0, paise: 0, cached: 0, milli: 0 };
  readonly #signal: AbortSignal;
  readonly #now: () => number;
  readonly #started: number;
  #waited = 0;

  constructor(signal: AbortSignal, now: () => number = Date.now) {
    this.#signal = signal;
    this.#now = now;
    this.#started = now();
  }

  add(call: Usage): void {
    this.usage.in += call.in;
    this.usage.out += call.out;
    this.usage.paise += call.paise;
    this.usage.cached! += call.cached ?? 0;
    this.usage.milli! += call.milli ?? call.paise * 1_000;
  }

  stop(): StopReason | null {
    if (this.#signal.aborted) return 'cancelled';
    if (this.#now() - this.#started - this.#waited >= contract.limits.run.seconds * 1_000) return 'time';
    return this.usage.milli! >= contract.limits.run.paise * 1_000 ? 'money' : null;
  }

  async waiting<T>(user: Promise<T>): Promise<T> {
    const from = this.#now();
    try { return await user; } finally { this.#waited += this.#now() - from; }
  }
}

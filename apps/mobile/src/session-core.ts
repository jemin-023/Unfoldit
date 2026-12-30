/** Opens, locks and unlocks the vault. Every lock starts a new session, and nothing from an older one can show or write anything. */
import { StoreError, type NewCase, type Vault } from '@unfoldit/store';
import type { Answer, KeyFailure, VaultStatus } from '../modules/vault/src/index.ts';

export interface Keys {
  status(): Promise<Answer<VaultStatus>>; create(): Promise<Answer<string>>; openDevice(): Promise<Answer<string>>; openLocked(): Promise<Answer<string>>; openRecovery(code: string): Promise<Answer<string>>;
  turnLockOn(): Promise<Answer<string>>; newCode(): Promise<Answer<string>>; confirmCode(code: string): Promise<Answer<null>>; turnLockOff(): Promise<Answer<null>>; forget(): Promise<Answer<null>>; destroy(): Promise<Answer<null>>;
}
export interface Files { exists(): boolean; open(key: string): Promise<Vault>; remove(): Promise<void> }
export type Broken = 'damaged' | 'missing' | 'newer' | 'cipher' | 'key';
export type Phase =
  | { at: 'starting' } | { at: 'locked'; problem: KeyFailure | null } | { at: 'broken'; why: Broken }
  /** `mustProtect`: opened with the recovery code, so the lock has to be set up again, or given up, before anything else. */
  | { at: 'open'; vault: Vault; mustProtect: boolean };

export class Session {
  phase: Phase = { at: 'starting' };
  /** Goes up on every lock, unlock and reset. */
  generation = 0;
  /** Goes up on every change that a screen may want to draw. */
  version = 0;
  status: VaultStatus = { exists: false, slots: [], screenLock: false, lockSupported: false };
  graceSeconds = 0;
  #left: number | null = null;
  #asking = false;
  #away = false;
  #closing: Promise<unknown> = Promise.resolve();
  #starting: Promise<void> | null = null;
  readonly #listeners = new Set<() => void>();
  readonly #beforeLeaving = new Set<(vault: Vault) => Promise<unknown>>();
  readonly #keys: Keys; readonly #files: Files; readonly #elapsed: () => number;
  /** Called whenever the vault closes, so that the native side forgets the file key too. */
  onClosed: () => void = () => undefined;
  constructor(keys: Keys, files: Files, elapsed: () => number) { this.#keys = keys; this.#files = files; this.#elapsed = elapsed; }

  get lockOn() { return this.status.slots.includes('locked'); }
  subscribe(f: () => void) { this.#listeners.add(f); return () => { this.#listeners.delete(f); }; }
  /** Unfinished text gets one chance to be saved before the vault closes. */
  beforeLeaving(f: (vault: Vault) => Promise<unknown>) { this.#beforeLeaving.add(f); return () => { this.#beforeLeaving.delete(f); }; }
  #tell() { this.version++; for (const f of [...this.#listeners]) f(); }
  #show(phase: Phase) { this.generation++; this.phase = phase; this.#tell(); }
  async #refresh() { const s = await this.#keys.status(); if (s.ok) this.status = s.value; return s; }

  /**
   * Runs again whenever Android makes the screen again (a new font size, for example) while this code keeps running. An open vault is
   * not opened a second time: two connections would block each other. With the lock on it is locked, as on every other return.
   */
  start(): Promise<void> { return (this.#starting ??= this.#start().finally(() => { this.#starting = null; })); }
  async #start(): Promise<void> {
    if (this.phase.at === 'open') { this.lock(); return; }
    const s = await this.#refresh();
    if (!s.ok) return this.#show({ at: 'broken', why: 'damaged' });
    // One part without the other is never repaired by quietly starting over.
    if (s.value.exists !== this.#files.exists()) return this.#show({ at: 'broken', why: 'missing' });
    if (this.lockOn) return this.#show({ at: 'locked', problem: null });
    const key = await (s.value.exists ? this.#keys.openDevice() : this.#keys.create());
    if (!key.ok) return this.#show({ at: 'broken', why: key.failure === 'key-destroyed' ? 'key' : 'damaged' });
    await this.#refresh();
    await this.#open(key.value, this.generation, false);
  }

  async #open(key: string, generation: number, mustProtect: boolean): Promise<void> {
    await this.#closing; // an older session may still be finishing its last transaction
    let vault: Vault;
    try {
      vault = await this.#files.open(key);
      this.graceSeconds = Number((await vault.settings())['grace'] ?? 0) || 0;
    } catch (e) {
      const why = e instanceof StoreError ? { 'newer-database': 'newer', 'no-cipher': 'cipher' }[e.reason as string] as Broken | undefined : undefined;
      return this.#show({ at: 'broken', why: why ?? 'damaged' });
    }
    if (generation !== this.generation) { if (this.phase.at !== 'open') this.onClosed(); await vault.close(); return; } // locked again while it was opening
    this.#left = null;
    this.#show({ at: 'open', vault, mustProtect });
  }

  /** Work for the current session only. If the app locked in the meantime, the result is dropped. */
  async run<T>(work: (vault: Vault) => Promise<T>): Promise<T> {
    const { generation, phase } = this;
    if (phase.at !== 'open') throw new StoreError('closed');
    const result = await work(phase.vault);
    if (generation !== this.generation) throw new StoreError('closed');
    return result;
  }

  async unlock(): Promise<void> {
    if (this.phase.at !== 'locked' || this.#asking) return;
    const generation = this.generation, key = await this.#ask(() => this.#keys.openLocked());
    if (generation !== this.generation) return;
    if (key.ok) await this.#open(key.value, generation, false); else this.#show({ at: 'locked', problem: key.failure });
  }
  async recover(code: string): Promise<void> {
    if (this.phase.at !== 'locked') return;
    const generation = this.generation, key = await this.#keys.openRecovery(code);
    if (generation !== this.generation) return;
    if (key.ok) await this.#open(key.value, generation, true); else this.#show({ at: 'locked', problem: key.failure });
  }

  /** Closes the vault. Shows the locked screen at once, without waiting for the database. */
  lock(): void {
    if (!this.lockOn || this.phase.at !== 'open') return;
    const { vault } = this.phase, last = Promise.allSettled([...this.#beforeLeaving].map((f) => f(vault)));
    this.#closing = last.then(() => vault.close()).catch(() => undefined);
    void this.#keys.forget();
    this.onClosed();
    this.#show({ at: 'locked', problem: null });
  }
  /** The app went to the background. */
  leave(): void {
    this.#away = true;
    if (this.#asking) return; // Android's own unlock window may be what is in front
    this.#left ??= this.#elapsed();
    if (this.lockOn && this.graceSeconds === 0) this.lock();
    else if (this.phase.at === 'open') for (const f of [...this.#beforeLeaving]) void f(this.phase.vault).catch(() => undefined);
  }
  /** The app is in front again. Called before anything private is drawn. */
  comeBack(): void {
    this.#away = false;
    const left = this.#left; this.#left = null;
    if (left !== null && this.lockOn && this.#elapsed() - left >= this.graceSeconds * 1000) this.lock();
  }

  async #ask<T>(work: () => Promise<Answer<T>>): Promise<Answer<T>> {
    this.#asking = true;
    try { return await work(); } finally {
      this.#asking = false;
      // The phone may still be closing its window. If the app stays away after that, the user really left.
      if (this.#away) setTimeout(() => { if (this.#away) this.leave(); }, 1500);
    }
  }

  // Changing the lock

  /** Gives a code to write down. The lock is on only after `confirmCode`. */
  prepareLock() { return this.#keys.turnLockOn(); }
  prepareCode() { return this.#ask(() => this.#keys.newCode()); }
  async confirmCode(code: string): Promise<Answer<null>> {
    const { generation } = this, r = await this.#ask(() => this.#keys.confirmCode(code));
    await this.#refresh();
    if (r.ok && generation === this.generation && this.phase.at === 'open') this.phase = { ...this.phase, mustProtect: false };
    this.#tell();
    return r;
  }
  async turnLockOff(): Promise<Answer<null>> {
    const { generation } = this, r = await this.#ask(() => this.#keys.turnLockOff());
    await this.#refresh();
    if (r.ok && generation === this.generation && this.phase.at === 'open') this.phase = { ...this.phase, mustProtect: false };
    this.#tell();
    return r;
  }
  /** Leaves an unfinished set-up. After a recovery the key is still needed to protect the vault again. */
  dropCode() { return this.phase.at === 'open' && this.phase.mustProtect ? Promise.resolve() : this.#keys.forget(); }
  async setGrace(seconds: number): Promise<void> { await this.run((v) => v.set('grace', String(seconds))); this.graceSeconds = seconds; this.#tell(); }

  /** Only after the user asked for it twice. */
  async deleteEverything(): Promise<void> {
    if (this.phase.at === 'open') { const { vault } = this.phase; this.#show({ at: 'starting' }); await vault.close().catch(() => undefined); } else this.#show({ at: 'starting' });
    this.onClosed();
    await this.#closing;
    await this.#files.remove();
    await this.#keys.destroy();
    this.graceSeconds = 0;
    await this.start();
  }
}

/** Saves a new case, unless it is cancelled before or while it is being written. Then nothing of it is left. */
export async function createUnlessCancelled(session: Session, made: NewCase, cancelled: () => boolean): Promise<'saved' | 'cancelled' | 'gone'> {
  if (cancelled()) return 'cancelled';
  const r = await session.run((v) => v.createCase(made));
  if (!r.ok) return 'gone';
  if (!cancelled()) return 'saved';
  await session.run((v) => v.deleteCase(made.id));
  return 'cancelled';
}

/** An unfinished text. It is kept only if the user agreed, and a cancelled one is never written again. */
export class Draft {
  text = '';
  readonly id: string;
  keep: boolean;
  #over = false;
  constructor(id: string, keep: boolean) { this.id = id; this.keep = keep; }
  get over() { return this.#over; }
  async save(vault: Vault): Promise<void> { if (this.keep && !this.#over && this.text) await vault.stage(this.id, { text: this.text }); }
  /** What is already queued runs first, and is then removed. */
  async cancel(vault: Vault): Promise<void> { this.#over = true; this.text = ''; await vault.cancelStaged(this.id); }
  /** Became a case. */
  finish() { this.#over = true; this.text = ''; }
}

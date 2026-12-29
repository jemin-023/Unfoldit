import { NativeModule, requireNativeModule } from 'expo';

export type Slot = 'device' | 'locked' | 'recovery';
export type KeyFailure = 'cancelled' | 'key-destroyed' | 'wrong-code' | 'unavailable' | 'invalid-state';
export type Answer<T> = { ok: true; value: T } | { ok: false; failure: KeyFailure };
export interface VaultStatus { exists: boolean; slots: Slot[]; screenLock: boolean; lockSupported: boolean }

declare class VaultModule extends NativeModule<{ onDeviceLocked: () => void }> {
  status(): Promise<Answer<VaultStatus>>;
  /** These four give the database key. */
  create(): Promise<Answer<string>>;
  openDevice(): Promise<Answer<string>>;
  openLocked(): Promise<Answer<string>>;
  openRecovery(code: string): Promise<Answer<string>>;
  /** Gives the code to write down. The lock is on only after `confirmCode`. */
  turnLockOn(): Promise<Answer<string>>;
  newCode(): Promise<Answer<string>>;
  confirmCode(fullCode: string): Promise<Answer<null>>;
  turnLockOff(): Promise<Answer<null>>;
  /** Drops an unfinished set-up, and the key kept after a recovery. */
  forget(): Promise<Answer<null>>;
  /** Only for "Delete everything". */
  destroy(): Promise<Answer<null>>;
  promptWords(title: string, detail: string): void;
  secureScreen(on: boolean): void;
  elapsed(): number;
  freeBytes(): number;
  selfTest(): Promise<Record<string, string>>;
  useTrial(on: boolean): void;
  lastUnlock(): 'none' | 'biometric' | 'credential';
  removeLockedKey(): Promise<Answer<null>>;
}
export default requireNativeModule<VaultModule>('Vault');

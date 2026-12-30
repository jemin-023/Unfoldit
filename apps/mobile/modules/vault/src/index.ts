import { NativeModule, requireNativeModule } from 'expo';

export type Slot = 'device' | 'locked' | 'recovery';
export type KeyFailure = 'cancelled' | 'key-destroyed' | 'wrong-code' | 'unavailable' | 'invalid-state';
export type Answer<T> = { ok: true; value: T } | { ok: false; failure: KeyFailure };
export interface VaultStatus { exists: boolean; slots: Slot[]; screenLock: boolean; lockSupported: boolean }

export interface SoundEvent { id: number; type: 'started' | 'finished' | 'stopped' | 'failed'; reason?: string | null }
export interface VoiceApproval { language: string; voice: string; versionCode: number; signer: string; phone: string }
export type VoiceState = 'approved' | 'unapproved' | 'no-voice';
export interface VoiceFacts { app: string; versionCode: number; versionName: string; phone: string; apps: string[]; signers: string[]; voices: { name: string; language: string; network: boolean; installed: boolean; quality: number }[] }

declare class VaultModule extends NativeModule<{ onDeviceLocked: () => void; onSound: (e: SoundEvent) => void; onInbox: () => void; onNoticeTapped: () => void; onReminderTapped: () => void }> {
  /** Each gives the playback ID, or -1. `after` is the line that just finished, or 0 for a press of a button. */
  playRecording(after: number, file: string, sha256: string, speed: number): number;
  playPhone(after: number, text: string, approval: VoiceApproval, speed: number): number;
  silence(): void;
  voiceStates(approvals: readonly VoiceApproval[]): Promise<Partial<Record<'en' | 'hi', VoiceState>>>;
  openVoiceSettings(): boolean;
  /** Self-test app only, with made-up text. */
  voiceFacts(): Promise<VoiceFacts>;
  voiceTrial(text: string, voice: string): number;
  /** Everything a private line goes through, with a made-up line. */
  voiceChecked(text: string, approval: VoiceApproval): number;
  /** A second, silent speech app that is only in the self-test build. */
  voiceOther(on: boolean): void;
  voiceOtherHeard(): number;
  voiceOtherTalk(text: string): Promise<string>;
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
  /** Self-test app only. Copies a made-up database to where the PC can fetch it. */
  exportDatabase(name: string): Promise<string>;
  /** Self-test app only: received and sent bytes, and one empty request that must show up in them. */
  traffic(): [received: number, sent: number];
  trafficControl(): Promise<number>;
  /** Drops an unfinished set-up, and the key kept after a recovery. */
  forget(): Promise<Answer<null>>;
  /** Only for "Delete everything". */
  destroy(): Promise<Answer<null>>;
  promptWords(title: string, detail: string): void;
  secureScreen(on: boolean): void;
  uncover(): void;
  elapsed(): number;
  freeBytes(): number;
  renderPage(asset: string, page: number, width: number, covers: number[][]): Promise<{ data: string; width: number; height: number }>;
  databaseBytes(name: string): number;
  /** The one public request. Only four kinds of path are accepted, and the address is fixed when the app is built. */
  publicGet(path: string): Promise<string>;
  /** Whether the text was signed with one of the public keys inside the app. */
  verifyFeed(key: string, text: string, signature: string): Promise<boolean>;
  digestText(text: string): Promise<{ sha256: string; bytes: number }>;
  digestBytes(bytes: Uint8Array): Promise<string>;
  digestAsset(asset: string): Promise<string>;
  /** Android's own window for a new file. False when it was cancelled. */
  choosePlace(name: string, type: string): Promise<boolean>;
  writeCopy(text: string): Promise<'verified' | 'unverified' | 'failed' | 'no-place'>;
  /** Like `writeCopy`, for a file. */
  writeFile(bytes: Uint8Array): Promise<'verified' | 'unverified' | 'failed' | 'no-place'>;
  dropPlace(): Promise<void>;
  /** Checks while the app is closed, about every six hours. List names and settings only: nothing here can take a case, a source or a key. */
  scheduleChecks(o: { on: boolean; unmeteredOnly: boolean; bundles: string[]; words: string }): void;
  checks(): { decided: boolean; on: boolean; unmeteredOnly: boolean; bundles: string[]; announced: number; push: boolean };
  listenTo(bundles: string[]): void;
  checkSoon(delaySeconds: number): void;
  /** Public path and body, exactly what the server sent. */
  readInbox(bundle: string): Promise<Record<string, string> | null>;
  clearInbox(bundle: string): Promise<void>;
  /** What the next background check compares with. */
  noteKept(bundle: string, seq: number, made: string, revoked: string[]): void;
  lastLook(): Look | null;
  forgetChecks(): void;
  noticeState(): NoticeState;
  askNotice(): Promise<NoticeState>;
  noticeTapped(): boolean;
  openAppSettings(): boolean;
  /** Replaces all reminders. Only a random ID and a time each: nothing here can name a case. */
  setReminders(list: { id: string; at: string; notAfter: number | null }[], words: string): void;
  reminderState(): { count: number; next: string | null; lastShown: string | null };
  reminderTapped(): boolean;
  /** The user's own apps. Nothing is sent, dialled or saved by us. `assets`: IDs of packed public notices. */
  openEmail(to: string, subject: string, body: string, assets: string[]): 'opened' | 'no-app';
  openDialler(number: string): 'opened' | 'no-app';
  /** The calendar app's "new event" screen for one whole day. */
  openCalendar(title: string, date: string, note: string): 'opened' | 'no-app';
  selfTest(): Promise<Record<string, string>>;
  useTrial(on: boolean): void;
  lastUnlock(): 'none' | 'biometric' | 'credential';
  removeLockedKey(): Promise<Answer<null>>;
}
export type NoticeState = 'allowed' | 'not-asked' | 'refused';
export interface Look { at: string; result: 'new' | 'nothing-new' | 'unable' | 'refused' }
export default requireNativeModule<VaultModule>('Vault');

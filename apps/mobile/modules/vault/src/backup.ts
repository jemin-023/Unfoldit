/** The native side of a backup: its key, its requests and the user's files. Neither the key nor the token of this phone ever comes to JavaScript. */
import { NativeModule, requireNativeModule } from 'expo';
import type { BackupTools, Kind } from '../../../src/backup-core';

export interface Storage { cases: number; originals: number; sources: number; temporary: number; free: number }
declare class BackupModule extends NativeModule {
  on(): boolean;
  prepare(): Promise<string>;
  confirm(code: string): Promise<{ auth: string; envelope: string } | null>;
  signIn(code: string): Promise<string | null>;
  recover(code: string, envelope: string): Promise<boolean>;
  proves(code: string, envelope: string): Promise<boolean>;
  keep(token: string): Promise<void>;
  seal(kind: Kind, name: string, bytes: Uint8Array): Promise<{ bytes: Uint8Array; sha256: string }>;
  open(kind: Kind, name: string, bytes: Uint8Array): Promise<{ bytes: Uint8Array | null }>;
  token(id: string): Promise<string>;
  /** Leaves an unfinished set-up. */
  drop(): void;
  forget(): Promise<void>;
  callText(method: string, path: string, body: string | null, auth: string | null): Promise<{ status: number; body: Uint8Array }>;
  callBytes(path: string, body: Uint8Array): Promise<{ status: number; body: Uint8Array }>;
  readFile(id: string): Promise<Uint8Array>;
  writeFile(id: string, bytes: Uint8Array): Promise<void>;
  phoneName(): string;
  storage(): Storage;
}
const native = requireNativeModule<BackupModule>('Backup');
export default native;
export const keys: BackupTools['keys'] = {
  on: () => native.on(), prepare: () => native.prepare(), confirm: (c) => native.confirm(c), signIn: (c) => native.signIn(c), recover: (c, e) => native.recover(c, e), proves: (c, e) => native.proves(c, e), keep: (t) => native.keep(t),
  seal: (kind, name, bytes) => native.seal(kind, name, bytes), open: async (kind, name, bytes) => (await native.open(kind, name, bytes)).bytes, token: (id) => native.token(id), forget: () => native.forget(),
};

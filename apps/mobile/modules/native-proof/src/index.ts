import type { GridRegion, Moment } from '@unfoldit/core';
import { NativeModule, requireNativeModule } from 'expo';

export interface AppIdentity { appId: string; buildId: string; versionCode: number; apkSha256: string; splitApks: number }
export interface RenderedPage { sha256: string; page: number; uri: string; width: number; height: number; grids: Record<string, number[]> }
export interface Share { id: string; cold: boolean; process: string; sha256: string; state: 'received' | 'accepted' | 'cancelled' | 'expired' | 'failed'; gone?: boolean }

declare class NativeProof extends NativeModule<{ onShare: () => void }> {
  appIdentity(): Promise<AppIdentity>;
  now(): Moment;
  airplaneMode(): boolean;
  renderPage(asset: string, page: number, width: number, regions: GridRegion[]): Promise<RenderedPage>;
  findInFiles(prefix: string, text: string): Promise<{ files: string[]; bytes: number; found: boolean }>;
  /** Self-test app only. Searches everything the app has stored, and a planted control. */
  scanPrivateFiles(text: string): Promise<{ files: number; unreadable: number; found: string[]; control: boolean }>;
  writePlainFile(path: string, text: string): Promise<void>;
  deleteFile(path: string): Promise<boolean>;
  shares(): string;
  decideShare(id: string, keepResult: boolean): Promise<void>;
  trials(): string;
  startTrial(kind: 'background' | 'process-death' | 'force-stop', settings: 'default' | 'changed'): Promise<string>;
  voices(): Promise<{ name: string; language: string }[]>;
  speak(text: string, voice: string): Promise<'completed' | 'failed'>;
  saveReport(name: string, json: string): Promise<boolean>;
}
export default requireNativeModule<NativeProof>('NativeProof');

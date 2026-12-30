/** Bringing papers in. The file key, the files and the decoded pages stay in native code; only IDs, numbers and words come through here. */
import type { PageBox, PageTransform, RawPage } from '@unfoldit/core';
import type { CaptureToken, StoredFile } from '@unfoldit/store';
import { NativeModule, requireNativeModule, requireNativeView } from 'expo';
import type { ComponentType, Ref } from 'react';
import type { ViewProps } from 'react-native';

export type Refused = 'too-large' | 'too-many-pages' | 'type' | 'damaged' | 'password' | 'needs-android-11' | 'low-space' | 'unreadable' | 'queue-full' | 'not-text';
/** A file that is sealed on disk. Its row in the vault is written by JavaScript: `beginFile` before, `fileReady` after. */
export type Sealed = { ok: true; file: StoredFile; pages: number } | { ok: false; why: Refused | 'cancelled' };
export interface NativeResources { freeBytes: number; heat: 'normal' | 'warm' | 'severe'; battery: number; charging: boolean; saver: boolean; memoryLow: boolean }

declare class CaptureModule extends NativeModule<{ onShare: () => void }> {
  /** Android's own window for one PDF or picture. The choice waits in memory until `seal`. Null when cancelled. */
  pickFile(): Promise<{ picked: string } | null>;
  /** Android's photo picker, up to `max` pictures, in the order chosen. */
  pickPhotos(max: number): Promise<{ picked: string }[]>;
  /** Checks and seals what was picked, taken or shared, under the given random file ID. */
  seal(picked: string, fileId: string): Promise<Sealed>;
  /** Lets go of something picked, taken or shared without keeping it. */
  letGo(picked: string): Promise<void>;
  /** What other apps have shared, oldest first. While locked, ask only for its length. */
  shares(): { picked: string; kind: 'pdf' | 'image' | 'text'; bytes: number }[];
  /** True once after a start, if a share was lost because the app was closed before it was opened. */
  shareLost(): boolean;
  /** The words of a shared text: strict UTF-8, at most 20,000 characters. */
  shareText(picked: string): Promise<{ ok: true; text: string } | { ok: false; why: Refused }>;
  /** One page, in the reader process that has no network. Numbers pages from 1. */
  recognise(fileId: string, page: number, token: CaptureToken, transform: PageTransform): Promise<RawPage>;
  /** Draws a page upright and cropped, and seals that picture as a file of its own. */
  renderKept(fileId: string, page: number, transform: PageTransform, asId: string, pageId: string): Promise<StoredFile>;
  resources(): NativeResources;
  /** Deletes sealed files. Gives the IDs that are really gone. */
  removeFiles(ids: string[]): Promise<string[]>;
  /** The vault has closed: forget the file key, stop reading and the camera. */
  closeFiles(): void;
  destroyFiles(): Promise<void>;
  cameraAllowed(): Promise<'yes' | 'no' | 'never'>;
  askCamera(): Promise<'yes' | 'no' | 'never'>;
}
export default requireNativeModule<CaptureModule>('Capture');

/** A private page, drawn natively. `marks` are boxes in the upright original. Fits its width; its height follows from the page. */
export const SealedPage = requireNativeView('Capture', 'SealedPage') as ComponentType<ViewProps & {
  fileId: string; page: number; transform: PageTransform; marks: readonly PageBox[]; zoom: number;
  onDrawn?: (e: { nativeEvent: { width: number; height: number } }) => void; onFailed?: (e: { nativeEvent: { why: string } }) => void;
}>;
export interface CameraRef { take(): Promise<{ picked: string } | null> }
export type CameraHint = 'hold-still' | 'more-light' | 'glare' | 'closer' | 'ready';
export const CameraPane = requireNativeView('Capture', 'CameraPane') as ComponentType<ViewProps & { torch: boolean; onHint?: (e: { nativeEvent: { hint: CameraHint } }) => void; ref?: Ref<CameraRef> }>;

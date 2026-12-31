/** Bringing papers in. The file key, the files and the decoded pages stay in native code; only IDs, numbers and words come through here. */
import type { PageBox, PageTransform, RawPage } from '@unfoldit/core';
import type { CaptureToken, StoredFile } from '@unfoldit/store';
import { NativeModule, requireNativeModule, requireNativeView } from 'expo';
import { createElement, type ComponentType, type Ref } from 'react';
import type { ViewProps } from 'react-native';

export type Refused = 'too-large' | 'too-many-pages' | 'type' | 'damaged' | 'password' | 'needs-android-11' | 'low-space' | 'unreadable' | 'queue-full' | 'not-text';
/** A file that is sealed on disk. Its row in the vault is written by JavaScript: `beginFile` before, `fileReady` after. */
export type Sealed = { ok: true; file: StoredFile; pages: number } | { ok: false; why: Refused | 'cancelled' };
export interface NativeResources { freeBytes: number; heat: 'normal' | 'warm' | 'severe'; battery: number; charging: boolean; saver: boolean; memoryLow: boolean }

/** What Android's own window gave. A closed app or a lock does not lose it: it waits with the shares until it is sealed or let go. */
export interface Picked { picked: string[]; refused: Refused | null }
export interface Waiting { picked: string; kind: 'pdf' | 'image' | 'text'; mime: string; bytes: number }

type Corners = number[] | null;
type Permission = { granted: boolean; canAskAgain: boolean };
declare class CaptureModule extends NativeModule<{ onShare: () => void; onSoundOver: () => void }> {
  pick(photos: boolean, max: number): Promise<Picked | null>;
  seal(picked: string, fileId: string): Promise<Sealed>;
  letGo(picked: string): Promise<void>;
  shares(): Waiting[];
  shareLost(): boolean;
  shareRefused(): Refused | null;
  shareText(picked: string): Promise<{ ok: true; text: string } | { ok: false; why: Refused }>;
  recogniseText(fileId: string, page: number, turn: number, corners: Corners): Promise<string>;
  renderKept(fileId: string, page: number, turn: number, corners: Corners, asId: string, pageId: string): Promise<StoredFile>;
  pagePicture(fileId: string, page: number, turn: number, corners: Corners): Promise<string>;
  micState(): Promise<Permission>;
  micAsk(): Promise<Permission>;
  micStart(): Promise<boolean>;
  micStop(): Promise<string | null>;
  micCancel(): Promise<void>;
  playSound(sound: string): Promise<void>;
  stopSound(): void;
  resources(): NativeResources;
  removeFiles(ids: string[]): Promise<string[]>;
  closeFiles(): void;
  destroyFiles(): Promise<void>;
  cameraState(): Promise<Permission>;
  cameraAsk(): Promise<Permission>;
  readerCheck(asset: string): Promise<string>;
}
const native = requireNativeModule<CaptureModule>('Capture');
const flat = (t: PageTransform): Corners => t.corners ? t.corners.flatMap((c) => [...c]) : null;
const allowed = (p: Permission) => p.granted ? 'yes' as const : p.canAskAgain ? 'no' as const : 'never' as const;

/** Self-test app only. */
export const readerCheck = (asset: string) => native.readerCheck(asset);

const capture = {
  /** Android's own window for one PDF or picture. */
  pickFile: () => native.pick(false, 1),
  /** Android's photo picker, in the order chosen. */
  pickPhotos: (max: number) => native.pick(true, max),
  /** Checks what was picked, taken or shared, and keeps it under the given random file ID. Its row in the vault is written before and after by JavaScript. */
  seal: (picked: string, fileId: string) => native.seal(picked, fileId),
  letGo: (picked: string) => native.letGo(picked),
  /** What waits outside a draft, oldest first. While locked, use only its length. */
  shares: () => native.shares(),
  /** True once after a start, if something that waited was lost because the app was closed. */
  shareLost: () => native.shareLost(),
  /** Why the last share was not taken, told once. */
  shareRefused: () => native.shareRefused(),
  onShare: (f: () => void) => native.addListener('onShare', f),
  /** The words of a shared text: strict UTF-8, at most 20,000 characters. */
  shareText: (picked: string) => native.shareText(picked),
  /** One page, in the reader process that has no network. Numbers pages from 1. */
  recognise: async (fileId: string, page: number, token: CaptureToken, transform: PageTransform): Promise<RawPage> =>
    ({ ...JSON.parse(await native.recogniseText(fileId, page, transform.turn, flat(transform))) as Omit<RawPage, 'pageId' | 'reading' | 'transform'>, pageId: token.pageId, reading: token.reading, transform }),
  /** Draws a page upright and cropped, and seals that picture as a file of its own. */
  renderKept: (fileId: string, page: number, t: PageTransform, asId: string, pageId: string) => native.renderKept(fileId, page, t.turn, flat(t), asId, pageId),
  /** Base64 of one page as JPEG. Only for a reading that the user said yes to. */
  pagePicture: (fileId: string, page: number, t: PageTransform) => native.pagePicture(fileId, page, t.turn, flat(t)),
  micAllowed: async () => { const now = allowed(await native.micState()); return now === 'yes' ? now : allowed(await native.micAsk()); },
  micStart: () => native.micStart(),
  micStop: () => native.micStop(),
  micCancel: () => native.micCancel(),
  playSound: (sound: string) => native.playSound(sound),
  stopSound: () => native.stopSound(),
  onSoundOver: (f: () => void) => native.addListener('onSoundOver', f),
  resources: () => native.resources(),
  /** Gives the IDs that are really gone. */
  removeFiles: (ids: string[]) => native.removeFiles(ids),
  /** The vault has closed: forget the file key and end the reader. */
  closeFiles: () => native.closeFiles(),
  destroyFiles: () => native.destroyFiles(),
  cameraAllowed: async () => allowed(await native.cameraState()),
  askCamera: async () => allowed(await native.cameraAsk()),
};
export default capture;

interface PageProps extends ViewProps {
  fileId: string; page: number; transform: PageTransform; marks: readonly PageBox[];
  onDrawn?: (e: { nativeEvent: { width: number; height: number } }) => void; onFailed?: (e: { nativeEvent: { why: string } }) => void;
}
const NativePage = requireNativeView('Capture', 'SealedPage') as ComponentType<Omit<PageProps, 'transform'> & { turn: number; corners: Corners }>;
/** A private page, drawn natively. It fills its width; `onDrawn` tells the shape. `marks` are places on the whole upright page. */
export const SealedPage = ({ transform, ...rest }: PageProps) => createElement(NativePage, { ...rest, turn: transform.turn, corners: flat(transform) });
export interface CameraRef { take(): Promise<{ picked: string } | null> }
export type CameraHint = 'hold-still' | 'more-light' | 'glare' | 'closer' | 'ready';
export const CameraPane = requireNativeView('Capture', 'CameraPane') as ComponentType<ViewProps & { torch: boolean; onHint?: (e: { nativeEvent: { hint: CameraHint } }) => void; ref?: Ref<CameraRef> }>;

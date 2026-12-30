import { NativeModule, requireNativeModule } from 'expo';

export type OfficeFailure = 'too-large' | 'password' | 'old-format' | 'wrong-kind' | 'damaged' | 'unreadable' | 'empty';
export type OfficeAnswer<T> = { ok: true; value: T } | { ok: false; failure: OfficeFailure };
declare class OfficeModule extends NativeModule {
  /** Android's own window for choosing a file. False when it was closed without one. */
  pick(): Promise<boolean>;
  /** A file was chosen, but not read yet. The app may have locked in between. */
  waiting(): boolean;
  chosenName(): string;
  take(): Promise<OfficeAnswer<Uint8Array>>;
  drop(): void;
  /** Every name in the file, and its XML parts. In memory only, with limits. */
  unpack(bytes: Uint8Array): Promise<OfficeAnswer<{ names: string[]; xml: Record<string, string> }>>;
  repack(bytes: Uint8Array, xml: Record<string, string>): Promise<OfficeAnswer<Uint8Array>>;
}
export default requireNativeModule<OfficeModule>('Office');

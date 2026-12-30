import { requireNativeModule } from 'expo';

/** Bringing pages in. Today only the Task 1 trial, which exists in the self-test app and answers with JSON text. */
declare class CaptureModule {
  trial(op: string, arg: string): Promise<string>;
}
export default requireNativeModule<CaptureModule>('Capture');

# Phase 5 sign-off (in progress): Task 1, proofs on the phone

**Status: not signed off. Task 1 is only partly proven.** Phone: vivo V2437, Android 16, arm64, 30 December 2026. Self-test app only, with public and made-up pages only. Hackathon scope: short runs, no long idles.

## What was proven
| Proof | Result |
|---|---|
| `ReaderService` with `isolatedProcess="true"`, `exported="false"`, process `:reader` starts | **Passed.** The phone lists it as user `u0_i9135`, process `com.unfoldit.app.selftest:reader:com.unfoldit.vault.reader.ReaderService` |
| Drawing a PDF page and measuring it inside the reader | **Passed.** A 2,000 x 2,895 page came back with sharpness, glare, dark and tiles. The reader's total memory was about 15 MB when idle |
| PDF handed over as a `memfd` descriptor (`Os.memfd_create`, sealed) | **Passed for the 15 December notice** (it was drawn in the reader). **Needs Android 14** from Java. Android 11 to 13 need a small native call (NDK is installed). The 25 MB case was not run |
| ML Kit started inside the reader with `MlKit.initialize` | **Failed.** Reading then threw `java.lang.NullPointerException: Attempt to read from field 'rj5 ti5.a' on a null object reference in method 'com.google.mlkit.vision.text.internal.zzn fz4.c(hp3)'` (names are from the shrunk build). Likely cause, not proven: its parts are found through the package manager, which an isolated process cannot read |
| ML Kit started by naming its three parts by hand (`MlKitContext.initializeIfNeeded(ctx, [CommonComponentRegistrar, VisionCommonRegistrar, TextRegistrar])`) | Start-up **returned** ("started": true). **A page reading then hung**: no answer came back, and not even the 45 s time-out of the reader answered. **OCR in the isolated process is not shown to work** |

## Not proven or not tested
- Reading any page by ML Kit (English or Hindi) offline: **not shown.** So no OCR JSON was saved for the DU notices or the Hindi page, and **the three "OCR offline" results are open**.
- Controls inside the reader (socket, app folder, key store) failing while they succeed in the main process: **code written, not run.**
- Hidden text (`getTextContents`, whether `getBounds` is filled): code written, **not run.**
- 25 MB PDF, memory with 12 pages, a tall page and a 100-million-pixel photo, camera picture into memory: code written, **not run.**
- Traffic series (baseline, 10 OCR runs, idle, control request): **not run.** The 10-minute idles, relaunch, reconnect and "one night later": **not tested.**
- Tesseract was not tried.
- Two separate statements, both **open**: "the OCR process has no network" is by design of an isolated process but its controls were not run; "no traffic was seen" was not measured.

## Things found that matter
- This phone shows **no log lines** from the app (`logcat` is empty for it), so results are written to `/sdcard/Android/data/com.unfoldit.app.selftest/files/trial/<op>.json` and fetched with `adb`.
- The manifest now declares `CAMERA`; `scripts/apk-rules.ts` allows it. The merged manifest also gained ML Kit's discovery service, init provider, Google's upload service, job and alarm receiver, and CameraX's service. The init provider and the upload backend are removed in `modules/vault/android/src/main/AndroidManifest.xml` (second lock only).
- The self-test APK grew from 29 MB to 43 MB.
- The per-app network block (`cmd connectivity set-chain3-enabled`, `set-package-networking-enabled`) was undone and checked: chain3 is disabled again (it was disabled before) and the app is allowed.
- The trial screen (`apps/mobile/src/selftest/reader-trial.tsx`) stays in the self-test app for now.

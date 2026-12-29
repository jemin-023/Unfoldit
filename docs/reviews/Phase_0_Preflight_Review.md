# UnfoldIt Phase 0 — preflight review

**Decision — keep the scope. Amend the acceptance tests below before running the build.** This is a review of the submitted brief against revision 2.1 and repository commit `05c1b09`. No cleanup, installation, credential creation, phone test or Git operation that changes repository state was performed. The plan describes potential future permissions. It is not a record of approval.

## Local checks

| Check | Observed result |
| --- | --- |
| Archive integrity | All 336 entries in `UnfoldIt_Final/Source_hashes.csv` matched their current file contents. Keep the existing `UnfoldIt_Final/Sources/** -text` rule. |
| Git handoff | All three prior Markdown reviews are untracked. The two submitted plans are external attachments. A clone alone omits all five. The original repository has no local `phase-00` branch. |
| Storage | Approximately 0.49 GiB free on C and 19.31 GiB on D during inspection. The three proposed D directories were absent. |
| Cleanup estimate | The ten listed targets contain about 5.365 GiB by filename. Counting shared file identities once gives about 4.762 GiB. The scan counted 28,389 file entries but only 22,984 distinct file identities. Actual freed space depends on disk allocation, skips, active files and concurrent writes. |
| Android tools | Platforms 36 and 36.1 present. Platform 37 absent. Build Tools 37.0.0, NDK 27.1.12297006, CMake 3.22.1 and adb exist. The configured JAVA_HOME has no bin/java.exe. No application build was tried. |

**Storage decision.** The listed targets might bring C above the proposed 4 GB stop threshold. Actual free space after any authorized cleanup decides. This size check did not establish that the contents are disposable or unused. An old environment can contain locally edited files. Verify ownership, usage and contents immediately before any approved deletion. Skip doubtful folders. Never extend the list implicitly. Check free space again after each major build step. Keep the proposed D limit.

## Corrections to the ordered tasks

1. **Clone and documents.** Record the source commit. Explicitly copy the three untracked reviews and both approved plan texts to their intended paths on D. Check their source and destination contents. Repair relative links in the copied reviews or add a link map. Keep the OneDrive copy unchanged. Only ignore the two named root ZIPs. The archived ZIPs remain tracked.
2. **Toolchain.** Expo SDK 58 targets Android API 36 and compiles with API 37. A Build Tools installation alone does not supply platform 37. AGP 9.2 lists Gradle 9.4.1 and JDK 17 and defaults to NDK 28.2.13676358. Check the generated app’s explicit NDK selection before assuming 27.1 covers every module. Stop for permission if an unlisted component is needed. Confirm download checksums and verify exact dependency versions from the resolved build. [Expo compatibility](https://docs.expo.dev/versions/v58.0.0/) · [Android Gradle compatibility](https://developer.android.com/build/releases/agp-9-2-0-release-notes) · [Microsoft JDK downloads](https://learn.microsoft.com/en-us/java/openjdk/download)
3. **Reproducibility.** Capture a provisional dependency resolution before building. Finalize lock files only after success and repeat a clean release build from the locks. Run the acceptance checks against the signed release artifact. Keep production signing and distribution separate from this pilot. For separate debug and release installs, use distinct application IDs or verify the planned upgrade path on disposable data. [Expo release shrinking](https://expo.dev/changelog/sdk-58) · [Android app signing](https://developer.android.com/studio/publish/app-signing)
4. **Fixture semantics.** Keep national applicability unresolved and its selected amount empty. Preserve the conditional 80% and 90% alternatives from chapter 04 in a separate fixture field. A test should reject an asserted entitlement while allowing the historical alternatives. Keep every input’s provenance. Use a known, nonblank archived test PDF if a downloaded notice is unavailable. Label the fallback. Do not report a successful test of the missing file.
5. **Executable checks.** Run JavaScript tests and type checking at the workspace root. Define the Python project working directory for pytest. Add Kotlin instrumentation or a scripted device assertion for each native result. Fail the run when a required result is absent, stale or from another APK. Check the staged Git paths and actual tracked files, since ignored secrets can be invisible in ordinary status output.

## Native proof acceptance on the signed APK

| Proof | Pass criteria | Inconclusive or failure |
| --- | --- | --- |
| Encrypted database | Confirm cipher support before writing. Create a fresh random marker, write it, close all handles, reopen on an independent connection with the correct key and read it. A fresh wrong-key connection must fail an actual protected read. Inspect database, journal and WAL where present. | A previously open connection, absence of a header alone or any arbitrary connection exception cannot establish success. [Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) |
| PDF rendering | Render a named page from the recorded input offline. Confirm nonblank content and visually match a known heading or date. Record artifact hash and page number. | A placeholder, wrong page or solid nonwhite image cannot pass. |
| Android share | Verify cold and warm delivery separately. Use the bundled public notice from Files. Verify text sharing separately if advertised. Confirm callback provenance, cancel, reopen and verify no staged copy or case remains. | A single successful warm share cannot satisfy both paths. Do not use a personal document for this proof. |
| Background work | Schedule one local, network-independent job with a short minimum delay. Record unique run ID, enqueue, UI exit, worker start, finish and next UI open. The result must belong to that run and finish after leaving the UI and before reopening. Repeat after ordinary process death and distinguish force-stop. | Two minutes is an observation point. A late job is pending until a defined observation limit. If no valid completion is observed, sign-off stays blocked pending diagnosis. A job completing after reopening does not pass. [WorkManager scheduling](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work) |
| Offline voice | Play one public test sentence in airplane mode with a selected local voice. Check actual audio and record the language. For a missing usable voice, show unavailable with readable text. | Voice enumeration proves discovery only. A network requirement flag does not establish that the voice works on the device or that the engine is approved for private material. [Android voice properties](https://developer.android.com/reference/android/speech/tts/Voice) |

## Phone protocol and sign-off

- Measure the Xiaomi under its usual battery and startup settings first. Test a changed setting only if needed and with the owner’s agreement. Record default and modified results separately. If only the modified configuration succeeds, disclose that dependency. Restore temporary changes after testing.
- Run two distinct clean first launches. An automated run consumes the initial launch. Use a fresh test installation or an equivalent isolated test profile for the user’s unplugged run. Protect existing data. Avoid clearing an existing application solely to manufacture a clean start.
- Verify the merged release manifest, certificate fingerprint, release JS bundle, supported ABI, no debugger and only required permissions. Check cloud backup and device transfer rules independently. [Android backup behavior](https://developer.android.com/identity/data/autobackup)
- Record source commit, build and APK hashes, phone model, OS version, original settings, one row per proof, failures and limitations. Exclude device serials, private filenames, raw logs and signing secrets from Git.
- Keep the user sign-off blank until explicitly received. GitHub publication and Phase 1 remain separate steps.

**Current status — reviewed, not executed.** The user’s Phase 0 approval, local setup and physical device checks are still outstanding.

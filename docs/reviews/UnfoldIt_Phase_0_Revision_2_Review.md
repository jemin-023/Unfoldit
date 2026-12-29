# UnfoldIt Phase 0, revision 2 — readiness review

**Decision — keep the scope and proceed to implementation once authorized.** No new planning cycle is needed. Apply the two test corrections below when writing the Phase 0 scripts. The plan is reviewed. The application has not been built or accepted.

## What changed successfully

The revision now covers separate cold and warm PDF shares, a real offline speech test, independent database reads, a release build from locked dependencies, default Xiaomi settings, separate automated and user installations, and an explicit copy of documents omitted by a clone. It preserves the national comparison as unresolved while retaining its conditional alternatives.

## 1. Use a result channel that works on a signed release

Lines 88–90, 108–109 and 132 require a non-debuggable APK and an adb device report. Specify how the script receives that report. Android’s run-as command rejects non-debuggable packages. Do not depend on reading a private database or enabling debug mode for the final run. [Android run-as implementation](https://android.googlesource.com/platform/system/core/+/refs/heads/main/run-as/run-as.cpp)

Recommended implementation for the pilot:

1. At installation record the actual signed APK’s SHA-256, certificate fingerprint, application ID, build ID and version code in a host-side manifest. Give the self-test and phone-check packages their own identities and hashes. A build identifier can be embedded before signing. Compute the finished file hash after signing.
2. In the proof screen generate one local report per run with a fresh run ID, package name, build ID, timestamps, per-test outcomes and short reason codes. Hash the installed single APK at runtime or verify its bytes independently on the host. Exclude file names, document text, device serials, storage keys and logs.
3. Provide an explicit **Export proof report** action using Android’s system save dialog. Save the selected report in Downloads for retrieval after reconnection. The self-test can exercise this through UI automation. Keep any pilot diagnostic interface out of the public build. [Android document creation](https://developer.android.com/training/data-storage/shared/documents-files)
4. Check the report against that variant’s manifest and the observed run ID. Fail stale reports, missing subtests or mismatched artifacts. Retain the separate user confirmation for audible speech and visual rendering. Automated synthesis completion alone cannot establish that someone heard it.

A pilot key for the eventual production application ID creates an upgrade dependency. Prefer a dedicated pilot ID such as `com.unfoldit.app.pilot` if public signing will be independent. Otherwise document the pilot data migration and reinstall implications before storing real cases. [Android signing and updates](https://developer.android.com/studio/publish/app-signing)

## 2. Make the background result unambiguous

Lines 100 and 130 require completion before reopening. If the user returns at two minutes while the job is pending, a later completion cannot satisfy the original interval. Android treats the delay as a minimum and can defer execution. [WorkManager timing](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)

Use the following acceptance rule for each ordinary background or process-death trial. Record elapsed time on the same boot and a unique work ID.

- Queue the work and leave the UI. A pass requires UI exit before worker start, then worker completion before the next foreground entry.
- Observe from outside the app if possible. If the user checks too early, label the trial interrupted and start a fresh trial with a new ID and a longer uninterrupted window. Never replace the original first-return time.
- If the uninterrupted observation limit expires without proof, record blocked and preserve the reason. Fifteen minutes is a project test limit. It is not an Android delivery guarantee.
- Run default device settings first. Keep the ordinary process-death result separate from force-stop behavior. Record any settings-dependent success separately.

## Conventions for sign-off

| Item | Suggested decision |
| --- | --- |
| Database, PDF, share and worker | Require each mandatory proof and its named subtests. A pending, stale or missing result cannot pass. |
| Offline speech | Pass if the chosen voice actually speaks offline and the listener confirms. Permit unavailable only when no usable offline voice exists and the text fallback is readable. A broken player or crash blocks the test. |
| Test notice unavailable | A labeled alternative can demonstrate PDF rendering. Use that file’s own reference image and hash. Keep the 15 December notice check explicitly untested until its actual file passes. |
| Git check | Fail forbidden staged or tracked secrets and root ZIPs. Permit a sanitized .env.example and the intentionally tracked archive ZIPs. Check ignored local files separately without printing secrets. |
| User acceptance | Keep automated and user results distinct. Leave user sign-off empty until confirmed. Merging, tagging, pushing and starting Phase 1 remain separate actions. |

## Read-only environment check

- The source repository is on main at `05c1b09`. All 336 archived sources matched their recorded SHA-256 values. The three prior plan reviews are untracked. The master plan attachment and previous preflight review are accessible separately.
- C had about 1.35 GiB available on the last check and D had 19.31 GiB. The proposed D directories were absent. The pip cache contained about 2.96 GiB of single-link file data. This is a size estimate only. It does not certify deletability or guaranteed recovery.
- After explicit cleanup approval, inspect the pip cache first. If eligible and cleared, remeasure before considering any of the nine scratch directories. If the required free-space threshold is met, leave the remaining directories alone. Continue measuring actual headroom during the build.
- Android platforms 36 and 36.1 and Build Tools 37.0.0 are present. Android platform 37 is absent. The configured Java executable is missing. Expo SDK 58 lists compile SDK 37. Check the generated NDK selection before adding anything else. [Expo 58](https://docs.expo.dev/versions/v58.0.0/) · [Android Gradle plugin 9.2](https://developer.android.com/build/releases/agp-9-2-0-release-notes)

No cleanup, downloads, installations, signing, phone access or repository modifications were performed as part of this review.

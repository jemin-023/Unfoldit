# Release candidate (14a)

A release candidate is a build that could be released. It is not a release, and it goes to nobody.

`node scripts/release-check.ts` says what is missing. It ends with an error until nothing is open. What a program cannot see stands in [open-items.json](open-items.json) and stays open until a person writes down who did it, on which day, for which code or APK, and what came out.

## 1. Build it, on the PC with the signing file

1. Set `versionCode` in `apps/mobile/app.config.ts` one higher than the last released app. Commit, and merge into `main`.
2. `git fetch && git status`: nothing changed, on `main`.
3. `UNFOLDIT_PUBLIC=1 scripts/build-apk.sh pilot --clean`. `UNFOLDIT_PUBLIC=1` leaves out the proof screens. `--clean` is needed, because Gradle does not notice that this setting changed.
4. `node scripts/release-check.ts build-output/unfoldit-pilot.apk`. Every line about the APK must say "met". For a phone without the cable, build with `UNFOLDIT_FEED_HOST=https://…` too.

## 2. Clean install, on a phone that never had the app

| Step | Expected |
|---|---|
| Install with `adb install` | It installs, one app called UnfoldIt |
| Open it with airplane mode on | It opens and asks for no permission |
| Settings | "Checks for the pilot" and "Open proof screen" are not there |
| The demo of Phase 3 | Every step as in `docs/signoff/phase-03.md` |
| Add a paper, close the app, restart the phone, open it | The paper is there |
| Turn on the app lock, leave, come back | It asks for the fingerprint or the PIN, and nothing is shown before |
| Remove the app, install it again | It is empty. Nothing came back by itself |

## 3. Update over the older app

Use a phone with the last signed-off app and at least three cases, one with a photo, one with an open plan, one with an office question.

| Step | Expected |
|---|---|
| Write down the number of cases, then `adb install -r` | "Success". If Android refuses, stop. Do not remove the old app, because the cases would go with it |
| Open it | The same cases, plans and reminders. Nothing is sent, nothing is approved |
| A reminder that was set before | It rings once |
| The app lock, if it was on | Still on, with the same recovery code |
| `adb install -r` with the older APK | Android refuses. Going back needs a new build with a higher number |

## 4. Write it down

Put the result in `docs/release/open-items.json`, also if it failed:

`"proof": { "by": "name", "on": "2027-01-15", "apkSha256": "…", "result": "passed", "note": "what was done, on which phone" }`

For the security review and the Two Year Test it is `"commit"` instead of `"apkSha256"`. After a change of the code both count no longer. A change of these pages does no harm.

# Security review: what the reviewer gets

**Not done. Nobody has been asked yet.** The review must be made by a person who did not write this code. Tests, and checks by an AI model, do not replace it.

## Scope

One commit of `main`, and the APK built from it. Not in scope: the website, and Android and Expo themselves.

| Question | Where to begin |
|---|---|
| Can anybody read a case without the lock, or after a theft? | `apps/mobile/modules/vault`, `packages/store/src`, `docs/signoff/phase-02.md` |
| Can the server, or somebody who steals its data, read a backup? Can an old or swapped backup be passed off as the last one? | `services/api/app/backup.py`, the backup code in `packages/store/src`, `docs/plans/phase-10.md` |
| Can a false update be shown as real? What if the signing key of the feed is stolen? | `services/api/app/signing.py`, `manifest.py`, `PublicFeed.kt`, `docs/plans/phase-07.md` |
| Can a paper with bad intent do more than look strange? PDF, Word, photo, shared text | the readers in `packages/core/src`, `docs/plans/phase-05.md` |
| Does the AI gateway enforce paper consent, evidence checks, counter limits and public-page restrictions? | `apps/mobile/src/screens/agent.tsx`, `packages/core/src/agent`, `services/api/app/agent_main.py`, `services/api/app/agent` |
| Can a paper or a web page with bad intent make the AI say, search or save something? Can words of a private paper leave in a web search? | `packages/core/src/agent/run.ts`, `query.ts`, `research.ts`, `answer.ts`, `apps/mobile/src/agent/session.ts`, `services/api/app/agent/web.py` |
| Can somebody spend the owner's AI money? | `services/api/app/agent/purse.py`, `redis_purse.py`, `prices.py`, [ai-cost.md](ai-cost.md) |
| Can something go to an office without a fresh approval of exactly these words? | the office code in `apps/mobile/src`, `docs/plans/phase-09.md`, the approvals study |
| What do other apps on the phone get to see? Shares, notes on the lock screen, screenshots, files that stay behind | the Android modules, `scripts/check-apk.mjs` |
| Can somebody from outside reach the staff page or the fetcher's network? | `staff.py`, `staff_main.py`, `fetch.py`, `serve.py` |
| Does anything leave the phone that [privacy.md](privacy.md) does not name? | a recording of the traffic of a real phone |
| Is a package with a known hole in use? | `pnpm-lock.yaml`, `services/api/uv.lock`, the Gradle files |

## What the owner should know before

- The server was made for this PC. It has never stood on the internet. Hosting needs a review of its own.
- The self-test app holds a public test key and sample data. It must never be given to people.
- Known and open points stand in each `docs/signoff/phase-NN.md`.

## What the review should give back

The commit, the days, what was tried, every finding with its weight and the steps to repeat it, and what was not looked at. A finding with a high weight keeps the item open until it is fixed and looked at again.

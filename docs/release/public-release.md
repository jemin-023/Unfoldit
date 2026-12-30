# Release for everybody (14b)

**Not decided, and nothing of it is done.** This is a separate decision of the owner. No store entry, account, key or public server was made for it. `node scripts/release-check.ts <apk> --public` shows what is open.

## What has to be there

| Item | State | Who |
|---|---|---|
| A release candidate with everything met | Open | See [release-candidate.md](release-candidate.md) |
| The studies, above all the whole case | Not run, except the approvals study | People, see [packages/evaluation](../../packages/evaluation/README.md) |
| Signing | All builds so far have the same certificate. The key is on one PC | The owner: a second copy in a safe place, not in the repository. If a store signs instead, decide that before the first release, because it cannot be changed back |
| A public server with https | None | The owner: domain, host, cost, somebody who watches it |
| Privacy text | A draft | [privacy.md](privacy.md), with its open points |
| Support, and a way to ask for deletion | None | The owner: an address that is read, and how fast |
| Incident owner, and a second person | None | The owner |
| Two people for each source and pack | None named | Without them a pack stays off |

## How to roll out

1. **A few known people** for a week. Go on only if no case was lost and no wrong "current" was shown.
2. **5% of new installs**, then **20%**, then **everybody**, each for at least three days. A store does this. Without a store it means giving the file to more people step by step.
3. Stop at once if a case is lost or opens without the lock, something goes out without approval, a false update is shown as real, or private text leaves the phone.

## How to go back

Android refuses an older app over a newer one. So going back is a **new build of the old code with a higher number**, and that works only if the old code can still read the store of the new one. Try it once before the first release. The public feed is put back with a new signed release that corrects the old one, never by removing it, because phones refuse a feed that goes backwards.

## When something goes wrong

The incident owner stops the route that is affected, takes back its keys, keeps only the evidence that is needed, finds out who is affected and whether they or an authority must be told, and opens the route again only after a check. The words for users are written by a person.

## What may be said about the app

- "Better than …" only if the gate of the whole-case study was passed, with the numbers beside it.
- Finding a real change of a source: "not yet observed".
- "Two years" was a test with the clock moved, not two years of running.

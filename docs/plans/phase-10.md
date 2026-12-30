# UnfoldIt Phase 10: backup, lost phone, export and deletion

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (the owner asked for no Claude subagents). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A lost phone no longer means lost cases, if the user chose a backup. The server can read nothing, an old phone can be shut out, deleted cases stay deleted, and the app says exactly what a backup does and does not hold.

**Architecture:** Each case becomes one encrypted object, plus one object for each original file. An encrypted manifest names them all. The phone uploads the objects first and moves the "current backup" pointer last, so a cut-off upload changes nothing. All reading and writing of cases is TypeScript in `packages/store`, the steps of a backup are `apps/mobile/src/backup-core.ts`, encryption and the network call are Kotlin, and the server (`services/api/app/backup.py`) keeps opaque bytes in a database of its own.

**Tech Stack:** what is there already: TypeScript 6, Kotlin, SQLCipher, FastAPI with SQLite. **No new package, no download, no paid call.**

**Spec:** [DEVELOPMENT_PLAN.md](../DEVELOPMENT_PLAN.md) (Phase 10 and "Recovery depends on what was backed up"), chapters [14](../../UnfoldIt_Final/Specification/14_Storage_and_recovery.md), [13](../../UnfoldIt_Final/Specification/13_Security_and_privacy.md), [15](../../UnfoldIt_Final/Specification/15_Engineering_contracts.md) and [02](../../UnfoldIt_Final/Specification/02_Feature_catalogue.md) (F19, F20).

## Global constraints

- Off until the user turns it on. Local-only stays a full choice, with the "only copy" warning.
- The server never gets a key, a title, a name, a case ID or a phone model in readable form. It does see sizes, counts and times, and the app says so.
- Nothing on this phone is overwritten or deleted by a restore or by another phone without a choice by the user.
- No old approval survives a restore. Nothing is sent again.
- English and Hindi. A state is a sign and words, never a colour alone.
- Hackathon scope: test the named cases, data loss, and what would break a demo.

## Decisions

| # | Decision | Why | Cost if wrong |
|---|---|---|---|
| 1 | The backup has a **code of its own** (160 random bits, 32 signs), apart from the app-lock code | The app already says that the lock code is not a backup. It also works without the app lock | Users with both have two codes |
| 2 | The code gives two separate values: one signs in, one opens the backup key. The server keeps only a hash of the first | One thing to write down, no email or password, and signing in alone decrypts nothing | Without the code the backup is lost for good. The app says so |
| 3 | The backup key is random, not the vault key. It is stored on the phone sealed under a key from the vault | A leaked code can be answered with a fresh backup without touching the vault | None known |
| 4 | "Trusted second device" is not built. The spec asks for a recovery key **or** a second device | One recovery route, well tested | Someone who loses code and phone has nothing |
| 5 | Taking a phone off, and deleting the backup, need the code | Otherwise a thief with the open old phone could shut out the owner | The owner needs the paper at hand |
| 6 | A new code means a new backup: turn on again, then delete the old one | It is what the spec asks after a leaked code: new keys and everything encrypted again | One full upload more |
| 7 | Unfinished drafts (kept 24 hours) and settings of the phone (language, lock) are not in a backup | They are temporary or belong to the phone | A half-typed text is lost |
| 8 | Index-only leaves out the words of papers; the sentences that were linked stay as evidence. Updates wait until the text is given again | "Watches and evidence return. Editing needs the file reconnected" | More clicks after such a restore |
| 9 | The server's data is a second SQLite file, as the rest of the service uses SQLite | Private accounts never mix with the public feed's tables | Move both to PostgreSQL before release |
| 10 | Without a second phone, the second device is a separate test client on the PC and the pilot app (its own app ID, keys and storage) on the same phone | The plan allows it and asks to record the limit | A phone of another maker is not covered |

## The format

- **Code** → HKDF-SHA256 with info `unfoldit/backup-signin/v1` gives the sign-in value; info `unfoldit/backup-recovery/v1` with the backup ID as salt gives the key that opens the envelope.
- **Envelope:** `{format: 1, backupId, iv, key}`. AES-256-GCM of the 32-byte backup key, bound to `unfoldit-backup|1|<backupId>|envelope`.
- **Object:** `UFB1`, 16 bytes of salt, 12 bytes IV, AES-256-GCM. Key: HKDF(backup key, salt, `object|<kind>|<name>`). Bound to `unfoldit-backup|1|<backupId>|<kind>|<name>`, so an object cannot stand in for another. Its address is the SHA-256 of the sealed bytes.
- **Token of a case:** HMAC-SHA256(backup key's token key, case ID). The server uses it for deletions and learns no ID.
- **Manifest** (sealed, kind `manifest`, name = its number): schema, number, base, time, vault version, how much is kept, and for every case its token, ID, revision, content digest, object and files.

## The server

| Call | Who | Does |
|---|---|---|
| `POST /v1/backup/accounts` | anyone | Makes an account with its envelope and first device. 409 if the sign-in value exists |
| `POST /v1/backup/signin` | the code | Adds a device, gives its token and the envelope |
| `GET /v1/backup/state` | device | Current number and manifest, devices, deletions with purge state, bytes used |
| `POST /v1/backup/missing` | device | Which of these objects are not there yet |
| `PUT` / `GET /v1/backup/objects/{sha256}` | device | Checks the digest on the way in. An object alone changes nothing |
| `POST /v1/backup/commit` | device | Moves the pointer from `base` to `base + 1`, or 409. 422 when an object is missing, 410 when it holds a deleted case |
| `POST /v1/backup/deletions` | device | Marks tokens as deleted at once |
| `DELETE /v1/backup/devices/{id}` | device and code | Takes a phone off |
| `DELETE /v1/backup/account` | the code | Deletes everything now |

A device that was taken off gets 403 `revoked` for every call. The three newest backups are kept. Thirty days after a deletion the objects of that case go, a count proves that none is left, and only then it says "removed".

## Tasks

### Task 1: The server
**Files:** create `services/api/app/backup.py`, `services/api/tests/test_backup.py`; change `app/main.py`, `serve.py`.
- [ ] Failing tests: account and sign-in; wrong code; two accounts cannot see each other's objects or devices; digest checked; commit refused while an object is missing, with the old one still current; 409 on a stale base; revoked device refused on every call; revoke and delete need the code; deleted token refused; purge after 30 days leaves zero objects; size limits; no readable private marker in the database file.
- [ ] Build it. All server tests pass. Commit.

### Task 2: A case as data, and back
**Files:** create `packages/store/src/backup.ts`, `packages/store/test/backup.test.ts`; change `migrations.ts` (`BACKUP_STEP`), `vault.ts`, `index.ts`.
**Produces:** `dumpCase(db, id, level)`, `putCase(tx, dump, at, cutoff)`, `Vault.backupCases()`, `Vault.exportCase()`, `Vault.restore()`, `Vault.reconnect()`, `Vault.checkpoint()`.
- [ ] Failing tests: every table that belongs to a case is named in the map (a new table fails the test); a rich case is the same after dump and restore, at each level; the Phase 2 sample, upgraded, survives it; a restored case has no valid approval, an open "Did you send it?" stays open; a case that is here is not touched; a case deleted here does not come back; index-only holds none of the text and reconnects only with the same words; all or nothing.
- [ ] Build it. Commit.

### Task 3: The steps of a backup
**Files:** create `apps/mobile/src/backup-core.ts`, `apps/mobile/test/backup.test.ts`, `apps/mobile/test/backup-tools.ts` (the same cryptography in Node, and a server in memory).
**Produces:** `class Backup` with `turnOn`, `backUp`, `look`, `restore`, `resolve`, `takeOff`, `turnOff`, `sendDeletions`.
- [ ] Failing tests, one for each row of the recovery table, and: cut off at every single request, then tried again; rehearsal finds a damaged object; wrong code named; older backup than this phone confirmed is refused; two phones that both changed one case → a choice, and the version not chosen stays in the older backup; the old phone reconnecting after it was taken off.
- [ ] Build it. Updates of index-only cases wait. Commit.

### Task 4: The phone
**Files:** create `Backup.kt`, `screens/backup.tsx`, `backup.ts`, `i18n/backup.en.ts`, `i18n/backup.hi.ts`, `selftest/backup-check.tsx`; change `VaultModule.kt`, `SelfTest.kt`, `settings.tsx`, `home.tsx`, `case.tsx`, `office.tsx`, `export.ts`.
- [ ] Kotlin and Node read each other's envelope and object (fixed values in `SelfTest.kt`).
- [ ] Settings: turn on (code shown, typed back, rehearsal), state with the last good backup beside the last failure, phones, deletions, how much is kept, turn off, storage view, "Export everything".
- [ ] Home and an empty app: "Bring back my cases". Before restoring: date, number of cases, what is in it, and that later decisions are unknown.
- [ ] A restored case asks once whether something was sent after the backup, before a new approval.
- [ ] Types, tests, APK check. Commit.

### Task 5: The whole chain
**Files:** `scripts/two-year-test.mjs` (step 8), `scripts/phase10-test.mjs`, `docs/signoff/phase-10.md`.
- [ ] Two Year Test step 8 against the real server, both branches.
- [ ] On the phone: back up, take the old phone off, restore in a second app, missed correction once, deleted case gone, approval ended, wrong code named, server stopped in the middle.
- [ ] One review of the whole branch, fixes, all checks again, sign-off sheet.

## Review focus

Key or readable text reaching the server or a log; a restore that loses or overwrites a row; an interrupted backup that looks complete; a thief with the old phone; an approval that is still valid after a restore; a deleted case that comes back.

## Not in this phase

Merging two versions of one case line by line, background backups while the app is closed, a trusted second device, iPhone.

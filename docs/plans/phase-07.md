# UnfoldIt Phase 7: public sources and discovery

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (the owner asked for no Claude subagents; Antigravity may be used for large routine steps). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The service watches two real publishers by itself, notices a changed file even at the same address, has a person review it, and sends it to the phone as a signed update. The phone shows honestly what is watched, when it was last checked, and when it cannot be checked.

**Architecture:** A Python worker in `services/api` fetches allowed public pages and files, keeps every version, and turns a difference into a proposal. Staff write, approve and publish it on a page that runs only on this PC. The phone downloads the whole public directory and matches it against saved papers **on the phone**, so the server never learns what anybody saved.

**Tech Stack:** Python 3.13, FastAPI, SQLite (standard library), TypeScript 6.0.3, Kotlin, SQLCipher. New Python packages: `cryptography` (signing) and `uvicorn` (a real web server). No new phone package.

**Spec:** [DEVELOPMENT_PLAN.md](../DEVELOPMENT_PLAN.md) (Phase 7, Two Year Test steps 2 and 4) and chapters [10](../../UnfoldIt_Final/Specification/10_Watches_and_sync.md), [13](../../UnfoldIt_Final/Specification/13_Security_and_privacy.md), [15](../../UnfoldIt_Final/Specification/15_Engineering_contracts.md).

**Status:** accepted by the owner on 30 December 2026 with all five decisions of section 4, written against `main` at `06f51aa` (Phases 0 to 5). Nothing here is built. Phase 6 was not on GitHub at that time, so everything said about it is an assumption, to be checked in Task 9.

---

## 1. Working beside Phase 6

| Part | Tasks | Needs Phase 6? |
|---|---|---|
| **A. Server and shared checks** | 1 to 8 | No. Start now on `phase-07`, from `main` |
| **B. Phone** | 9 to 12 | Yes. Starts after `main`, with Phase 6 in it, is merged into `phase-07` |

**Contract with Tarun**

- **Part A stays out of the app.** It touches `services/`, `scripts/`, new files in `packages/core/src/` and one export line in `packages/core/src/index.ts`. Phase 6 is not expected to touch `services/` or `core/src/feed.ts`.
- **Phase 7 needs one thing from Phase 6:** links on a saved paper keep today's shape, `OpenCase.links[].supportSets[][].claimId`, written `source/metric/group`. The part before the first `/` is the source. If Phase 6 stores them differently, only `linkedSources` in Task 10 changes.
- **Migrations:** Phase 6's vault steps go first. Phase 7 adds `WATCH_STEP` after them, and one step at the end of `PUBLIC_STEPS`. Only `ADD COLUMN` and new tables, never a rebuilt table (Phase 5 showed that a rebuild deletes child rows).
- **`documentLinker` belongs to Phase 6.** Phase 7 does not touch how an update is taken into a case, only how it gets to the phone.
- Files both may change: `App.tsx`, `screens/case.tsx`, `screens/document.tsx`, `updates-core.ts`, `migrations.ts`, `i18n/index.ts`. Phase 7 keeps its edits there to a few lines and puts the rest in new files.

## 2. What is in and out

| In | Out, and where it goes |
|---|---|
| ONS (statistics) and DU admissions (notices), recorded first, then live | Any other publisher |
| Pages, their file lists, and the files | RSS or other feeds. Neither source needs one for this |
| Watch enrolment: exact, approximate or unavailable | Corrections and new releases as separate choices, pause and resume (Phase 8) |
| Signed list of updates, key change and key withdrawal | Checks with the app closed, notifications, device tokens (Phase 8) |
| A person fills in the changed value | **Automatic reading by Sarvam or another model.** It costs money and is not needed for two sources. See decision 4 |
| The real ONS 62% to 65% pair as a recorded test | The full Two Year Test (Phase 8) |

## 3. Facts checked on 30 December 2026

| Fact | What it means |
|---|---|
| **ONS still has the superseded edition**, at `.../furtheranalysisfebruary2024/previous/v1`. It says supervisors 62%. The current page says 65% and has a "Correction" box dated 21 November 2024 15:30 | We have a **real** before and after pair. Today's release note says the earlier edition "is not archived here". That can be put right |
| The ONS `/data` address answers 404: "decommissioned on 02/02/2026" | Use the page and the PDF, not the old JSON |
| The live ONS page has the same 438 text pieces as our saved copy. Its bytes differ | **Compare text, not bytes, for pages** |
| Two fetches of the DU home page, minutes apart, had different bytes. The difference I saw was a rotating banner | The same. For DU, compare the list of links |
| The DU home page has 184 PDF links, 177 different ones | Our notice is one of them, as a relative link. Repeats and relative links must be handled |
| Both DU PDFs still have exactly our saved digests. They send `ETag` and `Last-Modified`, and `If-None-Match` gave 304 | Files can be checked cheaply. The ONS PDF also has the saved digest, with a weak `ETag` |
| `www.du.ac.in` did not answer within 30 seconds. `admission.uod.ac.in` did | Only the second is watched. Slow and dead sites are normal here |
| Both sites answer 404 for `robots.txt` | They state no crawling rules there. **Their terms of use were not checked** |
| The phone's address for updates is fixed in `PublicFeed.kt` as `http://127.0.0.1:8765` | It works only over the USB cable. Mobile data needs HTTPS and a public address |
| `FeedEvent` and `FeedRelease` accept only the exact fields they know | The two existing addresses keep their format. New information goes to new addresses |
| `services/api` already keeps installations in SQLite. PostgreSQL 18 is on this PC through Docker | See decision 1 |

## 4. Decisions

**Accepted by the owner on 30 December 2026**

1. **SQLite instead of PostgreSQL for now.** The master plan says PostgreSQL. One worker on one PC does not need it, Tarun needs no Docker, and tests run faster. The cost: moving later means rewriting `db.py` and one data copy. I recommend SQLite.
2. **Showing it on mobile data: a Cloudflare quick tunnel from this PC.** `cloudflared` is already installed. The address is random and changes at each start, so the app is built for one running tunnel, and it works only while this PC is on. Real hosting comes later: I look up the prices and show them first. Opening the tunnel puts the public update addresses on the internet, so I ask again right before doing it.
3. **Two people for review.** The person who writes a release can never approve it. Proposal: you write, Tarun approves, either one publishes. On a one-person test I use two test accounts, and the sign-off sheet says so.
4. **No model reads the changes in this phase.** A person types the new value while looking at both versions.
5. **Two new Python packages:** `cryptography` and `uvicorn`, at exact versions.

**Already decided here**

| Decision | Reason |
|---|---|
| The phone gets the **whole** directory and searches it itself | A search on the server would reveal what somebody saved. This way the request is the same for everyone |
| One signed text, the **manifest**, covers the list of events, the directory and an expiry date | One signature to check. A removed, changed, reordered or rolled-back update breaks it |
| ECDSA P-256 with SHA-256 | Works on every Android version the app supports. Built-in Ed25519 does not |
| Two web apps: public on port 8765, staff on `127.0.0.1:8766` | Only 8765 can ever be tunnelled, so the staff page cannot be reached from outside |
| Nothing is released without a person | A parser error must not reach a phone |
| Reading updates needs no identity | Less to leak. Device tokens are first needed for push, in Phase 8 |
| A watch does not yet decide which updates reach a case | Today every case takes in every update that fits. Changing that belongs to Phase 8, with the user's choices |
| The packaged demo files are not checked for a signature | They come inside the signed APK. **Everything from the network is checked** |

**If time is short, build this first:** Tasks 1 to 5, 7, 9 and 10. That gives "a file changes at the same address, a person approves, the phone receives it". Task 6 can be cut to pages without styling. Tasks 8 and 11 come after the demo.

## 5. How one change travels

```text
DUE -> LEASED -> FETCHED -> VALIDATED -> proposal: new -> written -> approved -> published
                    |            |                                       (other person)
                    v            v
                 retry      QUARANTINED: the last good version stays, the source says "unable to check"
```

**Addresses for the phone**

| Address | Answer |
|---|---|
| `GET /v1/bundles/{id}/events`, `GET /v1/releases/{id}` | As today, byte for byte |
| `GET /v1/bundles/{id}/manifest` | `{"text": "...", "signature": "<base64>", "key": "k1"}`. The signature is over the exact bytes of `text` |
| `GET /v1/directories/{sha256}` | The exact directory text with that digest |

`text` of the manifest is JSON with exactly these fields:

```json
{ "schema": 1, "bundle": "public-1", "seq": 1, "chain": "<64 hex>", "directory": "<64 hex>",
  "made": "2026-12-30T12:00:00Z", "expires": "2027-01-06T12:00:00Z", "revokedKeys": [] }
```

**The chain.** `chain(0)` is 64 zeros. `chain(n) = sha256(chain(n-1) + "\n" + line(n))`. `line` is the 12 event fields joined by tabs, in the order of `FeedEvent`: `id, seq, bundle, type, source, release, revision, scope, retrieved, simulated, bytes, digest`, with `true` or `false` for `simulated`. None of these fields can hold a tab. Python and TypeScript must give the same result, tested with one shared file.

**A directory entry**

```ts
export type SourceState = 'ok' | 'failing' | 'overdue' | 'paused';
export interface DirectorySource {
  id: string; title: string; publisher: string; url: string;
  names: string[]; identifiers: string[]; formerUrls: string[];
  series: string | null; region: string | null; period: string | null;
  cites: string[];                 // for example an article citing its dataset
  state: SourceState; lastSuccess: string | null; lastFailure: string | null; nextTry: string | null;
}
export interface Directory { schema: 1; made: string; sources: DirectorySource[] }
```

**Server tables** (`services/api/data/service.db`, ignored by Git)

| Table | Holds |
|---|---|
| `source` | ID, adapter, address, allowed hosts, minutes between checks, review limit in hours, stand-in, `cites`, paused |
| `job` | Unique key (source, time slot, operation, worker version), state, lease owner, lease end, tries |
| `blob`, `version` | Bytes by digest. Source, item address, digest, text digest, first seen, published if known, headers, predecessor |
| `check_log` | Each check: time, result code, duration. No page text |
| `proposal` | Old and new version, state, author, reviewer, reason, release text, `made_at`, `due_at` |
| `event` | Bundle, sequence, exact event and release text. **Rows are only added** |
| `staff`, `staff_action` | Name, role, token digest, end date. Who did what and when |

## Global Constraints

- All constraints of [phase-05.md](phase-05.md) stay, above all the ten frozen files, and `packages/core` with no network, clock or Node.
- **Nothing private goes to the server.** No draft text, file name, private address, watch, or number of saved papers. The requests of two phones with different papers are identical.
- A fetched page is data. It can never name an address to fetch outside its source's allowed hosts, and nothing in it is run.
- A failed, empty or odd fetch never replaces the last good version.
- "Checked, no change", "unable to check", "waiting for review too long" and "monitoring unavailable" always look and read differently.
- `made up` updates never enter `public-1`. The test source publishes only to `demo-1`.
- The private signing key is outside the repo (`~/Android/unfoldit-keys/feed-signing.pem`, readable by the owner only) and is never printed, logged or committed. The app has only public keys.
- Fetching is polite: one request at a time per site, at least 6 hours between scheduled checks, a plain `UnfoldIt` user agent with no personal details, `Retry-After` obeyed. **Automated tests never contact a live site.**
- English and Hindi for every new phone text. Status uses a sign and words. The offline demo keeps working in airplane mode.
- Hackathon level testing: the tests named here, not more. Commit as `Jemin Morabiya`. No push to `main` before the owner's yes.

## Review Focus

1. **The site changes its layout and the list of notices is suddenly empty.** Expected: "unable to check", never "all notices withdrawn" and never "no change". (Task 4)
2. **A page that sends the server to an inside address**, by a link, a redirect, or a name that resolves to `127.0.0.1`. Expected: refused before connecting. (Task 2)
3. **The PC was off for days, so the manifest has expired.** Expected: saved updates stay readable, and the phone says it could not check. It never says "nothing new". (Tasks 5, 9)
4. **Two sources fit one paper**, such as two years of one survey. Expected: the user chooses. Nothing is chosen silently. (Task 7)
5. **The same file changes twice before anyone reviews the first change.** Expected: the older proposal is marked superseded, both versions are kept, and the reviewer sees the newest against the last **published** one. (Tasks 4, 6)

---

## Part A: starts now

### Task 1: Recorded sources and the registry

**Files:** Create `services/api/app/db.py`, `services/api/app/registry.py`, `services/api/registry.json`, `services/api/tests/test_registry.py`, `services/api/tests/conftest.py`, `packages/fixtures/raw/ons/furtheranalysisfebruary2024-v1.html`, `packages/fixtures/raw/du/home-2026-12-30.html`. Modify `packages/fixtures/records/sources.json`, `.gitignore` (`services/api/data/`).

**Produces:** `open_db(path) -> sqlite3.Connection` (creates the tables of section 5, WAL, foreign keys on); `load_registry(db, path)`; `Source` dataclass with the columns of `source`.

- [ ] **Step 1:** Save the superseded ONS edition and today's DU home page as fixtures, each with address, time, size and digest in `sources.json`. Before committing the DU page, read it for names, phone numbers and email addresses of people, and cut it down to the notice list if there are any. Note the cut in `sources.json`.
- [ ] **Step 2: Tests.** `test_every_source_names_its_hosts`, `test_the_registry_loads_twice_without_change`, `test_article_and_dataset_are_two_sources` (the article's `cites` names the dataset, and each has its own versions), `test_fixture_pair_is_real` (the v1 text holds `supervisors stated that 62%`, the current one `supervisors stated that 65%`).
- [ ] **Step 3:** Registry with `ons-tus-2024` (page, PDF and `/previous/v1`, every 24 hours, review limit 48 hours), its dataset, and `du-admissions` (home page and its PDFs, every 6 hours, review limit 12 hours). The dataset is `.../publicservicesproductivity/datasets/timeuseinthepublicsectorgreatbritain`, which the saved ONS page links to. Its page is compared as text, and its spreadsheet only by digest: it is never opened.
- [ ] **Step 4:** `cd services/api && uv run pytest`, and `pnpm test:sources`. Commit.

### Task 2: A fetcher that cannot be tricked

**Files:** Create `services/api/app/fetch.py`, `services/api/tests/test_fetch.py`.

**Produces:**

```python
@dataclass(frozen=True)
class Fetched:
    status: Literal["changed", "same", "failed"]
    code: str            # "ok", "304", "host", "address", "redirect", "type", "size", "timeout", "rate", "http-404" ...
    body: bytes; headers: dict[str, str]; url: str; retry_after: int | None

def fetch(url: str, source: Source, etag: str | None, modified: str | None, *, resolve=socket.getaddrinfo, connect=...) -> Fetched
```

- [ ] **Step 1: Tests,** with a stand-in for `resolve` and a small local server for `connect`:
  - `test_only_https_and_allowed_hosts`: `http:`, `file:`, another host, `user@host`, another port, and an IP address as host give `host`.
  - `test_private_addresses_are_refused`: `127.0.0.1`, `10.x`, `169.254.169.254`, `::1`, `fd00::`, `::ffff:127.0.0.1`, and a name with one good and one private address give `address`, with **no** connection made.
  - `test_the_checked_address_is_the_one_used`: a name that resolves differently the second time still connects to the first, checked address.
  - `test_each_redirect_is_checked_again`, and a fourth redirect is refused.
  - `test_limits`: more than 30 MB, longer than 40 seconds in total, or a type other than HTML, PDF or XLSX. A body that stops early is `failed`, not a short success.
  - `test_304_and_retry_after`.
- [ ] **Step 2:** Implement with `http.client` and `ssl` only: resolve once, check every address with `ipaddress.is_global`, connect to that address, keep the host name for TLS. Certificates are always checked. The test source of Task 8 is allowed only as the exact `127.0.0.1:8770`, only when `UNFOLDIT_TEST_SOURCE=1`.
- [ ] **Step 3:** Tests pass. Commit.

### Task 3: Jobs with leases

**Files:** Create `services/api/app/jobs.py`, `services/api/tests/test_jobs.py`.

**Produces:** `plan_due(db, now)`, `lease(db, worker, now, seconds=120) -> Job | None`, `finish(db, job, result, now) -> bool` (False when the lease was lost), `next_try(tries, retry_after) -> timedelta` (5 minutes, 30 minutes, 2 hours, 6 hours, then the normal interval).

- [ ] **Step 1: Tests:** `test_two_workers_never_get_the_same_job`, `test_a_dead_workers_job_is_taken_over`, `test_the_late_worker_cannot_finish_it`, `test_planning_twice_adds_nothing`, `test_one_job_per_site_at_a_time`, `test_after_a_week_off_each_source_is_checked_once_not_28_times`.
- [ ] **Step 2:** Implement with `BEGIN IMMEDIATE`. Time is always a parameter. Tests pass. Commit.

### Task 4: Two adapters and the change detector

**Files:** Create `services/api/app/adapters/{__init__,html,ons,du}.py`, `services/api/app/watcher.py`, `services/api/tests/test_adapters.py`, `services/api/tests/test_watcher.py`.

**Produces:**

```python
@dataclass(frozen=True)
class Item: key: str; url: str; title: str; kind: Literal["page", "file"]
@dataclass(frozen=True)
class Snapshot: text: str; items: tuple[Item, ...]; published: str | None; correction: str | None
class Broken(Exception): code: str      # "no-list", "list-shrank", "no-heading", "wrong-page"
def read(body: bytes, url: str) -> Snapshot       # one in ons.py, one in du.py
def check_source(db, source, fetch, now) -> CheckResult   # versions, proposals and check_log in one transaction
```

- [ ] **Step 1: Adapter tests on the saved pages:**
  - ONS current: `correction` holds `21 November 2024 15:30`, and the items include the PDF and `/previous/v1`.
  - ONS v1 against current: the text difference has the 62 and 65 sentence, and nothing outside the article and correction parts.
  - DU: `15122026_Extension_Notice.pdf` and `26112026_Extension-LastDate.pdf` are found, relative links are made absolute, repeats are merged, and links to other hosts are listed but never fetched.
  - A saved page with a different banner order gives the same snapshot.
- [ ] **Step 2: Watcher tests:**
  - `test_changed_file_at_the_same_address`: new digest, two versions, the old one kept, one proposal.
  - `test_same_text_other_bytes_is_quiet` for a page. For a **file**, any new digest makes a proposal.
  - `test_empty_list_is_broken`, and fewer than half of the earlier links is `list-shrank`. The last good version stays, `state` is `failing`, and no proposal is made.
  - `test_login_page_or_error_page_with_status_200_is_broken`.
  - `test_unlisted_file_that_still_opens_is_not_withdrawn`: it makes a proposal "no longer listed" for a person.
  - `test_304_is_believed_for_a_week_then_checked_in_full`.
  - `test_two_changes_before_review`: the first proposal is `superseded`, and the second compares with the last published version.
  - `test_first_run_makes_no_proposals`: 177 old notices are the starting point, not 177 changes.
- [ ] **Step 3:** Implement with `html.parser`. At most 10 files are fetched per check: new links first, then the ones checked longest ago. Tests pass. Commit.

### Task 5: Signed manifest

**Files:** Create `services/api/app/signing.py`, `services/api/app/manifest.py`, `services/api/tests/test_manifest.py`, `packages/core/src/manifest.ts`, `packages/core/test/manifest.test.ts`, `packages/fixtures/feed/chain.json`, `scripts/new-feed-key.py`. Modify `services/api/app/publisher.py` (events come from the `event` table), `packages/core/src/index.ts`, `services/api/pyproject.toml`.

**Produces (core):**

```ts
export type Verify = (key: string, text: string, signature: string) => Promise<boolean>;
export type Hash = (text: string) => Promise<string>;
export type ManifestProblem = 'signature' | 'schema' | 'other-bundle' | 'expired' | 'rollback' | 'chain';
export interface Manifest { schema: 1; bundle: string; seq: number; chain: string; directory: string; made: string; expires: string; revokedKeys: string[] }
export function eventLine(e: FeedEvent): string;
export function chainOf(events: readonly FeedEvent[], hash: Hash, from?: string): Promise<string>;
/** `revoked` holds every key that an earlier, trusted manifest withdrew. */
export function checkManifest(i: { body: string; bundle: string; at: number; now: string; revoked: readonly string[]; verify: Verify }): Promise<{ ok: true; manifest: Manifest } | { ok: false; problem: ManifestProblem }>;
```

- [ ] **Step 1: Shared file.** `chain.json` has the three events of `demo-1` with the expected chain after each. Python and TypeScript both test against it.
- [ ] **Step 2: Tests in core:** one changed letter in `text` gives `signature`; an unknown or withdrawn key gives `signature`; a correctly signed manifest with a lower `seq` than the phone has gives `rollback`; a removed, swapped or changed event gives `chain`; past `expires` gives `expired`; another bundle gives `other-bundle`; an extra field gives `schema`.
- [ ] **Step 3: Tests on the server:** `test_old_addresses_answer_exactly_as_before` (compared with today's answers for `public-1` and `demo-1`); `test_events_are_only_added`; `test_a_manifest_is_never_served_past_its_expiry`; `test_key_change` (signed by `k2`, with `k1` in `revokedKeys`); `test_node_accepts_what_python_signs`.
- [ ] **Step 4:** Implement. The `event` table starts from `feed.json`, so old numbers and digests stay. A manifest is valid for 7 days and is signed again after each publication, each change of a source's state, and at least daily while the worker runs. `new-feed-key.py` writes the private key with mode 600, refuses to overwrite, and prints only the public key.
- [ ] **Step 5:** All tests pass. Commit. **Known weakness, for the sign-off sheet:** the key is on the same PC as the worker, so whoever controls that PC can sign.

### Task 6: Staff review page

**Files:** Create `services/api/app/staff.py`, `services/api/app/staff_main.py`, `services/api/tests/test_staff.py`, `services/review/public/{review.js,review.css}`. Modify `services/review/public/index.html`, `services/review/test/page.test.ts` (it now has a form, but still loads nothing from other sites).

**Produces:** `python -m app.staff add <name> <role>` prints a token once and stores its digest. On port 8766: `POST /staff/session`, `GET /staff/proposals`, `GET /staff/blobs/{sha256}`, `POST /v1/reviews` with `{proposal, expected, action: "write" | "approve" | "return" | "publish", release?, reason}`.

- [ ] **Step 1: Tests:**
  - No session gives 401, the wrong role 403, an old `expected` 409.
  - **`test_an_author_cannot_approve_their_own`**, also when that person has both roles, and also after somebody else edits one word: the approval is tied to the digest of the release text.
  - Publishing adds the event, its release and the action log together or not at all. Publishing twice adds one event.
  - `test_the_server_checks_the_release_like_the_phone`: a wrong date, a made-up release in `public-1` and an unknown claim ID are refused. The check runs `readRelease` from core through a small Node script, so there is one set of rules.
  - A request with a foreign `Origin` is refused. The cookie is `HttpOnly` and `SameSite=Strict`.
  - `/staff` and `/v1/reviews` give 404 on the **public** app.
  - Captured pages are shown as plain text. PDFs open with `Content-Security-Policy: sandbox`.
- [ ] **Step 2:** Page: a list with the most overdue first, then one proposal with both versions side by side, changed words marked, original address, times, missing evidence, a small form for the new value or date with the exact quote, and the notes in English and Hindi. "Overdue" appears when `due_at` has passed, and names the stand-in.
- [ ] **Step 3:** Tests pass, and I open it in a browser once and walk through write, approve and publish. Commit.

### Task 7: Which source is this paper about?

**Files:** Create `packages/core/src/directory.ts`, `packages/core/test/directory.test.ts`. Modify `packages/core/src/index.ts`.

**Produces:**

```ts
export function readDirectory(text: string): Directory | null;                 // strict, like readRelease
export interface Reference { text: string; page: number | null; line: number | null }
export type Resolved =
  | { kind: 'exact'; source: string; by: 'link' | 'identifier' | 'address' | 'former-address' }
  | { kind: 'choose'; sources: string[] }
  | { kind: 'approximate'; source: string; why: 'name-only' }
  | { kind: 'unavailable'; why: 'no-reference' | 'not-in-directory' };
export function resolveSources(linked: readonly string[], references: readonly Reference[], d: Directory): Resolved[];
export type WatchState = 'checked' | 'unable' | 'overdue' | 'stale' | 'paused' | 'unavailable';
export function watchState(s: DirectorySource | null, directoryExpires: string, now: string): WatchState;
```

- [ ] **Step 1: Tests:**
  - An existing link gives `exact`. An ONS address in the text gives `exact`, also with `http`, `www`, a trailing slash, `/pdf`, or the Welsh host `cy.ons.gov.uk`. An old address in `formerUrls` gives `former-address`.
  - A name with no year, where two years exist, gives `choose`. One name alone gives `approximate`, never `exact`.
  - No reference gives `no-reference`. A publisher we do not watch gives `not-in-directory`.
  - An address with a token or a query (`?key=...`) is matched without it, and the result never contains it.
  - `watchState`: a failure newer than the last success is `unable`; an expired directory is `stale`, even if every source says `ok`; review past its limit is `overdue`.
- [ ] **Step 2:** Implement. No percentages and no fuzzy scores. Tests pass. Commit.

### Task 8: Run it all, with a site we may break

**Files:** Create `services/api/app/worker.py`, `scripts/test-source.mjs` (made-up site on `127.0.0.1:8770`), `scripts/make-test-notice.py`, `packages/fixtures/feed/test-source/`, `scripts/phase7-server-test.mjs`. Modify `services/api/serve.py` (uvicorn, ports 8765 and 8766, both on `127.0.0.1` only), `services/api/app/main.py`.

- [ ] **Step 1:** The made-up site has one notice, marked as made up, that continues the demo: "moved to Wednesday, December 23, 2026". Commands: `replace` (new content at the same address), `break` (empty list), `down`, `restore`.
- [ ] **Step 2:** `phase7-server-test.mjs` runs the whole chain in under a minute, on a temporary database, with its own clock: first check, `replace`, proposal, write, approve by the other account, publish, then check the manifest and chain with the code from core. Then `break`: the state is `failing`, and the last good version is still there.
- [ ] **Step 3:** The same for the real pair: ONS v1, then the current page. It must find the change, and the published release must equal the existing `ons-tus-2024.2024-11-21`, apart from the note on the earlier edition.
- [ ] **Step 4:** Monitoring as one line per source from `python -m app.worker status`: failing fetches, waiting reviews, overdue ones, time from detection to release. Private delays are **not** counted on the server.
- [ ] **Step 5:** Limits on the public app: 60 requests a minute per address and 600 in total, then 429 with `Retry-After`. Behind the tunnel, all phones may appear as one address, so the total limit is the one that counts there.
- [ ] **Step 6: One live run, by hand.** First read both sites' terms of use. If one forbids this, its live check stays off. Then each source once. Write the time and result into the sign-off sheet. An unchanged page proves **only** that checking works. A real change is "not yet observed" until one happens.

---

## Part B: after Phase 6 is merged

### Task 9: Merge, then only signed updates

**Files:** Modify `apps/mobile/src/updates-core.ts`, `updates.ts`, `apps/mobile/modules/vault/android/.../PublicFeed.kt`, `VaultModule.kt`, `modules/vault/src/index.ts`, `packages/store/src/{migrations,public}.ts`, `apps/mobile/plugins/android.ts`, `apps/mobile/test/{world,updates.test}.ts`, `scripts/build-apk.sh`, `scripts/apk-rules.ts`.

**Produces:** `Tools.verify: Verify`; native `verifyFeed(key, text, signature): Promise<boolean>`; public step with `feed_manifest(bundle PRIMARY KEY, seq, text, kept_at)`, `directory(id = 1, digest, text, kept_at)` and `withdrawn_key(key PRIMARY KEY, since)`; `CheckResult` problems extended with `ManifestProblem`.

- [ ] **Step 1: Merge.** Merge `main`, with Phase 6 in it, into `phase-07`. Read Phase 6's real migrations and link format, compare with section 1, and correct this plan if they differ. All old tests pass before anything new is written.
- [ ] **Step 2: Tests:**
  - An unsigned, changed, rolled-back or gapped answer is refused (SYS03): nothing is kept, the last good check stays, and the failure is noted.
  - The manifest is checked **first**, then all event pages up to its `seq` against the chain, then releases. A connection lost in the middle keeps only whole, checked pages.
  - An expired manifest is a failed check, never "nothing new".
  - The packaged demo still loads in airplane mode without a signature. The same files **from the network** without a signature are refused.
  - A Phase 6 database upgrades, and the update kept earlier is still there and still counts in the chain.
  - Two phones with different papers send exactly the same requests.
- [ ] **Step 3:** The address comes from the build: `UNFOLDIT_FEED_HOST`, by default `http://127.0.0.1:8765`. Any other address must be `https`. Public keys are fixed in the Kotlin code: `k1`, and `k2` as the spare. The private key of `k2` is stored apart from `k1`.
- [ ] **Step 4:** `pnpm test`, `pnpm typecheck` and `uv run pytest` at the same time. Commit.

### Task 10: Watching a saved paper

**Files:** Create `apps/mobile/src/watch.ts`, `apps/mobile/src/screens/watch.tsx`, `apps/mobile/src/i18n/{watch.en,watch.hi}.ts`, `apps/mobile/test/watch.test.ts`. Modify `packages/store/src/{migrations,vault}.ts`, `screens/{case,document,updates}.tsx`, `App.tsx`, `i18n/index.ts`.

**Produces:**

```ts
export const WATCH_STEP: Step;  // watch(case_id -> case_ ON DELETE CASCADE, source_id, coverage 'exact'|'approximate', chosen_at, stopped_at, PRIMARY KEY (case_id, source_id))
Vault.watch(caseId, source, coverage): Promise<void>; Vault.stopWatch(caseId, source): Promise<void>; Vault.watches(caseId?): Promise<WatchRow[]>;
export function linkedSources(c: OpenCase): string[];                 // the claim ID up to the first '/'
export function watchView(c: OpenCase, d: Directory | null, now: string): WatchCard;
```

- [ ] **Step 1: Tests:** saving a paper starts no watch; a watch starts only after a tap; `choose` starts none until one is picked; deleting the case deletes its watches; no watch is ever in the public database; with no directory yet the card says "not checked yet"; a rejected link is not offered as a source.
- [ ] **Step 2: The card on a saved paper:**

| Situation | English text |
|---|---|
| Exact | "✓ Watching: {title}. Last checked {date}. Next check about {date}." |
| Approximate | "◐ Probably this source, matched by name only: {title}." Buttons: "Watch it" and "Not this one" |
| Several fit | "? More than one source fits. Which one is it?" |
| Source fails | "! Unable to check since {date}. Last good check: {date}." |
| Review late | "! Something changed at the source. A person has not finished checking it." |
| Directory too old | "! This phone has had no fresh list since {date}." Button: "Try again" |
| Not known | "– Monitoring unavailable. Your paper is saved, but UnfoldIt does not check its source." |

- [ ] **Step 3:** One line stays under every watch until Phase 8: "UnfoldIt checks when you open it and tap Check for updates." This is true today. The Updates screen lists all sources with their different states. The made-up source is in the directory of `demo-1` only, and only UnfoldIt Test shows that directory.
- [ ] **Step 4:** Tests pass, Hindi has the same keys. Commit.

### Task 11: Reachable on mobile data

- [ ] **Step 1:** Tests: the public app has exactly the known addresses and only `GET` for updates; the staff port is bound to `127.0.0.1`; the log holds address path, status and time, and no installation token.
- [ ] **Step 2: Ask the owner,** then `cloudflared tunnel --url http://127.0.0.1:8765`. Check from outside that `/staff` and `/v1/reviews` give 404.
- [ ] **Step 3:** Build UnfoldIt Test with that address. Turn Wi-Fi off and the cable out, and check for updates on mobile data. Stop the tunnel afterwards. The app then says "unable to check".

### Task 12: Phone check, sign-off and merge

- [ ] **Step 1:** Build with `UNFOLDIT_GRADLE_WORKERS=6 scripts/build-apk.sh selftest` and `check-apk.mjs`, and install **UnfoldIt Test** only. The normal app is built by whoever holds the original key.
- [ ] **Step 2:** All tests of section 6 and the phone check of section 7.
- [ ] **Step 3:** `docs/signoff/phase-07.md`: build ID, results, what failed, what was not tested, the one live run, who played which review role.
- [ ] **Step 4:** Push `phase-07`. **Merge into `main` only after the owner's yes.** Phase 8 starts from there.

---

## 6. All the tests, in one place

| What | Command |
|---|---|
| Core, store, app, scripts | `pnpm test:packages` |
| Types | `pnpm typecheck` |
| Server | `cd services/api && uv run pytest` |
| Whole chain on this PC | `node scripts/phase7-server-test.mjs` |
| Sources, secrets, bundles | `pnpm test:sources`, `pnpm test:git`, `pnpm test:public` |
| APK | `node scripts/check-apk.mjs <apk> <app-id>` |

They do not depend on each other, so run them at the same time.

| Master plan requirement | Task |
|---|---|
| Silent change at the same address | 4, 8 |
| Broken page never replaces a good version | 2, 4, 8 |
| Unsigned, rolled-back or gapped events refused (SYS03) | 5, 9 |
| A document cannot make the server fetch an address | 2, 4 |
| Two-account isolation: phones look the same, staff cannot approve their own | 6, 9 |
| Article and dataset tracked separately | 1 |
| Missing citation, renamed address, duplicate series, unreachable issuer | 7, 10 |
| Independent review, overdue, stand-in | 6 |
| Key change and withdrawal | 5, 9 |

## 7. Your phone check

1. **Same address, new content:** I run `replace` on the made-up site. You see the proposal, one person writes it, the other approves. Tap "Load the next demo update" in the demo: the date moves to 23 December, marked as made up.
2. **Broken source:** I run `break`. After the next check, the made-up source, listed only in UnfoldIt Test, says "Unable to check since…" and never "no change".
3. **Known paper:** open the ONS text and tap Watch. It names the ONS source and the last check.
4. **Unknown paper:** open your hostel notice. It says "Monitoring unavailable".
5. **Mobile data:** Wi-Fi off, cable out. "Check for updates" works. After I stop the tunnel it says it is unable to check, and saved papers still open.
6. **Old things:** the 90-second demo in airplane mode, a scanned paper and Listen still work.

## 8. What is needed from you

| What | When |
|---|---|
| Yes or no to the five decisions in section 4 | Before Task 1 |
| Tell Tarun about section 1, above all the link format and the migration order | Now |
| Who writes and who approves | Before Task 6 |
| Yes to opening the tunnel | Task 11 |
| Phase 6 merged into `main` | Before Task 9 |

## 9. Risks and known limits

| Risk | Answer |
|---|---|
| Phase 6 changes how links are stored | Only `linkedSources` changes. Checked first thing in Task 9 |
| DU rebuilds its site | The source shows "unable to check". The adapter is one small file |
| A site blocks us or forbids checking in its terms | We stop checking it and keep the recorded test. I read both sites' terms before the live run |
| The tunnel address changes before the presentation | Start it once, build, and leave it running. The cable is the fallback |

- Until Phase 8 nothing is checked while the app is closed, and there are no notifications.
- Two publishers are watched. For every other paper, "monitoring unavailable" is the honest answer.
- A signature proves that UnfoldIt sent an update. It does not prove that the publisher was right.
- No natural change has been observed yet, and we do not claim one.

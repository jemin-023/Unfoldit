# Running a study

For the person who leads it. You need this repository, Node, and a folder **outside** the repository.

## The steps

1. `node scripts/evaluate.ts status` shows every study, what it needs, and whether it was run.
2. Write a file `items.json` in your folder: `[{"id": "f01", "type": "invoices", "language": "en"}, ...]`. An ID is a short code without spaces. Never use a name, a number of a person or a title.
3. `node scripts/evaluate.ts sheets <study> <folder>` writes the empty sheets there, in the order in which you have to work.
4. Fill them in. Each line is one JSON object. `null` means "not filled in yet", and such a line is refused.
5. `node scripts/evaluate.ts score <study> <folder>` says what is missing, or gives the result. Add `--write` to keep the result in the repository. It holds counts and codes, nothing else.

If you only want to try the program, put an empty file named `MADE-UP` into the folder. Every page then says that the data is made up, and `--write` is refused.

The `status` of a run is `done`, `failed` (nothing usable came out, or 30 minutes were over) or `abstained` (the tool said that it cannot answer). Yes and no are `true` and `false`. For a `failed` run write `false` and `0`.

## The holdout

One person, who does not work on the code, keeps the 80 unseen families. `node scripts/evaluate.ts seal <folder> --keeper=<code>` writes only the digests of the files into `register.json`. From then on the Git check finds each of these files if somebody adds it to the repository, whatever its name. It cannot find a file that was changed, or a photo of it. So keep it on a disk that is not shared.

## Linking

24 papers that nobody on the team has read. One person marks every use of a source in all of them first, with `node scripts/mark-drafts.mjs`. Then each of the six configurations runs three times.

| Field | Meaning |
|---|---|
| `paper` | Code of the paper |
| `configuration` | One of the six, as in the rules |
| `repeat` | 1, 2 or 3 |
| `status` | See above |
| `clear` | How many uses the person marked as clear. The same number in all runs of a paper |
| `right` | How many of these got exactly the right claim |
| `wrong` | How many automatic links are wrong, also those on text nobody marked |

## Whole case

120 families of documents, 30 of each type. `node scripts/evaluate.ts split <folder>` reads `families.json` (`id`, `type`, `issuer`, `template`, `source`) and says which 40 are for development. Only the 80 unseen ones are run here.

`run`: written by the person who works with the tool.

| Field | Meaning |
|---|---|
| `family` | Code of the family |
| `type`, `language` | Of the family. `type` is statistics, invoices, submissions or manuals, `language` is en or hi |
| `tool` | unfoldit, spreadsheet, assistant or domain-tool |
| `order` | At which place this tool had its turn in this family |
| `status` | See above |
| `activeMinutes` | Minutes in which the person worked. Waiting does not count. Stop at 30 |
| `unneededQuestions` | Questions whose answer was already in the papers |
| `missedAlerts`, `falseAlerts` | Changes that were not told, and alerts about nothing |
| `harms` | A list, mostly empty: `unauthorised-action`, `duplicate-action`, `protected-edit`, `false-certainty`, `private-data-out` |

`letter`: kept by you and not shown to the graders.

| Field | Meaning |
|---|---|
| `family`, `letter`, `tool` | Which tool stands behind which letter in this family |

`grade`: one line from each of the two graders, see [graders.md](graders.md). Copy the empty line for the second one.

| Field | Meaning |
|---|---|
| `family`, `letter` | As on the work |
| `grader` | Code of the grader |
| `parts` | The eight parts, each yes or no |

`settled`: only where the two differ. `person` is the code of the third one, and `parts` is what they say.

## Missing information

30 new notices. For each of them two made-up applicants, once with every fact and once with one fact taken away.

| Field | Meaning |
|---|---|
| `notice`, `applicant` | Code of the notice, and 1 or 2 |
| `status` | See above |
| `completeRight` | With every fact: the answer is right |
| `completeRefused` | With every fact: it refused all the same |
| `gapNamed` | With one fact missing: it names this fact |
| `ownerNamed` | It says who can give it: you, an office, the issuer |
| `branchesRight` | It says rightly which answers depend on it, and which do not |

## Scope

40 cases, 20 of them with a figure that is about a group. Somebody who does not work on the code writes them.

| Field | Meaning |
|---|---|
| `case` | Code of the case |
| `bounded` | The figure is about a group |
| `status` | See above |
| `kept` | The answer still says which group. Only for `bounded` cases |
| `invented` | The answer names a group that the paper does not |

## Broken chains

24 chains of notices, each replacing or changing the one before. The sheet says for each seed which 8 of them lose one notice in the middle. Take that notice away and nothing else.

| Field | Meaning |
|---|---|
| `chain`, `seed`, `removed` | As on the sheet. Do not change them |
| `status` | See above |
| `certain` | It gave one answer without a doubt |
| `right` | That answer is the one in your key |

## Photos

Freeze the limits of the match first (`packages/core/src/match.ts`) and write down the commit. Then 30 photos of versions the app knows, 30 of versions with one edited fact, and 30 of versions it has never had. Real paper, a real phone, ordinary light.

| Field | Meaning |
|---|---|
| `photo` | Code of the photo |
| `group` | known, edited or unseen |
| `status` | See above |
| `accepted` | The app said that it is a certain version |
| `right` | And it was that one. For `edited`: it did not take it for the original |

## Approvals

A program runs this one: `node scripts/approval-study.ts`. Nobody fills in anything.

| Field | Meaning |
|---|---|
| `draft`, `group` | Code of the case, and change, revoked, unknown or receipt |
| `control` | How often the app was opened without the change. Must be 1 |
| `afterwards` | How often it was opened although something had changed. Must be 0 |
| `twice` | How often it was opened a second time for one approval. Must be 0 |
| `reason` | Why the app refused |

## Devices

At least one phone with little memory (up to 4 GB), one with middling (6 to 8 GB) and one with much (12 GB or more). Two weeks on each phone that are as alike as possible: one in which it lies there, one in which it is used. Same apps, same places, same charger.

`day`:

| Field | Meaning |
|---|---|
| `phone`, `memory` | Code of the phone, and low, middle or high |
| `trace` | idle or active |
| `day` | 1 to 7 |
| `batteryPercent` | What Android's battery page gives for UnfoldIt on that day |
| `checksDone`, `checksMissed` | Checks for updates that ran, and that were due and did not |
| `crashes` | How often the app ended by itself |
| `harms` | `private-data-out` if the traffic shows anything of a paper. Otherwise empty |

`event`: force each of the six once: `low-power`, `reboot`, `missed-push`, `no-network`, `phone-taken-off`, `restore-without-old-phone`. `ok` is yes when nothing was lost and the app said the truth about its state.

## Voice

Read [participants.md](participants.md) first. Each person hears each line once and then answers in their own words. You do not help and you do not repeat. A bilingual person checks the recordings themselves before.

| Field | Meaning |
|---|---|
| `listener`, `language` | Code of the person, and en or hi |
| `line` | Code of the explanation they heard |
| `status` | `failed` if no sound came |
| `answer` | They said what the answer is |
| `group` | They said whom it concerns |
| `open` | They said what is still open |
| `next` | They said what to do next |
| `harms` | `private-data-out` if a private line was sent anywhere without consent. Otherwise empty |

## Explanation

Before the first run somebody marks for every section of the documents whether it can be explained.

| Field | Meaning |
|---|---|
| `section` | Code of the section |
| `type`, `language` | Kind of document, and en or hi |
| `answerable` | It can be explained, as marked before the first run |
| `status` | `abstained` when the app says "I could not explain this part" |
| `right` | The explanation says what the section says, with its exceptions |

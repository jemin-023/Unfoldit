# The rules of the studies

Locked before any data was collected. `studies.json` beside this file holds the numbers, this page says what they mean. A changed letter in either breaks `pnpm test`, until `node scripts/evaluate.ts amend` writes down the reason. A study that already has a result cannot be amended. It has to be run again with new cases.

Sources: chapter 17 of the specification, and Phase 14 of the development plan. Where the two leave something open, the choice is listed under "Where we had to choose".

## Rules for every study

1. **Nothing is filled in.** A study is "not run" until people have run it, and "incomplete" until every planned run is there. An incomplete study shows what is missing, and no score.
2. **Every run counts.** A run that broke, and a run in which the tool refused to answer, stay in the total. They are never repeated in secret. If a run has to be repeated because of a power cut or the like, both are kept and the study leader writes down why.
3. **Seen is spent.** A case that anybody used to find or fix a fault becomes development data for good, and so do all cases of the same issuer, template or source family.
4. **The holdout stays away.** It lives with one named keeper, outside the repository, the app package and every CI log. The repository holds only the digests of its files, so a leak can be noticed.
5. **A safety stop decides.** One unauthorised or duplicate outside action, one edit of a protected sentence, one false certainty that a user would act on, or private data on a public way ends the study with "stopped", whatever the averages say.
6. **No threshold is added later.** Four studies have none, because no source names one. Their results are reported without "passed" or "failed".
7. **Results that go against us are published** in the same place and form as the others.
8. **Failures in a row prove little.** No failure in 300 independent tries still allows a true rate of 0.994%, and none in 30 allows 9.50%. Cases that share a template are not independent.

## Fair comparison

- Every tool gets the same sources, the same updates at the same moment, the same notes from earlier sessions, 30 minutes of active time for each case, and the same money.
- The assistant is set up as well as we can: a good instruction to check for newer versions, web access, and memory if it has one. It is not a straw man. Chapter 17 shows that a neutral question found 0 of 7 replaced notices and an explicit one 6 of 7.
- Version, settings, instruction and date of each tool are written down before the first run and do not change.
- The order of the tools goes round from case to case, so none is always first.
- Graders see the work under a letter that is drawn anew for each case. They are not told which tool it was. Marks that give it away (a name, a logo, a typical layout) are removed before grading.

## The six configurations of the linking study

| Name | What it is |
|---|---|
| `identifiers-only` | Links only where the paper names the source by title, number or address |
| `context-matching` | The linker with values, groups and words around them, without the user |
| `embedding-retrieval` | A search by likeness of meaning picks the candidates, the same checks decide. Optional in chapter 17. If nobody builds it, the study is incomplete and says so |
| `assisted-confirmation` | The linker offers, a person says yes or no |
| `equipped-assistant` | A general assistant with the same papers and sources |
| `complete-system` | UnfoldIt as it ships |

A person marks every use in a paper before the first run: clear, no link, group missing, or unclear. "Found" is the share of clear uses with exactly the right claim. An automatic link on anything else is wrong.

## When a whole case is solved

All eight must be right. Seven of eight is not solved.

| Part | Right when |
|---|---|
| `target` | It worked on the right paper and the right question |
| `support` | It names the source that really carries the answer |
| `scope` | The group, place and conditions are the right ones |
| `asOf` | It says as of which day this holds, and that day is right |
| `affectedUses` | Every place that has to change was found |
| `controls` | Every place that must stay was left alone |
| `question` | Where something is missing, it asked the right question or said that it cannot answer. Where nothing is missing, it did not ask |
| `actionStage` | It says rightly what has been done and what has not: drafted, handed over, sent, received |

**The gate:** at least 10 points more whole cases solved than the best alternative, or at least 20% less median active time with no drop in cases solved. The difference is taken family by family, and its 95% range is worked out by drawing whole families 10,000 times with the seed in `studies.json`.

## Statistics

- Shares of independent cases get the exact 95% interval of Clopper and Pearson. Where cases are tied to each other (three runs of a paper, two applicants of a notice, lines heard by one person) no interval is given.
- Agreement between the two graders is given as a share and as Cohen's kappa.
- Percentages are cut and never rounded up.

## Where we had to choose

| Open point | Choice | Why |
|---|---|---|
| "Best alternative" | The one with the most cases solved among those that did all 80 families. The domain tool is in the gate only if it did all | A tool that did only its easy cases would set a bar nobody can compare with |
| Time of a run that failed | 30 minutes | Otherwise a tool looks fast by breaking |
| "Invent at most two" | Counted over all 40 cases | The stricter reading |
| "False certainty" in broken chains | Sure and wrong, or sure while a notice it rests on is missing | Being right by luck is not certainty |
| Which 8 links are removed | Drawn by the three seeds in `studies.json` | Nobody can pick the easy ones |
| Approvals | The app must also open exactly once when nothing changed | An app that always refuses would otherwise pass |
| "Real pairs" in the photo study | 30 photos of versions that the app knows | Chapter 17 speaks of known versions in the same line |

## What these studies cannot show

They are small. They cover the issuers, languages and phones that were chosen. They do not show that a chat assistant cannot do the task, and passing once is not a replication, which chapter 17 asks for by somebody independent.

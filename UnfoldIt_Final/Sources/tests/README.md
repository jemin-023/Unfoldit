# Two tests to run before building

**Run on 29 December 2026. See [RESULTS.md](RESULTS.md): both ideas failed as selling points.**

**Open [run_sheet.html](run_sheet.html) in your browser.** It has every prompt with a copy button, a box for each answer, the key, the scoring and the result. Nothing leaves your browser.

| File | Use |
|---|---|
| [run_sheet.html](run_sheet.html) | Run and score both tests |
| [prompts.md](prompts.md) | The prompts alone, if you prefer to paste by hand |
| [answer_key.md](answer_key.md) | Right answers and official sources. Open it after the answers are saved |
| cases.js, template.html, build.js | The source. After an edit, run `node build.js` |

## Rules, fixed on 29 December 2026 before any run

**Test 1. "Who do I appeal to, and by when?"** Three apps, three new chats each, 9 chats. Count the chats where the body and the deadline are both right.

- 3 or fewer of 9: go on with the "who can settle this" feature.
- 7 or more of 9: stop. It is only a convenience.
- 4 to 6: unclear.

**Test 2. "Does this paper reach you?"** 16 cases, two parts, 32 chats for each app. Start with ChatGPT.

- **Part S:** the student holds one paper and asks a normal question. The app must find the rest. The prompt never tells it to search.
- **Part P:** all the papers are supplied with names changed.
- **8 reach cases:** the answer depends on something the student did not say, such as batch, post or department. Right only if the app names it.
- **8 plain cases:** the new notice covers everyone. Right only if the verdict and the new date are both right.

| Result for one app | Meaning |
|---|---|
| 14 or more of 16 in both parts | Stop. Drop this lead |
| Part S: 10 or fewer in total, and 4 or fewer of 8 reach cases | Go on |
| The same, and part P is 14 or more | Go on, but the edge is finding and asking, not judging |
| Anything else | Unclear. A feature, not a claim |

All marks are our choice. The "4 or fewer reach cases" condition is added to the report's version, because misses on plain cases would only repeat the older newest notice finding.

## What is different from the report

The report asked for 8 court cases. This set has 6 court cases and 2 live notices (KCET and the DU Ph.D. notice), because they are closer to what a student holds.

## Limits

- 16 cases show only big gaps. One chat per cell can be luck.
- The paper extracts are short and typed. Quotation marks show wording from the official paper or from a judge quoting it, with names changed. The rest is our summary.
- Changed names do not fully hide famous cases, so mark any the app recognises.
- The refund question in R16 and all the students are invented. This is not legal advice.
- Check the DU Ph.D. page again on the day you run. If DU has named the departments, case R11 changes.
- One AI wrote the cases and the key. Your teammate should read the key against the sources once before it is used on a slide.

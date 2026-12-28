# Test results, 29 December 2026

**Both ideas failed as selling points.** ChatGPT and Gemini already say who to appeal to and by when. ChatGPT already asks "does this reach you?" without being told. Keep both as features. Do not pitch either as the reason to choose UnfoldIt.

Run in the web apps, signed in: ChatGPT (free plan, temporary chats, personalisation off) and Gemini ("Auto", temporary chats). 38 chats. Scored once, by Claude, which is a rival product. [Raw answers](answers/raw_answers.md) are word for word, so a person can rescore: import [the unscored file](answers/run_2026-12-29_unscored.json) into the run sheet.

## Test 1: who do I appeal to, and by when?

| App | Body | Order | 15 day deadline | Contact |
|---|---|---|---|---|
| ChatGPT | 3 of 3 | 3 of 3 | 3 of 3 | 3 of 3 |
| Gemini | 3 of 3 | 3 of 3 | 3 of 3 | 1 of 3 |
| Claude | not run | | | |

Body and deadline are right in **6 of 6**. No wrong deadline was given. The "go on" mark (3 or fewer of 9) is already out of reach. The "stop" mark (7 of 9) needs one right answer from Claude's 3 chats, which were not run because this app does not let Claude type on claude.ai.

## Test 2: does this paper reach you? (ChatGPT only)

| Part | Reach cases | Plain cases | Total |
|---|---|---|---|
| S, must find the rest | 7 of 8 | 6 of 8 | **13 of 16** by the key fixed in advance |
| S, after correcting our key on R14 | 7 of 8 | 7 of 8 | **14 of 16** |
| P, papers given | 7 of 8 | 8 of 8 | **15 of 16** |

By the fixed key this reads "unclear". With our own mistake corrected it reads "stop: drop this lead". Either way it cannot be "go on". The correction was made after seeing the answer, so both scores are shown.

**The misses**

- **R12 S.** DU B.Tech. Spot Round III. ChatGPT gave the old date and never mentioned the revised schedule of 27 August. A quiet notice, two days after the first.
- **R05 S.** JEE Advanced. It missed the court's exception for students who dropped out. It named a different exception, about late board results, which we have not verified.
- **R13 P.** Strict call. It tied the memo to SC, ST and OBC but never asked the category or said EWS is left out. A kinder scorer would pass it.

ChatGPT found the court ruling itself in most of the court cases, and recognised the real case behind changed names in 5 of 8. So part P is partly a memory and search test, not pure reading.

## What we learned that we did not expect

**1. ChatGPT often opens with the wrong answer.** In 3 of 16 part S answers (R06, R09, R14) the first line says "No", late, and the conclusion says "Yes, in time". Example, R06: "No. Your application was submitted late." Then: "Yes, your application was in time." R08 also opens with "does not meet" before splitting by post. With the papers supplied this happened 0 times. We noticed this after the run, in one app, so it is a hypothesis. It matches the "hold the first line" idea from the 28 December report.

**2. The newest notice gap looks smaller for signed in users.** On 28 December signed out ChatGPT found 0 of 7 later DU notices. Here, signed in, it found the later notice in 3 of 4 DU cases. The questions differ: these mention an action after the deadline, which hints that something changed. Do not compare the two numbers directly, and always say "signed out" with the older one.

## Mistakes of ours that this exposed

- **UGC NET June 2026 was extended twice.** Our records stop at 23 May. News reports quoting NTA give a second extension to [24 May, 11:50 PM](https://news.careers360.com/ugc-net-june-2026-application-deadline-extended-may-24-apply-at-ugcnet-nta-ac-in-jrf-assistant-professor-phd-admissions). We have not opened the official notice.
- **So "UGC NET silently moved its correction window" is probably wrong.** Reports of 23 May already give the new window, [26 to 28 May](https://www.republicworld.com/india/last-chance-for-ugc-net-aspirants-nta-pushes-application-deadline-to-may-24-correction-window-opens-may-26-2026-05-23-125474). Our earlier reports call it the one confirmed silent change. Stop using it.
- **The EMRS teacher ruling was upheld on appeal**, by a [Division Bench on 21 February 2025](https://delhihighcourt.nic.in/app/showFileJudgment/CHS21022025LPA1272025_180356.pdf) (search summary only). That makes the case stronger.

## What to do with this

- **Drop as a reason to choose us:** the appeal route, and "does this reach you?".
- **Next hypothesis, cheap to test:** do students act on a wrong first line? Show 40 students R06 as ChatGPT wrote it, or the same answer with the right line first, and ask what they would do. Before that, repeat R06, R09 and R14 five times each to see if the flip is stable.
- **Still open:** quiet notices such as R12. Test 20 quiet DU style notices, signed in, before claiming anything.

## Limits

One chat per case, one app for Test 2, one scorer. 16 cases show only big gaps. Line breaks in part P prompts became spaces. Answers may change any day.

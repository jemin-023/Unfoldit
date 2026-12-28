# Pilot: can a changed notice be matched to the one it changes when the link is hidden?

28 December 2026. Files: [PROTOCOL.md](PROTOCOL.md) (written before any notice was opened for this pilot, though we already knew the earlier change table and the Delhi University chain; amendments dated), [notices.json](notices.json), [build_data.py](build_data.py), [score.py](score.py), [results.txt](results.txt). Single coder, hand-typed fields.

## What we found

1. **With the reference and the old date both hidden, the parent was usually still found.** Our pre-set rule got 30 of the 33 links that have independent evidence. "Latest earlier notice from the same issuer" got 13.
2. **The same rule failed its own pass mark.** It gave a false parent to 14 of 40 notices that change nothing; the limit was 4. Matching on programme + session + event got 29 of 33 with 6 false, which also fails.
3. **A reference number with its serial left blank misleads the matcher.** 33 of 64 changes print the same number string as their parent, but in 26 of those the serial is blank (Delhi University, Karnataka). Treating them as "no number" cut false parents from 14 to 6 and found 3 more links. 13 of the 14 were Delhi University notices. Complete numbers made no difference here: only 7 matched, and those were reused file numbers.
4. **Most misses come from what the notice leaves out about itself.** Five of the seven children missed by programme + session + event do not print the session or the round.
5. **An explicit citation is not a safe link either.** Only 19 of 64 cite their parent's date. Both NCHM JEE extensions ([January](https://nta.ac.in/Download/Notice/Notice_20260115163131.pdf), [March](https://nta.ac.in/Download/Notice/Notice_20260325204921.pdf)) cite a notice "dated 25 December 2025"; the [notice on file](https://nta.ac.in/Download/Notice/Notice_20251226164653.pdf) is dated 26 December, and the March one replaces the January extension without citing it. Seven cite a date on which that issuer put out more than one notice in our set.

## The data

121 notices from 12 issuers, all opened by us (82 as page images, 39 from the text layer or web page). Delhi University has 51 and NTA 35, so they dominate.

| Group | Count |
|---|---|
| Change notices whose parent we read | 64 |
| of these, parent cited (T1) | 19 |
| old value quoted and equal to the parent's (T2) | 14 |
| **link inferred by us (T3)** | 31 |
| "Orphans": change notices whose earlier version we did not read | 16 |
| Notices that change nothing | 40 |
| Excluded | 1 |
| Hard non-pairs, same issuer, 120 days or less | 1,456 (combinations, so not independent) |

T3 labels use the same facts as the matching rule, so their score is partly circular. **Use the T1+T2 column.** Not read: three PIB scholarship releases (HTTP 403) and Haryana's 21 May letter (the only link we had opened a 2018 circular). Four sources overwrite the page in place, so there is no later notice to link at all.

## Link to the right parent (reference and old value hidden)

| Rule | Correct, T1+T2 (33) | Correct, T3 (31) | False parent (40 no-change notices) | False parent (16 orphans) |
|---|---|---|---|---|
| Latest earlier notice, same issuer | 13 | 9 | 34 | 10 |
| **Pre-set vote, 3 of 5 signals** | **30** | 25 | **14** | 3 |
| Vote, blank serial treated as no number | 30 | 28 | 6 | 1 |
| Programme + session + event, latest | 29 | 28 | 6 | 0 |
| Post hoc: same, and the value must differ | 29 | 28 | 1 | 0 |
| Post hoc: same, and skip fields the child omits | 32 | 30 | 1 | 0 |

The last two rules were written after seeing the errors, on the same notices. Treat them as the hypothesis for a fresh test.

**Hiding the links cost little.** The vote found 33 of 33 with nothing hidden, 32 with the reference hidden, 30 with both hidden. When present, the quoted old value was the cleanest signal: 27 of 66 true pairs, 0 false in 1,456.

### Which signal carries it (both hidden)

| Signal | Alone: true pairs (66) | Alone: false pairs (1,456) | Vote without it: correct T1+T2 / T3 / false on 40 |
|---|---|---|---|
| (all five) | 64 | 372 | 30 / 25 / 14 |
| Programme + session + event | 60 | 22 | 20 / 17 / 14 |
| Same slot, different value | 65 | 931 | 23 / 19 / 4 |
| Within 45 days | 62 | 733 | 25 / 21 / 4 |
| Subject similarity | 36 | 29 | 29 / 23 / 12 |
| Reference number | 33 | 859 | 30 / 28 / 6 |

By the test we set in advance (removing the signal loses at least 3 correct links, or adds at least 3 false ones), **three signals carry the match on T1+T2**: programme + session + event (10 lost), a different value in the same slot (7 lost) and closeness in time (5 lost). Subject similarity passes only if T3 links are counted (1 lost, 3 in all). The reference number does not pass.

Programme + session + event is the strongest, and the only one of the three that is useful alone. Two of the three are partly circular: we label by programme, session and event, and a true pair is defined by a changed value, so 65 of 66 is expected. The threshold stays at 3 when a signal is removed, so part of each drop is the stricter bar. Pairwise counts are out of 66 because two notices accept two parents.

### Failures worth showing

- **UGC NET, [26 May 2026](https://nta.ac.in/Download/Notice/Notice_20260526121738.pdf):** a routine "Correction in particulars" notice moves the window from 25 to 27 May to 26 to 28 May and never says so. The [CSIR NET notice](https://nta.ac.in/Download/Notice/Notice_20260622151619.pdf) uses near-identical wording and changes nothing. Only comparing the values separates them.
- **Delhi University one-year PG:** "Round I" on [12 August](https://admission.uod.ac.in/userfiles/downloads/2026/12082026_One-Year-PG-Schedule_Round-II_compressed.pdf) covers different courses from "Round I" on [4 August](https://admission.uod.ac.in/userfiles/downloads/05-08-2026-PG-One%20year%20schedule.pdf). Every rule in the table gives it a false parent. Only the course list shows it is not a change. This is a scope problem, not a linking problem.
- **CUET UG, [6 May 2026](https://nta.ac.in/Download/Notice/Notice_20260506224834.pdf):** it supersedes "the Public Notice dated 05 May 2026", but two CUET UG notices carry that date.

## Detecting a change, and ordering the chain

- **We cannot give a detection rate.** Words such as "extension", "revised" or "re-opening" in the subject caught 56 of 64 changes and 11 of 16 orphans, with 0 of 40 false, but we chose the notices partly by those same words. Silent changes exist (UGC NET, 26 May) and we cannot say how common they are.
- **Ordering is trivial** when the issue date is read: 0 errors in 66. Four dates came from file names or opening dates.
- **A missing parent can be noticed.** If the subject says "extension" and no parent is found, an unseen notice probably exists. With the post hoc rule this flagged 11 of 16 orphans and wrongly flagged 1 of 64 linked notices. The same title bias applies, so this only makes "hole detection" worth a fresh test.

## Side counts (81 change notices, including orphans and the excluded one)

| Question | Count |
|---|---|
| Quote the old value (two of these restate a non-date value) | 30 |
| Cite an earlier dated notice | 26 |
| Do neither | 41 |
| Limit who or what is covered, by name | 15 |
| Limit it vaguely ("few departments") | 1 |

**The ripple is almost never mentioned.** Of 38 notices extending an application or registration window, **1** says the eligibility date moves (SSC CGL), 2 say criteria are unchanged without naming a date, and **35 say nothing**. Silence only matters if eligibility hangs on the closing date, and we did not check every parent. It does in at least one: the NEET UG 2026 bulletin says eligibility "will be determined on the last date of submission", the [extension](https://nta.ac.in/Download/Notice/Notice_20260308191448.pdf) moves that date from 8 to 11 March, and never mentions eligibility. That the eligibility date moved with it is our inference.

**Timing:** for 55 changes where both dates were read, 11 came before the old deadline, 27 on the day and 17 after it. The deadline used is the earliest one the notice moves.

## What this does and does not show

- It tests **matching, not reading**. We typed clean fields by hand. In a real app, extraction errors in session, round or date would hit the strongest signal directly.
- We normalised programme, event and round names by hand, knowing the chains ("CSAS (PG)" and "Two Year Postgraduate" became one). That favours the strongest signal.
- WebFetch could not read the PDFs as text. We rendered the copies it saves automatically (about 120, one request each, no download script) and read those. Please judge whether that fits the no bulk download rule.
- We picked notices by title to complete chains, so the set is not random, and real boards hold many more distractors.
- Outside Delhi University and NTA, the baseline already gets 12 of 15, so those issuers say little.
- **No chatbot was tested.** Nothing here shows an assistant would fail this. Given the same clean list, it might do well.

## Next test

Freeze the two post hoc rules. Take two new issuers with long notice boards, use **every** notice for one season, extract fields by machine, and have a second person label 50 pairs. Give a chatbot the same pile. Pass: at least 80% correct parents, at most 10% false, and better than the chatbot on silent changes and omitted rounds.

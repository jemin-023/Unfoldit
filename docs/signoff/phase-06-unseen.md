# Phase 6, unseen test on real public papers

**Result: not enough marked uses.** Marked mainly by AI.

- Run on 2026-12-30T10:51:36.190Z, code `50a6a4198be26d55f11749b8324393756ebc6a85`, frozen at `ba2e0075bd42294c1b93907208323b56fae142d8`
- 12 passages from 6 papers. The list is in [phase-06-public-documents.md](../reviews/phase-06-public-documents.md). Their text is not in the repository.
- Marked separately by ChatGPT, Gemini Helium, Gemini Neon. Codex adjudicated 13 of 348 pieces at the user's request, where the three did not all agree.

| Mark | Correct automatic | Wrong automatic | Not sure | No link | Missing output |
|---|---|---|---|---|---|
| Clear | 0 | 0 | 10 | 0 | 0 |
| No link | - | 1 | 319 | 10 | 8 |
| Unclear, group missing | - | 0 | 0 | 0 | 0 |
| Unclear, other | - | 0 | 0 | 0 | 0 |

Automatic links on text nobody marked: 0.

| Check | Result | Bar | |
|---|---|---|---|
| Drafts | 12 | at least 8 | met |
| Clear uses | 10 | at least 20 | **not met** |
| "No link" uses | 338 | at least 12 | met |
| Unclear uses | 0 | at least 8 | **not met** |
| Unclear, group missing | 0 | at least 4 | **not met** |
| Wrong automatic links | 1 | 0 | **not met** |
| Clear uses linked to the exact claim | 0 of 10 (0%) | at least 70% | **not met** |
| Clear uses called "no link" | 0 of 10 (0%) | at most 10% | met |
| Group missing, but dismissed | 0 | 0 | met |
| Other unclear uses dismissed | 0 | at most 1 | met |

## Not handled as marked

| Passage | Words | Mark | Linker | Its reason |
|---|---|---|---|---|
| t1-1 | 9.8% | Clear ons-smoking-2023/vaping/all | not-sure  | No source is named for this figure. |
| t1-1 | 15.8% | Clear ons-smoking-2023/vaping/age-16-24 | not-sure  | No source is named for this figure. |
| t2-1 | 12.9% | Clear ons-smoking-2022/smoking/all | not-sure  | No source is named for this figure. The words around it may be about something else. |
| t2-1 | 14.6% | Clear ons-smoking-2022/smoking/men | not-sure  | No source is named for this figure. More than one group is named beside this figure. |
| t2-1 | 11.2% | Clear ons-smoking-2022/smoking/women | not-sure  | No source is named for this figure. More than one group is named beside this figure. |
| t2-1 | 11.6% | Clear ons-smoking-2022/smoking/young | not-sure  | Read as part of a range. |
| t2-1 | 16.3% | Clear ons-smoking-2022/smoking/age-25-34 | not-sure  | No source is named for this figure. The source says 11.6%. |
| t2-1 | 8.3% | Clear ons-smoking-2022/smoking/old | not-sure  | No source is named for this figure. The source says 11.6%. |
| t2-1 | 8.7% | Clear ons-smoking-2022/vaping/all | not-sure  | No source is named for this figure. The text does not say clearly what is measured. |
| t2-1 | 15.5% | Clear ons-smoking-2022/vaping/age-16-24 | not-sure  | No source is named for this figure. The text does not say clearly what is measured. |
| t6-1 | 19.2% | No link  | wrong ncmp-2024/obesity/year6-south-east | It fits one source this draft names elsewhere, and no other. Measure and group match: Share of children living with obesity, year 6 children in the South East. |

## Adjudication

The user delegated all 13 disagreements to Codex. Codex selected the labels before running the scorer.

| Items | Choice | Evidence |
| --- | --- | --- |
| 1 | N | The council attributes the trend to a separate government publication. |
| 2–3 | N | The council states these as England figures. The ONS matches describe UK groups. |
| 4–5 | A18, A21 | The council cites the ONS 2023 release and states the Great Britain vaping rates for adults and ages 16–24. |
| 6–7 | B18, B21 | ICAEW names the ONS release and states the same 2022 Great Britain vaping rates for adults and ages 16–24. |
| 8 | N | The passage gives a local 9% figure for the most deprived quintile. C4 gives a national 6% figure for the least deprived areas. |
| 9–13 | N | Nesta links directly to the 2024/25 release and reports that edition's figures. The available NCMP records cover 2023/24 and 2022/23. |

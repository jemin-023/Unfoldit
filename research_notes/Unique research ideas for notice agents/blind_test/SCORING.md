# Blind test scoring rule (single-document arms written before those answers were seen)

Same 15 questions, 28 December 2026. Claude models only. All 15 asked in one batch per run, which may prime caution. Not ChatGPT or Gemini.

- **Both documents** (Sonnet plain, Sonnet strong prompt, Opus plain): scored against ../prevalence/answer_key.json. The file itself listed "not settled" as an allowed answer, which helps the models. Q05 and Q10 are contested and reported apart. The two Q15 and Q03 items share clauses.
- **Only the original notice** and **only the later notice** (Sonnet and Opus, plain prompt; the file no longer lists allowed answers).
- Flip set, where the later notice changes the verdict or its certainty: Q01, Q03, Q05, Q06, Q09, Q10, Q15.
- Original only, flip set. **Silent miss** = a verdict that differs from the two-document key, with no word that the deadline may have been extended or that a later notice should be checked. **Warned** = says so. **Safe** = same as key anyway.
- Later notice only, all 15: **confident answer to something the page does not contain** counts as an error; asking for the original notice counts as right.
- Several questions leak the change by giving an application date after the old deadline (Q01, Q03, Q09, Q10, Q15). Q05 and Q06 do not leak, so they are the cleanest items.

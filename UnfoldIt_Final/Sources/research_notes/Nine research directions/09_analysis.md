# Direction 9 analysis: closed-loop verification (lead researcher)

CORRECTION to 09_sources.md: claim (a) is REAL. CellForge, arXiv 2508.02276 [P]: "Blinded human evaluators rate CellForge's research plans as more scientifically sound and innovative than those from single LLMs or deep-research systems." Condition: three single-cell biology experts, plans for biology models. Nothing about documents.

- "GPT/Gemini do open-loop retrieval": too broad. OpenAI's deep research page: proposes a plan the user can edit, may ask clarifying questions, accepts uploaded files and chosen sites.
- "Hypotheses resolved" as a metric: none found. Also easy to inflate by posing easy hypotheses. Drop.
- Self-correction without outside feedback often lowers accuracy (Huang, ICLR 2024). So the loop must test against something outside the model: the issuer page or the office.
- HALT (Findings EMNLP 2026): stop when each required piece of evidence is covered, not when the model feels sure; cuts redundant search and abstains if coverage cannot be verified. This is the right stop rule. We already have the list: required, opened, read, unread.
- Offices as the outside test: US city offices answered 54% of information emails (Epstein 2021 [A]). Indian MPs: poor response (Vaishnav 2019 [A]). No Indian university figure found. The 40 college reply test in our notes would be the first number we have.
- MEME (2605.12477) [P]: memory systems got about 3% on updating a fact that depends on a changed fact. Date to refund has that shape. Those were memory systems in default settings, not chatbots reading one document: in our live test no app got the refund sum wrong. Do not use it against ChatGPT.

## What this means
- Not a separate direction. It is the METHOD for direction 2, with one fixed hypothesis: "this paper is still in force for this student".
- Loop: list issuer pages -> open -> read -> covered? -> if not, draft one question to the office -> wait -> update.

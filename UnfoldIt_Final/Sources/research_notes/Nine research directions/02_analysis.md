# Direction 2 analysis: temporal knowledge conflict (lead researcher)

- Brief's quotes: from Wallat et al., Findings ACL 2026 [PR]. Memory against supplied context (Wikidata facts), not two dated notices.
- "Don't Pick a Winner" (2610.36169) [P]: the prior is a number a person sets for how often the context is right. Not about versions. Loses to a plain reader when the model lacks the knowledge. For notices the model has no useful memory, so this is the wrong tool.
- Stale-Document Poisoning (2609.31342) [P]: 317 reversals. Old evidence flipped 30% (Llama) and 37% (Qwen) of answers that were right without it. Dates alone changed little (50 transitions, 4 open models). Told explicitly when the evidence stops applying, 70B/72B models switched almost perfectly. Labelling a document "most current" had no detectable effect.
  -> Hand the model (or the code) "valid until X, replaced by Y for scope Z". Never just "newest".
- TIDE (2608.08512) [P]: 644 Bangladesh customs instruments, 9 models. Closest public test of a supplied wrong version. Strict accuracy on Context Misalignment stayed under 28% in every setting. The 27.62% maximum is WITH the correct documents supplied (ICL); without them it was 7.87%. Table 15 uses looser scoring on a matched set: right value 66% with full documents, 50% with retrieval; wrong value adopted about 16%; conflict openly acknowledged only about 26%. So reading is not the main weakness; saying so is. Our last report cited TIDE but missed this number. Condition: the task plants a wrong version in the prompt; it is not "student uploads a true old notice and is not warned".
- German statute study (Prior et al. 2026) [A]: web search gave unstable gains and a marked recency bias; hard version filters by date worked better.
- IndiaFinBench (2604.19298) [P]: "no benchmark we are aware of defines amendment-chain supersession as a task type."
- Document currency study (2611.01311) [P]: "partial amendments and chains are not covered."
- JanSetu graph (2612.29724) [P]: Indian welfare circulars with SUPERSEDED_BY links; 12 supersession traps; flat search 66.7 to 91.7%, link walking 12/12; a reranker also reached 100%. More prior art. Very small test. Links were already given, not discovered.
- "GPT/Gemini often blend old and new values": no source found. Our own logs do not show it either. Drop.

- Thyroid guideline study (Frontiers in Endocrinology, Dec 2026, 10.3389/fendo.2026.2046401) [peer reviewed, opened]: consumer chatbots asked neutral questions 14 months after a guideline was replaced. Agreement with the NEW guideline: Claude 88%, ChatGPT 72%, Gemini 48%. With the new PDF attached, ChatGPT and Gemini reached 86 to 100% on 14 core items. Claude was one tested system, helped analyse and first-graded; experts checked disagreements. No arm attached the OLD document.
  -> The bottleneck is FINDING the newer document. That is the issuer check.
- Checked for the unprompted test: STALE (2605.06527) has an implicit probe, but for facts in a chat history. NewsEdits 2.0 (2411.18811) tells the model to abstain. 2611.01311 instructs judges to review. None hands over a real replaced document with an ordinary question.

## The real gap (searched, not proof of absence)
Nobody we found measures the UNPROMPTED warning: a user hands over a genuine but replaced document, asks a normal question, and we count how often the assistant says it was replaced. Our DU test (0 of 9, one notice) is a pilot of exactly that. Counterexample: Gemini flagged the superseded CMAT calendar 3 of 3, unprompted. Partial replacement ("few departments") and withdrawal of a change are also outside the tests we found.

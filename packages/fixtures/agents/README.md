# Phase 15 document evaluation

The [development suite](dev/papers.json) contains 20 synthetic papers and 80 prewritten questions. Each paper specifies its source lines, three answerable questions, one question the paper does not answer, and, where applicable, the state of its printed sum. Every expected answer names the exact value and source line aliases.

The independently authored holdout and its recordings live outside the repository. Keep them out of prompt development. The holdout includes typed papers and simulated low-light transcription. Report a separate physical lighting study if the photos are captured on the phone.

Run the existing rules with `node scripts/score-agent.ts --rules SUITE [OUTPUT]`. Run the agent with `node scripts/score-agent.ts --live SUITE http://127.0.0.1:8768 OUTPUT` against a budget-capped local gateway. The scorer creates a new recording and writes each paper as it finishes. A replay validates the suite fingerprint and requires every question's recording before it reports a score. Run a replay with `node scripts/score-agent.ts --replay SUITE RECORDING`.

Compare answerable questions and abstentions independently. Failed runs stay in the denominator. The scorer requires the expected value and line on the same agent answer part. The old reader uses its first linked line as the citation when it returns a longer passage.

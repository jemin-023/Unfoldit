# Direction 4 analysis: oversight timing and bound approval (lead researcher)

- Oversight study (2604.04918) [P]: 58% against 85% confirmed; 48 people, 192 sessions. It says problematic actions "reached execution", so plans prevented attempts, not that people stopped them: users blocked 29 of 138 (21%). In 54 of 109 failure episodes (49.5%) approval came at the wrong time, typically after the sensitive data was already typed in.
- Verifiable Action Card (2609.18411) [P]: 68 to 100% down to 0%. A scripted "confirmer oracle" stood in for people. Only two models ran the full 24 scenarios with 3 seeds; others were a pilot. No user study. Browser attacks, not messages.
- Brief's claim "GPT/Gemini have no notion that this approval authorises exactly this action": too broad.
  - Permission survey (2607.13718) [P], May to June 2026: ChatGPT chat mode asked for approval on every action needing permission (since then OpenAI's apps page lists an "Allow low-risk actions" setting, so not every action asks now); ChatGPT agent mode did not and acted freely in a remote browser. Gemini not tested there.
  - Google AP2: signed mandates bound to a checkout and amount.
  - OpenAI Agents SDK: approval tied to a call ID. OpenAI's own page says approval does not guarantee exactly-once execution.
- Prior art is crowded, all 2026: 2607.10487 (commit-time authorisation, states that a changed or superseded witness must void the effect), EffectGuard (ICML workshop: 7.8% unsafe commits under usual approval, 0 with revalidation), 2606.02668, 2610.21063, 2609.28586, 2609.21081. The abstract idea "stale fact voids approval" is published.
- Our earlier database test of this already passes its listed cases. Not tested in Supabase or with real mail.

## What this means
- Not a research claim. It is a good safety feature with strong citations.
- What we did not find: a consumer app where the thing that voids the approval is a newer NOTICE that the app itself is watching for. That is an application of known work, so say "applies", never "invented".
- Timing rule to copy: ask before filling personal details, not at the end. Show the changed line, not the whole message.
- "Cryptographic" adds nothing a judge can check on a single server. A stored hash and version number is enough. Do not say cryptographic.

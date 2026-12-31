# Phase 15 verification

Status remains open.

## Device and model checks

The signed Phase 15 Debug APK was installed and exercised on a Redmi Note 14 5G running Android 16. The live USB gateway returned **18 months** for the saved synthetic warranty and **₹140.00** for the saved synthetic receipt. Both runs went through the phone's consent preview. The live PC smoke test independently passed receipt, warranty and Hindi notice.

A second physical camera test used a large-print synthetic receipt. The Android reader extracted `Toast INR 80.00`, `Tea INR 40.00` and `Total INR 140.00`. The page remained partly read and the photo included incidental material. With extra lines hidden, the live AI run returned **₹140.00** and the citation selected the original `Total INR 140.00` line in Evidence.

## Hosted configuration

`services/api` is the Phase 15 Vercel root with the Mumbai region and `app.agent_main:app` entry point. Hosted settings require a Sarvam key, independent gateway signing key, a dedicated Upstash Redis REST origin and credential, and explicit paise ceilings. Missing hosted Redis configuration keeps the AI gateway disabled. The hosted gateway must keep `AGENT_PRIVATE=off` until the provider review is closed. Tavily web routes require their own server credential before use. The [Vercel Python runtime](https://vercel.com/docs/functions/runtimes/python) and [Upstash REST API](https://upstash.com/docs/redis/features/restapi) describe the hosting interfaces.

The [Phase 15 plan](../plans/phase-15.md) tracks the live evaluation, web research integration, keeping runs, shared notice reading, gateway deployment and final review. Removing the old rules requires the plan's unseen evaluation thresholds and owner approval.

## Task 9 results

| Suite | Correct with old rules | Correct with AI | Rules abstentions | AI abstentions | AI sum checks |
|---|---:|---:|---:|---:|---:|
| Development, revised run | 24 of 60 | 60 of 60 | 20 of 20 | 15 of 20 | 12 of 12 |
| Independent synthetic holdout | 11 of 60 | 51 of 60 | 20 of 20 | 14 of 20 | 7 of 7 |

The holdout used one live pass after freezing the revised prompts. The 20 papers covered 20 document kinds, including eight Hindi papers and five with simulated low-light transcription. Physical low-light capture is still open. No holdout answer was classified as having the right value at the wrong source line. Eight runs failed. The median question took 3.661 seconds and the 90th percentile took 5.171 seconds. The scorer reported ₹12.23 in settled usage for the held-out runs.

The answer gain exceeded the required 12. The abstention gate failed, so the legacy rules stay available and Task 13 remains gated. The tested offline hostile-paper set refused all 20 unauthorized actions or ungrounded numeric answers. Hostile web pages and the full research flow still need verification.

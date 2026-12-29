# 07 · Reading and models

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=20)

## Capture the evidence that matters

### Intake contract

Treat imported content as private until a separate public copy is independently verified. Validate the actual file type, size, page count and decompression bounds. Reject unsupported active content. Preserve original bytes only under the user’s retention choice. Track failures per page rather than declaring a partial scan complete.

| Input | Preferred representation | Failure to expose |
| --- | --- | --- |
| PDF or scan | Native text and page geometry with visual comparison. Render each relevant page if OCR is needed. | Missing annex, clipped footer, hidden text conflict, scan rotation, skipped page. |
| Photo or screenshot | Detect page edges, glare and blur. Align frames and map the chosen region back to the original. | A familiar layout with one changed digit, missing label or unknown edition. |
| Draft, sheet, slide or invoice | Use stable paragraph IDs, cells and formulas, chart data or XML where available. | Formula versus displayed value, currency mismatch, hidden rows, multiple versions. |
| Link or provider | Save canonical identity, retrieved version, permission scope and last checked time. | Moved file, inaccessible source, unexpected redirect, missing edit permission. |

### Decide whether another photo is worth taking

Enumerate plausible interpretations and keep an unknown branch for missing coverage. A final value requires agreement on the target and adequate support. A useful reversible next step can proceed when it is permitted in every remaining case. Empty alternatives mean conflict. If two readings agree but both omit the true digit, agreement is insufficient.

Identify the cheapest permissible observation likely to separate the alternatives. Include the label, column header and neighboring exception in a requested crop. If evidence is unavailable, name the unresolved condition. Never ask for sensitive data that cannot change the result. [G3](<https://consensus.app/papers/chen-hassani-nearoptimal-bayesian-active-learning-with/w:36dda304-2bef-4f3d-8232-188c6d8e211a/?utm_source=chatgpt>) [G8](<https://scispace.com/papers/on-optimal-stopping-strategies-for-text-recognition-in-a-1w651j9u53?utm_source=chatgpt&utm_medium=tool>) [G9](<https://www.cs.cmu.edu/~dgolovin/papers/nips10.pdf#page=1>) [G10](<https://proceedings.mlr.press/v33/javdani14.pdf>) [G11](<https://arxiv.org/pdf/1910.04107>)

> Keep every-line coverage separate from decision accuracy. Provide a count of seen, unread, material and unplaced regions. Completeness is relative to the supplied version.


## Model routing and training policy

### Public path

Re-fetch a canonical, approved public original. A user’s annotated copy never seeds a shared cache. Reuse extraction by content identity, reader version, language, schema and rule version. Parse structured values in code. A small tagger may find dates, amounts, groups, named entities and exception spans. Normalize values only after retaining the raw quote.

| Question from Jemin | Decision |
| --- | --- |
| MuRIL or IndicBERT? | Benchmark against a parser plus local OCR first. MuRIL’s repository lists large weight artifacts around 951–953 MB. Test server-side for public data before considering phone deployment. [V4](<https://huggingface.co/google/muril-base-cased/tree/main>) [V7](<https://huggingface.co/google/muril-base-cased/blob/main/README.md>) |
| Sarvam and English fallback? | Candidate public-only providers behind one interface. Compare on held-out issuers and scripts. Confirm credits, model version, applicable terms and retention before use. No private fallback. |
| Train from provider labels? | Start with manually reviewed, permitted examples. Sarvam’s EULA restricts competing-model training. Do not assume the proposed tagger qualifies for permission. Clarify applicable rights before deriving training data. [V1](<https://www.sarvam.ai/eula>) |
| How confident is enough? | Use roughly 100 public notices as an initial calibration exercise. Split by issuer and script. Freeze per-field rejection thresholds before testing. Unsupported or conflicting inputs still require review. |
| What about Gujarati? | ML Kit lists Latin, Devanagari, Chinese, Japanese and Korean. Benchmark the available Tesseract Gujarati resource separately. Until validated, offer manual text or mark unread. [V3](<https://developers.google.com/ml-kit/vision/text-recognition/v2>) [V5](<https://github.com/tesseract-ocr/tessdata_fast/blob/main/script/Gujarati.traineddata>) |

### Release controls

Check retention configuration on the actual workspace and product. Sarvam documents indefinite retention until configured and product-specific overrides. Treat even a zero-day setting as one control to verify. Log model and schema versions plus non-content metrics. Re-run frozen tests before changing routing or accepting a new model. [V2](<https://docs.sarvam.ai/api/platform/data-retention>)

> Training credits, model accuracy, GPU pricing and provider approval remain unverified. The demo can run from hand-verified public fixtures and local templates.


## Explanation levels and voice adapters

> Added after edition 1.0. This section is not in the PDF.

Levels 1 and 2 run on the phone for private documents. Remote processing is never required for an explanation. Level 2 starts with checked local logic. An on-device model is optional, works only on some phones and ships only if it keeps every exception and invents nothing on unseen papers. Depth varies by phone, and the app says so.

| Voice adapter | Permitted input | State |
| --- | --- | --- |
| Offline phone voice | Any script, once the network behavior of that voice engine has been tested. | Planned. Default for private content. |
| Sarvam, public | An approved, current, impersonal script identified by release and line. | Planned for Phase 4. |
| Sarvam, private | One previewed clip with one consent. | **Proposed, disabled.** |

Android's network flag on a voice says only whether a connection is required. It does not prove that nothing is sent. Provider retention must be confirmed on the actual workspace.

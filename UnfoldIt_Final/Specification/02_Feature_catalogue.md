# 02 · Feature catalogue

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=5)

## Reading and deciding

| ID and stage | User behavior | Required guard or test |
| --- | --- | --- |
| F01 · Demo | Start with a guided case, camera, system share, file or pasted text. Choose Explain, Check, Compare or Track. | Separate the user’s instruction from the source. Let the user cancel without saving. |
| F02 · Demo | Review page order, cropping, blur, unseen areas, tables, date and weekday conflicts. | Show the exact region that needs another view. A blank scan never counts as an empty obligation. |
| F03 · Demo | See the result, decisive source line, as-of date, one action and one warning first. | Build the first line from checked state. Show unresolved wording before speculative explanation. |
| F04 · Demo | Expand plain-language meaning, definitions, original wording, translation and every extracted line. | Keep units, exceptions and language visible. Separate document text from outside research. |
| F05 · Demo | Compare all relevant papers, effective periods, competing rules, exceptions and omissions. | Give a reason for each exclusion. A later or higher document is only a candidate. |
| F06 · Demo | Answer a deciding question or supply a targeted crop. Choose “I don’t know”. | If all feasible answers agree, skip the question. If only the issuer knows, offer a request. |
| F07 · Demo | Try another date or fact and compare possible outcomes, latest start and unavailable paths. | Label scenarios as hypothetical. Keep discrete branches. Preserve the actual plan until explicitly changed. |
| F08 · Pilot | Compare a promise, invoice, contract, form or eligibility checklist with supplied evidence. | Separate mismatch, silence and explicit prohibition. Keep submission or acceptance unconfirmed. |
| F09 · Pilot | Match a photo to a stored issuer version and highlight changed fields. | Reject unknown and ambiguous versions. Display last verified source coverage. |
| F10 · Expansion | Ask one grounded follow-up, listen to a short explanation or view a calculated timeline. | Keep source anchors and numeric labels. Provide an accessible text alternative. |

> The stage applies to the smallest demonstrable version. Real OCR, live source discovery and production-quality localization are pilot or expansion work.


## Watching, acting and recovering

| ID and stage | User behavior | Required guard or test |
| --- | --- | --- |
| F11 · Demo | Attach a fact to uses in a sentence, chart, formula, task or deadline. Inspect or unlink uses. | Do the linking at import. A repeated number alone never proves a relationship. |
| F12 · Pilot | Follow corrections, new releases, withdrawals or rule amendments. Pause or stop independently. | Show monitoring scope and gaps. A saved file without a watch generates no alerts. |
| F13 · Demo | Inspect proposed edits, changed conclusions, preserved statements and withdrawn evidence. | Accept individually, reject, undo in-app or export a revision. Resolve manual edits before merging. |
| F14 · Pilot | Receive a relevant alert and see a dated history of what was known. | Suppress duplicates and cosmetic edits. Warn when support disappears even if the displayed value survives. |
| F15 · Pilot | Approve a checklist, suggested calendar events and reminders. Mark done, postpone or flag a wrong date. | Keep a user’s planned day separate from a moved official deadline. |
| F16 · Demo | Find the responsible office, prepare a precise question or appeal and preview attachments. | Use verified contacts. Preview again after any material change. Demo sends nothing. |
| F17 · Pilot | Record replies and receipts. Track missing, partial or rejected outcomes. | A sent draft cannot close an acceptance goal. A timeout needs reconciliation. |
| F18 · Expansion | Share a public status link, QR label or proposed correction for review. | Keep private copies, personal results and unverified submissions out of the public feed. |
| F19 · Pilot | Manage offline files, encrypted recovery, trusted devices, exports, storage and deletion. | Distinguish recoverable index from recoverable original. Rehearse recovery without the old phone. |
| F20 · Pilot | See deferred checks, privacy route, source freshness and resource settings. | A privacy refusal cannot silently change the processing route. |
| F21 · Demo | Listen to the result, reason, what is unsettled and the next step in English or Hindi, with the spoken line highlighted and the full text visible. | Numbers, negations, conditions and names match across screen, script and speech. Private content uses the phone's offline voice or stays as text. |

> The stage of a feature does not authorize an external action. Production integrations require separate capability and permission checks.


## Voice and levels of explanation

> Added after edition 1.0. This section is not in the PDF.

F21 extends the listening part of F10. It adds playback controls, a choice of voice, accessibility and separate voice routes. The routes are set out in [chapter 13](13_Security_and_privacy.md).

F04 explains at one of three levels and always says which one the user is seeing.

| Level | What the user gets | Available for |
| --- | --- | --- |
| 1 · Find | Text, tables, values, groups, conditions and exceptions, each tied to its place on the page. | Every readable document. |
| 2 · Explain | Plain meaning of a section, how its statements relate, its exceptions and any missing condition. | Supported sections, using checked local logic or a local model that passed testing. |
| 3 · Decide | A computed answer, such as a refund percentage. | Only with a reviewed domain pack. |

An unsupported section says "I could not explain this part" and offers the original text.

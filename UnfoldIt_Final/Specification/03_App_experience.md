# 03 · Application experience

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=7)

## Navigation and screen behavior

### Four destinations and a persistent Add action

| Screen | Main controls and content | Empty or exception state |
| --- | --- | --- |
| Home | Continue one case, urgent next step, pinned items and open questions. Add offers camera, file, share instructions or text. | A local sample with the DU timeline and the ONS draft. Explain the value before asking for permissions. |
| Cases | Search privately by title, issuer or metric. Filter by state, date, domain, unread evidence, offline copy and watching. | Show saved filters and clear-all. A missing file keeps its history and a reconnect button. |
| Updates | Group by case and day. Show what changed, the basis, urgency, affected uses and unseen events since last review. | Distinguish “checked, no changes” from “unable to check”. Acknowledge, snooze or pause. |
| Settings | Language, accessibility, watch frequency, provider access, backup, device list, storage, export, deletion and processing preferences. | Show a recovery warning separately from low storage or stale evidence. |

### The case screen

Display Answer, Evidence, Plan and History as views of one case. The first screen must answer the user’s question within a few lines. The next scroll explains why with one meaningful visual. One more action opens the page, quote and line ledger. Keep an “Ask about this” entry beside the evidence. User edits to facts initiate a new revision.

### Accessibility and control

Use plain verbs, scalable type, screen-reader headings and a logical focus order. Status combines icons, text and color. Provide a manual alternative to the camera, an accessible table equivalent for every graph, reduced motion, locale-aware dates and original-script evidence. Keep denial, dismissal and correction controls easy to reach. Never hide a conflict below a primary action.

> Design direction · deep blue text, teal actions, warm amber for attention and red only for blocking errors. These are original illustrative screens and interaction requirements.


## The first minute with UnfoldIt

![The first minute with UnfoldIt](../Assets/home.png)

> Start with one useful decision. The case list shows what needs attention and what the last check actually covered. The intake screen uses verbs chosen by the user to establish the trusted goal.

> F01, F03, F12, F20 · New users can try a sample without creating an account. A watch is a separate, explicit choice.


## From a missing fact to an action

![From a missing fact to an action](../Assets/decision.png)

> The date and department are separate facts. If changing the date makes the two outcomes agree, the question disappears. A draft carries its source and destination into a final review.

> F05, F06, F07, F16 · DU-only replay with alternative cutoffs. The national comparison stays visible as a separate unresolved question.


## From a correction to a safe edit

![From a correction to a safe edit](../Assets/repair.png)

> Show the consequences before the edit. A user can keep the historical statement, inspect an ambiguous link or accept a specific change. Preserve the original and save a dated revision.

> F11, F13, F14, F19 · The ONS correction is real. The downstream draft, controls and account values are illustrative. [G41](<https://cy.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024/pdf#page=1>)


## How the fourteen UI references were used

These are visual references supplied by the team. The final screens use original content, navigation and visual styling. The source package keeps all fourteen images. Two Wise files are byte-identical.

| Reference file numbers | Observed pattern | Decision for UnfoldIt |
| --- | --- | --- |
| Muse 97 | Goals split by tracking state with compact progress text. | Group cases by attention, show what is outstanding and provide a watch toggle. |
| Walmart 28 and 31 | Prompt suggestions, input bar, image entry and structured horizontal results. | Start with goal buttons. Use evidence cards with a list alternative. Keep the source accessible while asking. |
| Walmart 16 and 45 | Focused explanatory sheet and a dense home with category shortcuts and prominent promotions. | Use the sheet for a permission explanation. Keep quick capture. Discard promotions and competing carousels. |
| Google Home 37 and 44 | Illustrated welcome, benefits, favorite tiles, edit and reorder. | One guided example. Allow pinned active cases and reordering. |
| Google Home 27 and 51 | Inbox cards with context, searchable list of integrations. | Group changes by document. Search supported issuers and providers, with coverage labels. |
| Wise 6 and 42 | Clear sign-in choices, concise overview and recent activity. | Separate local trial from recovery enrollment. Use the overview for case status and activity. |
| Wise 180 | Timeline with completed, active and future steps plus detail view. | Distinguish attempted, acknowledged, accepted and returned. Show cancellation only while possible. |
| Wise 309 and 3091 | Same search and filter history screen. | Search by date, source and outcome. Preserve both originals, count as one design observation. |

> The visual references do not establish feature demand, product performance or permission to redistribute third-party branding. Keep the evidence archive internal.


## Listening and levels on the case screen

> Added after edition 1.0. This section is not in the PDF.

| Element | Behavior |
| --- | --- |
| Listen | Offered on Answer, Evidence and Updates. Speaks the result, reason, what is unsettled and the next step. Play, pause, previous, next, speed and language. |
| Highlight | The line being spoken is highlighted. The full text is always visible, so nothing is available only as sound. |
| Voice label | Shows whether the phone voice or an approved public recording is speaking. Public recordings are made in advance, approved by a person and shipped inside the app. Listening to them needs no network. |
| Private voice not verified, or not installed | Say that the private voice has not been verified on this phone, keep the text readable and, if no voice is installed, offer the phone's voice settings. Never switch to a network voice silently. |
| A line that cannot be said safely | It is shown, marked as not spoken, and passed over. |
| Covered page | Only the approved explanation of the covered lines is spoken. No date and no percentage. |
| Stop | Speech stops at once on phone lock, on leaving the app, on a changed case, on newer evidence, when another app takes the sound, and when headphones are pulled out. It never goes on by itself. Play starts the same line again. |
| Level label | Each explanation is marked Found, Explained or Decided. Unsupported parts are named. |

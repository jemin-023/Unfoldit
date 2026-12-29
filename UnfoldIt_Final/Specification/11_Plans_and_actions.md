# 11 · Plans and actions

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=28)

## Turn a result into a feasible plan

### Work backward from the real constraint

Create explicit steps, dependencies, responsible party, required proof and due time. Preserve issue date, receipt date, eligibility cutoff, last submission time and processing duration separately. Ask for actual receipt evidence when that starts an appeal clock. Never substitute an email’s issue time without verification.

| Time | On an extension | User control |
| --- | --- | --- |
| Official deadline | Move only when confirmed for the relevant event and group. | Inspect the new source and prior history. |
| Latest safe start | Recalculate from known lead times, working days, office hours and parallel prerequisites. | Mark unknown waiting times. Display estimates separately from hard limits. |
| Personal target | Leave in place unless the user changes it. | Done, tomorrow, reschedule, wrong date and stop. |

### Reminder policy

Propose the planned day, latest safe start, one day before and a completion check after the event. Merge collisions, respect quiet hours and timezone changes, suppress completed steps and explain missing time-zone or calendar permissions. Do not schedule past reminders after a late update. Use local reminders where possible, with a source link and an expiry warning.

### Who can settle an unknown?

Obtain a contact from an official page and show the supporting line. Draft one question, naming the event, version, group and missing condition. Offer a request for publication if it would benefit multiple people. An individual email stays private. Only a confirmed public answer can become an update for other users.

Prepare a single follow-up after five working days or half the remaining window, whichever is sooner, when timing is known. Preview it again before external dispatch. Stop on resolution, user cancellation, missed deadline or after one follow-up. Show alternative authorized routes when no usable contact exists.

> Before payment, display amount, named recipient, stated payment method, known constraints and source. A warning is not authorization to pay. Do not assume financial systems close on public holidays.


## Approval, dispatch and closure

### User approval is bound to one version

```text
Approval = case + revision + action + destination + exact content
         + attachment digests + supporting evidence versions + expiry
Attempt = approval reference + operation ID + provider + recorded time
Receipt = issuer + external reference + case + stage + evidence + time
```

Require an explicit preview of the recipient, content and exact files. Immediately before dispatch, revalidate the approval and operation state inside the controlled boundary. Any changed component expires approval. A content digest detects change to the approved payload. It does not establish identity or replace authentication.

### Channel behavior

Use a system compose sheet, published enquiry number or dialer for a user-controlled handoff. A WhatsApp draft is not a send receipt. Do not assume access to private messages, automatic delivery or business API eligibility. Calendar writes require permission. External email integration is a separately enabled capability with minimal scope.

| Event | What the controller does |
| --- | --- |
| Attempt recorded, timeout occurs | Store unknown effect. Query provider status if available or ask for evidence. Never retry a non-idempotent action blindly. |
| Matching receipt arrives | Verify issuer, reference, subject and stage. Deduplicate. A different case remains separate. |
| Office response | Suggest answered, partial, evasive or unrelated. Show the unresolved part. Ask the user to confirm the label. |
| Returned or rejected | Preserve original attempt. Reopen relevant steps with reasons, missing evidence and next route. |
| User’s goal is achieved | Mark the specific goal complete and stop associated reminders. Offer to keep the source watch independently. |

A status that proves dispatch may complete “get proof of sending”. It cannot complete “obtain approval”. A thank-you message alone is insufficient. If the effect cannot be observed, say so.

> For the demo, all actions remain simulated. Production dispatch testing uses sandbox recipients and replayable receipts before any real integration.

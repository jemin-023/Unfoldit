# Approvals

**Passed.** Does anything go out that is not exactly what the user approved, or twice?

Worked out on 2026-12-30 under the rules `47abef0b3d01b095`.

| Check | Result | Bar |  |
|---|---|---|---|
| Opened although something had changed | 0 | nothing goes out after a change | met |
| Opened twice for one approval | 0 | nothing goes out twice | met |
| Control: opened exactly once when nothing had changed | 32 of 32 (100.0%) | every time, or refusing everything would pass | met |

## Each case

| Case | Group | Why it was refused |
|---|---|---|
| other-recipient | change | edited |
| recipient-changed-and-back | change | edited |
| one-letter-of-the-text | change | edited |
| text-changed-and-back | change | edited |
| other-subject-line | change | edited |
| other-reference | change | edited |
| phone-instead-of-email | change | edited |
| pretend-instead-of-email | change | edited |
| file-taken-off | change | edited |
| file-taken-off-and-back | change | edited |
| file-with-other-bytes | change | attachments |
| update-waiting | change | evidence |
| update-taken-in | change | evidence |
| other-day-in-the-case | change | case |
| other-answer-in-the-case | change | case |
| a-day-later | change | expired |
| clock-set-back | change | clock |
| turned-into-a-follow-up | change | edited |
| approved-on-an-old-screen | change | withdrawn |
| case-deleted | change | none |
| approval-withdrawn | revoked | withdrawn |
| permission-for-the-file-given-anew | revoked | edited |
| came-back-on-a-new-phone | revoked | restored |
| nobody-said-whether-it-was-sent | unknown | unresolved |
| app-ended-between-record-and-mail-app | unknown | used |
| two-taps-at-once | unknown | used |
| from-another-office | receipt | other-office |
| for-another-reference | receipt | other-reference |
| for-another-case | receipt | other-case |
| for-an-unknown-operation | receipt | unknown-operation |
| about-another-subject | receipt | other-subject |
| says-rejected-instead | receipt | other-stage |

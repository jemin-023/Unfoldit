# Phase 6 sign-off

**Status: engineering checks passed for the Office module, Word export, and vault migration. The public-paper benchmark ran and missed its acceptance criteria. User phone sign-off is pending.**

## Builds

Both APKs were built from `1c33af9910`, passed `scripts/check-apk.ps1`, and were signed with certificate SHA-256 `61e87509db3af57cada1e6488c51f0be18758652b566f521b31e5bbc8546bd89`.

| Build | App ID | Build ID | APK SHA-256 |
| --- | --- | --- | --- |
| Self-test | `com.unfoldit.app.selftest` | `1c33af9910-202612301541` | `964064345face8df087cd06e3b29420e3942ff82072435234558cc9f0a3054d4` |
| Pilot | `com.unfoldit.app.pilot` | `1c33af9910-202612301545` | `59b1ea0923c0ec8f93a2a202be5aad23e79b3983fd0f77ad9695eb76683f827b` |

The self-test APK was installed as an update to UnfoldIt Test. The pilot APK is ready for its upgrade check. The checked remote `main` was still at Phase 4 (`481d654`). Phase 5 had its own branch, so the Phase 6 vault migration still uses version 3.

## Verification

- PC: 435 JavaScript tests and 43 API tests passed. TypeScript, source hashes, Git checks, and all three bundle checks passed.
- Microsoft Word 16.0.20625 opened the three verification copies. It accepted and rejected the edits by UnfoldIt and preserved the other text, formatting, and existing revisions covered by the check. The files covered the staff report, the contract, and a deliberately complex file with formatting, a table, a header, a footnote, and prior revisions.
- UnfoldIt Test on Android: all five Office checks passed, including read-back of a changed copy and safe refusal of invalid or oversized files. The staff-report Word fixture opened from the Android file picker, displayed its text in preview, and saved as a case. The built-in database checks passed 11 of 11. The committed sample reopened with four cases and applied one update once.
- The PC migration test opened a vault written by Phase 4 and preserved its case history, pinned state, saved edit, and confirmed link. The same test added a user-supplied source after migrating to vault version 3.
- Phone timing for the synthetic long Word draft: 8 ms to read and 1.7 s to link 19,012 characters, and 27 ms to read and 6.2 s to link 59,229 characters.
- On Android, total 100.02 and prepaid 10.00 produced a 0.02 difference at due 90.04. After replacing the invoice with due 90.02, the screen confirmed the sum. The automated comparison tests also covered silence, explicit prohibition, exceptions, and incompatible billing periods.

## Format support

| Format | Read | Anchor | Export |
| --- | --- | --- | --- |
| Word `.docx` | Paragraphs, tables, footnotes, and headers | Word part and character range | New copy with tracked changes. Unsafe edits yield a patch list. |
| Excel `.xlsx` | Shown values and formula references | Sheet and cell | Patch list. Native export missing. |
| PowerPoint `.pptx` | Slide text and chart values | Slide and shape | Patch list. Native export missing. |
| PDF | Depends on the Phase 5 reader | Depends on the Phase 5 reader | Native export missing. |

## Linking benchmark

The frozen build linked 352 of 503 clear uses with zero wrong automatic links on the reused practice drafts. Phase 6's automatic-linking target is evaluated on fresh public papers. All ten frozen code and data files and all six original public papers matched the freeze record. The packet contains 12 passages and 348 marked positions and stays outside Git, in `D:/UnfoldIt-tools/temp/public-docs/test/for-the-ais.txt`. ChatGPT, Gemini Helium, and Gemini Neon each marked all 348 positions without seeing one another's answers or the linker output. ChatGPT received the whole packet as text. The Gemini models received the same source list and passages in batches because their interfaces failed to process some larger requests. For two passages, individual groups of positions were marked with the whole passage available as context. They agreed on 335 positions. The user delegated the other 13 decisions to Codex. The [frozen benchmark report](phase-06-unseen.md) records 10 clear uses against the minimum of 20, zero correct automatic links, and one wrong automatic link across editions. These marks were entirely AI-generated. The result gives no basis to expand automatic linking.

The synthetic documents for the user check are in `Downloads/UnfoldIt-Phase6-1c33af9` on the test phone. The fixtures include the staff report, library survey, promise, contract, and both invoice totals.

## Pending sign-off

- Run the user's phone checklist in the [Phase 6 plan](../plans/phase-06.md#your-phone-check), including opening the exported phone copy in Word, confirming a user-supplied source across reopening, and checking earlier cases in the pilot upgrade.
- Wait for the user's phone sign-off before merging, tagging, or pushing Phase 6.

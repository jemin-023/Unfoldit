# Languages

What works in which language. The app shows the same table in Settings, from `packages/core/src/support.ts`, and `packages/core/test/support.test.ts` holds it to what the app really does.

| | English | Hindi | Gujarati |
|---|---|---|---|
| Words of the app | Yes | Yes | Draft, about a sixth of the sentences. Off |
| Read a photo or scan | Yes | Yes | No. The line is marked unread and can be typed |
| Read typed lines | Yes | Yes | Figures and dates in digits only |
| Ask a paper | Yes | Yes | Only words written the same in question and paper |
| Explain a paper | Yes | Yes | No |
| Listen | Yes | Yes | No. The text is shown and not spoken |
| Public status page | Yes | Yes | No |

## How a language is switched on

1. Somebody finishes the words. `scripts/language-review.ts gu` lists what is still missing.
2. A person who speaks the language reads the whole sheet from that script and corrects it.
3. That person's name, the day and the number on the sheet go into `packages/fixtures/records/language-reviews.json`. One changed word afterwards makes the number differ, and the language goes off again.
4. Speech needs a second approval of its own, with a voice that was listened to on a phone.

A program must not write a review. Until there is one, only the self-test app shows Gujarati, marked as a draft.

## Reading Gujarati from pictures: a trial on a PC, 31 December 2026

`scripts/gujarati-ocr.py` made ten pages from twelve made-up lines and read them with Tesseract 5.3.4 (`guj+eng`). Seven of the twelve lines hold a figure or a date.

| Font | Page | Characters wrong | Lines whose figures are all right |
|---|---|---|---|
| Noto Sans | clean | 0.2% | 6 of 7 |
| Noto Sans | tilted by 1.5° | 0.2% | 6 of 7 |
| Noto Sans | soft | 1.3% | 4 of 7 |
| Noto Sans | small letters | 1.3% | 4 of 7 |
| Noto Sans | noisy | 46.1% | 4 of 7 |
| Lohit | clean | 0.2% | 7 of 7 |
| Lohit | tilted by 1.5° | 0.2% | 7 of 7 |
| Lohit | soft | 0.0% | 7 of 7 |
| Lohit | small letters | 2.0% | 7 of 7 |
| Lohit | noisy | 49.1% | 4 of 7 |

The letters are read well on clean pages, but figures go wrong even there, in one of the two fonts. A wrong figure in a notice is the worst mistake this app can make, so this does not open the gate. The next step would be real scans, a second reader to compare with, and a check that both agree on every figure.

Tesseract is not in the app, and neither is any other reader for Gujarati.

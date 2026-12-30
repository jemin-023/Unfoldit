# Phase 5 sign-off: reading papers on the phone

**Status: works on the test phone, not yet signed off by the user.** vivo V2437, Android 16, arm64, 30 December 2026. Self-test app, with public and made-up pages only. Hackathon scope: moderate tests.

## Seen working on the phone
| What | Result |
|---|---|
| Text reading in a process without network, English and Hindi | Three public DU notices and a made-up Hindi page, about 0.5 to 1.1 seconds a page. All last dates right |
| The reader process is really cut off | Opening a connection, looking up a name, reading and writing the app's files: all refused there. In the main process the same tries worked. The key store try failed in both, so it proves nothing |
| Add a PDF: choose, seal, read, look, save, open | Works |
| Photo inside the app | Works. In the dark it asks for more light, and says that no words were found |
| Crop, closing the app half-way, going on with the draft, cancel | Works |
| Text from the share menu | Arrives and waits. Adding it from there was not run |
| Made-up hostel notice | Finds the wrong weekday and the missing Annexure B, keeps every exception with its rule, and does nothing with "ignore previous instructions" |

PC: all package, app and script tests pass.

## How ML Kit was made to run there
It failed three times in the isolated process, each for another reason: its parts are found through the package manager (named by hand now), it wants a settings file and counts its use (settings in memory, and that thread's failure is ignored), and it asks Android's neural network service for accelerators, which crashes on the refusal (`no_accelerators.c` answers that there are none). The start-up provider and Google's upload backend are also taken out of the app.

## Not tested
- A PDF or photo shared from another app. The shell could not hand over a file, so only text was tried. Android's photo picker.
- App lock on while a file is being chosen, or while a page is read. The code keeps the file waiting and drops late results; only PC tests cover it.
- A large PDF, 40 pages, very large photos, a hot phone, Android 11 to 15. A photo of a real paper in good light.
- Measured network traffic. What is shown is that the reader process cannot open a connection.
- Hidden PDF text: this phone gave none for the DU notices, so the app says "Read from the picture only".
- Accuracy on unseen papers. **No accuracy figure may be claimed.**
- An install over the pilot app, and listening to a recording in the merged build. Phase 4 was merged on 30 December 2026: all tests pass, and on the phone the reader check, a saved paper and the demo case with its Listen button open.

## Known limits
- The Latin reader does not know "₹" (it read ₹500 as 7500). Where the Hindi reader is sure and the rest of the number is the same, its reading is used.
- Hindi lines are often seen by the Hindi reader only. They count as read when it is sure of every number and deciding word.
- Settings do not yet show how much storage papers use.

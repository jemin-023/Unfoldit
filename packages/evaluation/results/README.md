# Results

Only `node scripts/evaluate.ts score <study> <folder> --write` and `node scripts/approval-study.ts --write` put files here: one `.json` and one `.md` for each study, once, and only when every planned run is there. A study without a file here was not run.

## What the approvals result does not say

It was run on a PC, on the app's own rules and store, with a stand-in for the mail app. The 32 cases were written by the same side that wrote the code, so they are not independent. It does not show what a real mail app does on a real phone. That is checked by hand, and the list is in [docs/signoff/phase-14.md](../../../docs/signoff/phase-14.md).

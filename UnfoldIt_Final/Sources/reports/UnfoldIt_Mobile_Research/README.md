# UnfoldIt mobile research

[Read the 22-page report](Mobile_research.pdf) or [open the editable Markdown](Mobile_research.md). The report covers recovery and theft on pages 3–6, storage and retrieval on pages 7–10, and scheduling, compute and evaluation on pages 11–17. The source register starts on page 18.

Open [Planner.html](Planner.html) in a browser to vary the library size, recovery options, delivery schedule and public monitoring workload. It requires no network. It cannot determine whether a real backup is safe. Battery settings define a budget, not a predicted drain.

## Reproduce the measurements

Use Python 3.10+ in this folder. The code uses only the standard library.

- Run `python lab.py` to repeat the SQLite model, synthetic week and six invariant examples. Leave about 250 MiB free for transient files. Compare with [results.json](results.json). Timings, sizes and query plans may vary with machine and SQLite version. The unencrypted test database is temporary and only accepts generated test data.
- Run `python routing.py` to repeat the mixed schedules. Inside the original NSUT folder the script also reads `research_notes/Unique research ideas for notice agents/pilot/notices.json`. Outside that workspace it reports that the original input is unavailable. [routing_results.json](routing_results.json) contains the saved output of both candidate selection variants and the scheduling test.

The scheduling model counts minutes with a successful scheduled check or a delivered signal. Multiple events within the same minute can share a session. Individual alerts, delivery losses and outage intervals are synthetic. The quantities do not measure radio activation, actual upload traffic or device energy.

This package contains research and prototypes only. It does not implement encrypted backups, interact with accounts, monitor real sources, or provide production security or battery guarantees.

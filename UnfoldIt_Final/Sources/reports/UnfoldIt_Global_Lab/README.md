# UnfoldIt research lab

Start with [the research report](UnfoldIt_Research.pdf) or its [editable Markdown](Research.md). Pages 10–17 cover technical design, page 18 the experiments and pages 19–22 the comparison and build plan.

Open [Replay.html](Replay.html) locally. Apply the UK correction, vary the threshold, then hide the group label. The evidence mapping is hand-coded. Only the optional source link uses the web.

## Reproduce the findings

Use Python 3.10 or later, with no additional packages. From this folder run `python replay.py` and compare with [the saved output](replay_output.txt). In the original NSUT workspace run `python audit.py` to reproduce [the annotation audit](audit_output.txt). The audit reads the original project by relative path. A standalone copy of this folder does not include those original input files.

## Run a future pilot

[Cases.jsonl](Cases.jsonl) contains 24 development scenarios. These are proposed tests, separate from the executed scripts. They are already visible to developers and should never enter a blind holdout. The international scenarios paraphrase specific source constraints and add fictional events. The outcomes concern system behavior only.

1. Give each system the same goal and initial evidence. Then reveal the event. Keep expected, preserve and fail fields hidden. Use archived or simulated inputs, with all actions sandboxed.
2. Have two reviewers independently mark whether the expected behavior occurred, the protected information survived and the forbidden behavior was avoided. Record disagreements before adjudication. Count a pass only when all three conditions hold.
3. Save case ID, system version, input version, timestamps, requests for evidence, disclosed fields, actions and final state. Compare coverage and active time separately. For matched testing, give each agent the same public sources, permissions and tool access.
4. Use new document families for the locked trial. The 24 scenarios are specifications, not a downloaded dataset or an automated accuracy test.

The scripts and offline demonstration do not call any model, read a camera or execute a submission. No user study or mobile hardware trial was performed.

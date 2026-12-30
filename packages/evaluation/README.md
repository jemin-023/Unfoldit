# Evaluation

The rules, the guides and the scoring of the studies in chapter 17. Nothing of this is in the app.

| Place | What it is |
|---|---|
| [protocol/protocol.md](protocol/protocol.md), `protocol/studies.json` | The rules and the numbers, locked before any data |
| [protocol/materials](protocol/materials/running-a-study.md) | Guides for the study leader, the graders and the people who take part |
| `src` | Statistics and scoring |
| `lock.json` | The digests of all of the above, and every amendment with its reason |
| `register.json` | Which cases are development data, and the digests of the holdout |
| [results](results/README.md) | What came out. A study without a file there was not run |

Start with `node scripts/evaluate.ts status`.

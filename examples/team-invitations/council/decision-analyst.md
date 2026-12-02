---
council: architecture
member: decision-analyst
round: 3
option: A
vote: reject
confidence: 0.6
---

Rationale: A avoids a database read on the hot path and fits a future multi-region setup without replication of invitation state.
Risks: Revocation for A requires a denylist; acceptable if revocation is rare.

---
council: architecture
member: software-architect
round: 3
option: B
vote: approve
confidence: 0.8
---

Rationale: B is revocable and single-use with no new infrastructure; A needs a denylist to revoke, which recreates state.
Risks: Database lookup per acceptance — negligible at expected volume.

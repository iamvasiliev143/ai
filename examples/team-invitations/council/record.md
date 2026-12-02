# Council record: architecture

Outcome: **CONSENSUS** · support 0.84 (threshold 0.67) · voting 5/5 (quorum 4)

Recommendation: Recommend the leading option, with the listed conditions.

## Positions

| Member | Option | Vote | Confidence | Rationale |
| --- | --- | --- | ---: | --- |
| `backend-engineer` | B | approve | 0.75 | B is straightforward to implement and test with the existing database and transaction model. |
| `decision-analyst` | A | reject | 0.6 | A avoids a database read on the hot path and fits a future multi-region setup without replication of invitation state. |
| `security-architect` | B | conditional | 0.85 | Opaque tokens leak nothing and can be revoked; hashing protects against database leaks. |
| `software-architect` | B | approve | 0.8 | B is revocable and single-use with no new infrastructure; A needs a denylist to revoke, which recreates state. |
| `sre` | B | approve | 0.7 | B adds one table, no key management or rotation runbooks; A would need signing key rotation procedures. |

## Option weights

- B: 3.1 (leading)
- A: 0.6

## Conditions

- `security-architect`: Hash with SHA-256 and compare in constant time; unique index on the hash; single use enforced in the same transaction as membership creation.

## Vetoes

- none

## Dissent

- `decision-analyst` (reject, option A): A avoids a database read on the hot path and fits a future multi-region setup without replication of invitation state.

## Human decision

Approver: Architecture owner. Decision: ____ (approve / amend / reject). Date: ____.


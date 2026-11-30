# Councils

Major decisions are never made by a single agent. A council is a fixed group of agents that deliberates on one class of decisions and produces a **recommendation** with recorded dissent; a human makes the final decision. The procedure — [debate and consensus](debate-and-consensus.md); the method — the [`council-deliberation` skill](../../.agents/skills/council-deliberation/SKILL.md); the tally — `npm run council -- tally`.

Which decisions need a council is defined in the [approval matrix](../../policies/approval-matrix.md). The machine-readable charters below live in [policies/councils.json](../../policies/councils.json) and are what the tally script enforces; this page explains them.

## Common rules

- **Facilitator:** `council-facilitator` frames the brief, runs the rounds and writes the record. It never votes.
- **Quorum:** the minimum number of members who cast a non-abstain vote. No quorum — no recommendation.
- **Threshold:** the share of confidence-weighted support needed for "consensus" (default ⅔).
- **Veto:** listed members can block a recommendation in their area; a veto is recorded and goes to the human as is.
- **Devil's advocate:** `failure-simulator` (or its fallback) attacks the leading option in round 2; it does not vote.
- **Inactive members:** replaced by their fallback agent, noted in the record.
- **Output:** a consensus record (`templates/council-record.md`) linked from the resulting ADR, standard or release record.

## Architecture Council

| Item | Value |
| --- | --- |
| Decides | New ADRs classified as major: storage, service boundaries, integration styles, new infrastructure, external services, data ownership, irreversible changes |
| Members | `software-architect` (lead), `solution-architect`, `staff-engineer`, `security-architect`, `sre`, the relevant `*-decision` agent, the affected domain engineer |
| Quorum | 4 |
| Threshold | 0.67 |
| Veto | `security-architect` on security-critical decisions |
| Human approver | Architecture owner |

## Engineering Council

| Item | Value |
| --- | --- |
| Decides | Engineering standards, cross-team practices, quality gate changes, tooling adopted organization-wide, technical debt budgets, consolidation of agents or skills |
| Members | `principal-engineer` (lead), `staff-engineer`, `tech-lead`, `engineering-manager`, `qa-engineer`, `developer-experience-engineer`, `agent-engineer` |
| Quorum | 4 |
| Threshold | 0.6 |
| Veto | — |
| Human approver | Head of engineering |

## Security Council

| Item | Value |
| --- | --- |
| Decides | Trust boundary changes, authentication and authorization models, new MCP servers or external skills, residual risks of medium and above, security exceptions, incident disclosure recommendations |
| Members | `security-architect` (lead), `security-reviewer`, `application-security-engineer`, `privacy-specialist`, `iam-specialist`, `compliance-engineer` |
| Quorum | 3 |
| Threshold | 0.75 |
| Veto | `security-architect`, `privacy-specialist` |
| Human approver | Security owner |

## Release Council

| Item | Value |
| --- | --- |
| Decides | Go/no-go for releases, release freezes when the error budget is exhausted, waivers of failing gates, emergency release of hotfixes |
| Members | `release-manager` (lead), `release-validator`, `sre`, `qa-engineer`, `security-reviewer`, `product-manager` |
| Quorum | 4 |
| Threshold | 0.67 |
| Veto | `release-validator` on failing required gates; `sre` on exhausted error budget |
| Human approver | Release owner |

## Lightweight path

For a decision that is in a council's area but is clearly reversible and local (a "two-way door"), the lead member may run a **single-round** council: blind positions, tally, record. The record states that the lightweight path was used; any member can escalate it to the full procedure.

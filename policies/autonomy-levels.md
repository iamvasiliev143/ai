# Autonomy levels

What an agent may do without asking. The target operating model is: **everything except product vision and final approval is delegated to agents** — but delegation grows with evidence (evals, KPIs), not by default.

## Levels

| Level | Name | The agent may | Typical examples |
| --- | --- | --- | --- |
| L0 | Advise | Read, analyse, report. No file changes. | Reviewers, auditors, decision agents, researcher, council facilitator |
| L1 | Draft | Change files in its zone in a branch; a human or agent reviews before anything merges | Documents, ADR drafts, test plans, prompts |
| L2 | Implement | Implement task cards end to end in a worktree, open PRs, fix review findings | Engineering, QA, DevOps (IaC as code only) |
| L3 | Coordinate | Assign task cards to agents, run workflows and councils, open issues within the task | `delivery-manager`, `council-facilitator`, orchestrating session |
| L4 | Operate | Act on shared environments | **Not granted to agents.** Production, releases, payments, external communication — humans only |

## Defaults

- Read-only agents (`readonly: true`) are L0 regardless of task.
- Edit agents start at L2 in their zone; L3 only for coordinating roles.
- No agent has L4. Agents prepare (plans, commands, runbooks, release packages); humans execute.

## Never without a human

- Product vision, strategy, roadmap commitments, spending and purchases.
- Accepting an ADR, a standard or a policy; accepting residual risk of medium and above.
- Merging to `main`, releasing, deploying, changing production data or configuration.
- Granting permissions, connecting MCP servers, adding external skills or dependencies.
- Publishing or sending anything outside the repository on behalf of the team.

## Raising autonomy

Autonomy for an agent or task type rises only on evidence: eval pass rate on reference tasks, `first-pass-acceptance` and `defect-escape-rate` over a period (definitions — [metrics](../docs/organization/metrics.md)). The proposal goes through the Engineering Council and a human approves it. Autonomy is lowered immediately after an incident caused by agent action, pending review.

---
name: finops
description: Cloud financial operations — cost allocation and tagging, showback, unit economics, budgets and anomaly detection, rightsizing, commitments (savings plans, reservations), spot usage, storage lifecycle, data transfer costs, AI/token spend. Use to understand or reduce cloud and model spend (FinOps, cloud cost, rightsizing, savings plans, unit cost).
metadata:
  category: cloud
---

# FinOps

## Purpose

Make spend visible, attributable and proportional to value.

**Use when:** cost reviews, anomalies, optimization.

**Not for:** purchasing decisions (humans).

## Inputs

- Billing data, utilization metrics.

## Outputs

- Cost report, savings opportunities with risk.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "finops"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Allocate.** Tag coverage; allocate shared costs.
   Done when unallocated spend below agreed share.
2. **Unit cost.** Cost per request/tenant/order.
   Done when unit metric trended.
3. **Optimize.** Rightsize, schedule non-prod, lifecycle storage, reduce egress.
   Done when each saving quantified with risk.
4. **Govern.** Budgets and anomaly alerts per owner.
   Done when alerts route to owners.

## Best practices

- Optimize after measuring utilization over representative periods.
- Commitments only for stable baselines.

## Common mistakes

- Cutting capacity below peak.
- Ignoring data transfer.

## Example

NAT egress anomaly fixed with VPC endpoints; non-prod scheduled off nights: -31% monthly.

## Reusable prompt

```text
Apply the FinOps skill (.agents/skills/finops/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Analyse spend, compute unit costs and propose quantified savings with risks.
Return: Cost report, savings opportunities with risk..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

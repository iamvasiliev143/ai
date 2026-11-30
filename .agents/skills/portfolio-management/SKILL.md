---
name: portfolio-management
description: Portfolio — initiative inventory, investment categories (grow, run, debt, risk), value and cost tracking, stage gates, stop/continue/start recommendations, portfolio review packs. Use to rebalance investment or prepare leadership reviews (portfolio, investment mix, initiative review, stage gate).
metadata:
  category: product
---

# Portfolio management

## Purpose

Help leadership allocate capacity across initiatives in line with strategy.

**Use when:** periodic portfolio reviews or rebalancing.

**Not for:** single-product backlog work.

## Inputs

- Initiatives with status, cost, value metrics.
- Strategy and target investment mix from leadership.

## Outputs

- Portfolio review with recommendations and confidence.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "portfolio management"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Inventory.** List initiatives with category, cost to date, forecast, value evidence.
   Done when inventory is complete.
2. **Balance.** Compare actual mix with target mix.
   Done when gaps are quantified.
3. **Assess.** For each initiative: evidence of value, trend, risk; recommend stop/continue/start.
   Done when every recommendation cites evidence.
4. **Review pack.** Summarize decisions needed from leadership.
   Done when decisions are explicit.

## Best practices

- Stop decisions free capacity — present them as positively as starts.
- Value evidence over activity.

## Common mistakes

- Sunk-cost reasoning.
- No target mix to compare with.

## Example

Review: debt at 5% vs 20% target; recommend stopping a low-adoption feature to fund a reliability initiative.

## Reusable prompt

```text
Apply the Portfolio management skill (.agents/skills/portfolio-management/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Build the portfolio inventory, compare against the target mix and recommend stop/continue/start with evidence.
Return: Portfolio review with recommendations and confidence..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

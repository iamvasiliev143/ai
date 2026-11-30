---
name: technical-debt-management
description: Technical debt — identifying and classifying debt (deliberate/inadvertent), interest estimation (cost of delay, incident and change cost), hotspot analysis, debt register, budgets, paydown planning and tracking. Use to inventory or prioritize technical debt (tech debt, debt register, hotspots, interest).
metadata:
  category: engineering-excellence
---

# Technical debt management

## Purpose

Make debt visible and pay it where interest is highest.

**Use when:** planning and periodic reviews.

**Not for:** performing refactors.

## Inputs

- Code metrics, git history, incidents, feedback.

## Outputs

- Debt register entries, prioritized paydown plan.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "technical debt management"` for prior decisions, patterns and anti-patterns.
- [Debt register](../../../project-brain/context/tech-debt-register.md)

## Steps

1. **Find.** Hotspots, recurring incidents, slow areas.
   Done when candidates evidenced.
2. **Estimate.** Interest: extra time per change, incident cost, risk.
   Done when interest stated.
3. **Prioritize.** Interest vs cost to fix.
   Done when ranking justified.
4. **Track.** Budget and progress in planning.
   Done when paydown visible.

## Best practices

- Pay debt where you are working anyway.
- Record deliberate debt with an ADR or note.

## Common mistakes

- Debt lists without interest.
- Separate "debt sprints" only.

## Example

`pricing/` hotspot: 9 of 14 bugs, +40% change time; ranked first.

## Reusable prompt

```text
Apply the Technical debt management skill (.agents/skills/technical-debt-management/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Identify debt with evidence, estimate interest, prioritize and propose a paydown plan.
Return: Debt register entries, prioritized paydown plan..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

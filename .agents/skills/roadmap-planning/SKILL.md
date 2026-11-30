---
name: roadmap-planning
description: Roadmaps — outcome-based roadmap (now/next/later), linking initiatives to goals and metrics, dependency and capacity awareness, confidence levels, roadmap communication and change. Use to propose or update a product or technical roadmap (roadmap, now next later, outcomes, OKR alignment, planning horizon).
metadata:
  category: product
---

# Roadmap planning

## Purpose

Express what we will achieve and why, in a form that survives contact with reality.

**Use when:** quarterly planning, strategy changes, or when the backlog needs a direction.

**Not for:** sprint-level planning (`agile-ceremonies`) or task breakdown (`delivery-planning`).

## Inputs

- Vision and goals from the human owner.
- Capacity, dependencies, tech debt register.
- Outcome metrics.

## Outputs

- Roadmap (now/next/later) with outcomes, owners and confidence.
- Change log of roadmap decisions.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "roadmap planning"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Goals.** Restate goals as measurable outcomes approved by the owner.
   Done when every outcome has a metric.
2. **Initiatives.** Map initiatives to outcomes; drop those mapping to none.
   Done when each initiative serves an outcome.
3. **Horizons.** Place in now/next/later by value, dependencies and capacity; "now" is committed, "later" is directional.
   Done when capacity covers "now".
4. **Communicate.** Publish with confidence levels and what would change the plan.
   Done when stakeholders can see trade-offs.

## Best practices

- Outcomes over outputs.
- Reserve capacity for debt and unplanned work explicitly.
- Date only what is committed.

## Common mistakes

- Feature lists with dates disguised as a roadmap.
- No capacity check.
- Never revisiting the roadmap.

## Example

Goal: reduce churn by improving onboarding. Now: guided setup, invite flow. Next: templates. Later: in-app coaching. Each with metric (activation rate) and confidence.

## Reusable prompt

```text
Apply the Roadmap planning skill (.agents/skills/roadmap-planning/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Draft a now/next/later roadmap from the goals, mapping initiatives to measurable outcomes with confidence and capacity notes.
Return: Roadmap (now/next/later) with outcomes, owners and confidence.; Change log of roadmap decisions..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

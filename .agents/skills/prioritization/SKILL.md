---
name: prioritization
description: Prioritization methods — RICE, WSJF (cost of delay / job size), MoSCoW, Kano, value vs effort; making assumptions explicit; balancing features, debt and risk. Use to order a backlog, choose between initiatives or justify a priority call (prioritization, RICE, WSJF, cost of delay, MoSCoW, value vs effort).
metadata:
  category: product
---

# Prioritization

## Purpose

Order work by value and urgency transparently so the owner can make and defend priority calls.

**Use when:** ordering backlogs, roadmaps or debt items.

**Not for:** making the final call — the owner decides.

## Inputs

- Candidate items with value hypotheses.
- Effort estimates, risk, deadlines.

## Outputs

- Ranked list with method, scores and assumptions.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "prioritization"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Method.** Pick a method fitting the decision: RICE for features, WSJF for flow, MoSCoW for a fixed release.
   Done when the method is stated with why.
2. **Score.** Score each item; record the assumption behind each number.
   Done when every score has an assumption.
3. **Sanity.** Check results against strategy and dependencies; adjust and explain overrides.
   Done when overrides are explicit.
4. **Present.** Show ranking, top uncertainties and what would change it.
   Done when the owner can decide in one read.

## Best practices

- Include cost of delay — urgency matters as much as value.
- Compare debt items with the same method as features.

## Common mistakes

- Precise scores from imprecise guesses.
- HiPPO overrides without a note.

## Example

WSJF on 6 items: compliance fix tops due to a fixed regulatory date despite low user value.

## Reusable prompt

```text
Apply the Prioritization skill (.agents/skills/prioritization/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Rank the items with the most fitting method, show scores with assumptions and the uncertainties that could change the order.
Return: Ranked list with method, scores and assumptions..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

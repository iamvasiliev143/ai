---
name: agile-ceremonies
description: Scrum and Kanban practice for agent teams — sprint planning, daily sync summaries from task states, review, retrospective, Definition of Ready/Done, WIP limits, flow metrics (throughput, cycle time, aging WIP). Use to run or summarize ceremonies or tune flow (scrum, kanban, sprint, standup, retrospective, WIP, flow metrics).
metadata:
  category: delivery
---

# Agile ceremonies

## Purpose

Keep a steady, visible flow of work with short feedback loops and continuous improvement.

**Use when:** running iterations or improving flow.

**Not for:** backlog content (`backlog-management`).

## Inputs

- Task board states, capacity, sprint goal.

## Outputs

- Ceremony records with decisions and actions; flow metrics.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "agile ceremonies"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Plan.** Select items meeting Definition of Ready up to capacity; state the sprint goal.
   Done when the plan fits capacity.
2. **Sync.** Summarize daily from states: moved, blocked, aging items.
   Done when every blocker has an owner.
3. **Review.** Demonstrate done items with evidence against Definition of Done.
   Done when acceptance is recorded.
4. **Retro.** What helped, what hurt, one to three actions with owners.
   Done when actions are tracked.

## Best practices

- Limit WIP to finish more.
- Watch aging WIP, not just counts.

## Common mistakes

- Ceremonies without outcomes.
- Retro actions nobody tracks.

## Example

Sync summary: 3 items aging in review > 2 days; WIP limit of 4 proposed; `code-reviewer` activation suggested.

## Reusable prompt

```text
Apply the Agile ceremonies skill (.agents/skills/agile-ceremonies/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Produce the ceremony record from the board state: progress, blockers with owners, flow metrics and actions.
Return: Ceremony records with decisions and actions; flow metrics..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

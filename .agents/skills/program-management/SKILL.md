---
name: program-management
description: Programs spanning several projects or repositories — dependency mapping, integrated milestones, critical chain, interface agreements between teams, program RAID, program status. Use when multiple projects must land together (program, cross-team dependencies, integration milestones, multi-repo).
metadata:
  category: product
---

# Program management

## Purpose

Make several projects arrive at a shared outcome by managing what connects them.

**Use when:** multi-project initiatives and shared platform changes.

**Not for:** planning inside a single project.

## Inputs

- Project plans, interfaces between them, program goal.

## Outputs

- Dependency map, integrated plan, program status.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "program management"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Map.** List dependencies between projects with owner and needed-by date.
   Done when every dependency has an owner.
2. **Integrate.** Build integrated milestones and the critical chain.
   Done when conflicts are visible.
3. **Agree.** Record interface agreements (contracts, dates) between projects.
   Done when each interface has a signed-off contract.
4. **Track.** Report program status focused on dependencies.
   Done when red dependencies have actions.

## Best practices

- Contracts first, then parallel work.
- Track dependencies, not tasks.

## Common mistakes

- Re-planning inside projects from the program level.
- Untracked informal dependencies.

## Example

Three projects depend on a new auth service; program plan sequences token exchange first and tracks it as the critical chain.

## Reusable prompt

```text
Apply the Program management skill (.agents/skills/program-management/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Map cross-project dependencies, build the integrated milestone plan with the critical chain, and list interface agreements needed.
Return: Dependency map, integrated plan, program status..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

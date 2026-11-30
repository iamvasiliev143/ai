---
name: developer-experience
description: Developer experience — inner-loop speed (setup, build, test), tooling and scripts, generators and templates, repository ergonomics for humans and agents, onboarding time, DX surveys and metrics (SPACE/DevEx). Use to make development faster and smoother (developer experience, DX, tooling, build speed, onboarding).
metadata:
  category: engineering-excellence
---

# Developer experience

## Purpose

Shorten feedback loops and remove friction for humans and agents.

**Use when:** slow setup/builds, onboarding friction, tooling gaps.

**Not for:** product features.

## Inputs

- Timings, feedback, audit findings.

## Outputs

- Improvements with before/after timings.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "developer experience"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Measure.** Setup time, build/test time, CI time, onboarding time.
   Done when baseline recorded.
2. **Find friction.** Survey and observe; rank pains.
   Done when top pains listed.
3. **Improve.** Scripts, caching, generators, docs.
   Done when changes small and reversible.
4. **Verify.** Measure again.
   Done when improvement shown.

## Best practices

- One command to set up, one to check.
- Generators encode standards.

## Common mistakes

- Tooling nobody asked for.
- Claims without timings.

## Example

Setup 2 h → 12 min with `npm run setup:ai` and preflight checks.

## Reusable prompt

```text
Apply the Developer experience skill (.agents/skills/developer-experience/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Measure the inner loop, rank friction points and implement improvements with before/after timings.
Return: Improvements with before/after timings..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

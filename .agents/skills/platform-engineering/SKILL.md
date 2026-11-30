---
name: platform-engineering
description: Internal developer platforms — platform as a product, golden paths, service templates, self-service environments, platform APIs, paved-road vs freedom, adoption metrics, platform team interfaces. Use to design or build internal platform capabilities (platform engineering, IDP, golden path, service template, self-service).
metadata:
  category: infrastructure
---

# Platform engineering

## Purpose

Make the right way the easy way for product teams.

**Use when:** repeated infrastructure work across teams.

**Not for:** one-off infrastructure.

## Inputs

- Team pain points, DX metrics, current tooling.

## Outputs

- Golden path specs, templates, adoption plan.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "platform engineering"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Discover.** Find repeated toil and friction with data.
   Done when top pains are ranked.
2. **Design.** Define golden path: template, pipeline, observability, security defaults.
   Done when path covers a full service lifecycle.
3. **Build.** Ship self-service with docs; measure time-to-first-deploy.
   Done when metric baseline exists.
4. **Adopt.** Migrate early adopters; collect feedback.
   Done when adoption is tracked.

## Best practices

- Treat the platform as a product with users.
- Paved, not mandated.

## Common mistakes

- Building platform features nobody asked for.
- No escape hatches.

## Example

Service template with pipeline, OTel and health checks; time to first deploy 3 days → 40 minutes.

## Reusable prompt

```text
Apply the Platform engineering skill (.agents/skills/platform-engineering/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Identify repeated friction, define the golden path and measure adoption.
Return: Golden path specs, templates, adoption plan..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

---
name: dependency-management
description: Dependencies — necessity and alternatives, health (maintenance, bus factor), license compatibility, vulnerability and freshness tracking, lockfiles, update cadence (Renovate/Dependabot), batching minors, major upgrades with changelog review and codemods, removing unused packages. Use when adding, upgrading or auditing dependencies (dependencies, upgrade, npm, lockfile, license, Renovate).
metadata:
  category: engineering-excellence
---

# Dependency management

## Purpose

Keep dependencies few, healthy, licensed and current.

**Use when:** adding, upgrading, auditing packages.

**Not for:** supply chain provenance (`supply-chain-security`).

## Inputs

- Manifests, lockfiles, advisories.

## Outputs

- Upgrade PRs, dependency review, freshness report.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "dependency management"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Need.** For new packages: is it needed, alternatives, ADR?
   Done when justification recorded.
2. **Health.** Maintenance, license, vulnerabilities, size, transitive deps.
   Done when risks listed.
3. **Upgrade.** Read changelogs; codemods; test.
   Done when breaking changes handled.
4. **Prune.** Remove unused and duplicate packages.
   Done when inventory shrinks or holds.

## Best practices

- Automate minor/patch updates with grouped PRs.
- Lockfiles committed and verified in CI.

## Common mistakes

- Adding a package for one function.
- Ignoring transitive vulnerabilities.

## Example

Renovate groups weekly minors; quarterly majors with changelog review; 14 unused packages removed.

## Reusable prompt

```text
Apply the Dependency management skill (.agents/skills/dependency-management/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Assess, upgrade or prune the dependencies with changelog review, license and vulnerability checks.
Return: Upgrade PRs, dependency review, freshness report..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

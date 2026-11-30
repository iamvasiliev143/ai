---
name: compatibility-testing
description: Compatibility — supported browser/device/OS matrix, prioritization by usage, cloud device farms, backward compatibility of APIs with old clients, data and file format compatibility, locale, timezone and RTL variants. Use to verify support claims (compatibility, browser matrix, devices, backward compatibility, i18n).
metadata:
  category: quality
---

# Compatibility testing

## Purpose

Verify the product works where we claim it works.

**Use when:** releases and platform changes.

**Not for:** deciding the support policy (owner).

## Inputs

- Support matrix, usage data.

## Outputs

- Matrix results and platform defects.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "compatibility testing"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Matrix.** Confirm matrix with owner; weight by usage.
   Done when matrix approved.
2. **Run.** Automate where possible; spot-check manually.
   Done when every cell has a result.
3. **Skew.** Test old clients against new API.
   Done when old clients pass.
4. **Report.** Defects per platform.
   Done when report complete.

## Best practices

- Include locale/timezone edge cases.
- Test the oldest supported mobile version.

## Common mistakes

- Testing only the latest browser.
- Ignoring version skew.

## Example

Safari 17 date input failure and app v4.2 enum crash found before release.

## Reusable prompt

```text
Apply the Compatibility testing skill (.agents/skills/compatibility-testing/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Run the support matrix and backward-compatibility checks and report platform defects.
Return: Matrix results and platform defects..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

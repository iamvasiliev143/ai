---
name: accessibility
description: Accessibility — WCAG 2.2 AA, semantic HTML and ARIA only when needed, keyboard operability and focus management, accessible names and errors, contrast, motion, screen reader testing, automated checks (axe) in CI, accessibility statements. Use to build or test accessible UIs (accessibility, a11y, WCAG, ARIA, keyboard, screen reader).
metadata:
  category: quality
---

# Accessibility

## Purpose

Make the product usable by everyone and verifiable against WCAG.

**Use when:** UI implementation and testing.

**Not for:** visual design decisions.

## Inputs

- Screens, components, target level.

## Outputs

- Accessible implementation or audit with WCAG references.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "accessibility"` for prior decisions, patterns and anti-patterns.
- [Accessibility standard](../../../standards/accessibility.md)

## Steps

1. **Semantics.** Native elements first; ARIA to fill gaps.
   Done when roles and names correct.
2. **Keyboard.** Everything operable; visible focus; logical order; focus management in dialogs.
   Done when keyboard-only pass.
3. **Perception.** Contrast, text alternatives, error identification.
   Done when automated checks clean.
4. **Verify.** Screen reader pass on key flows.
   Done when findings cite WCAG criteria.

## Best practices

- axe in component and E2E tests.
- Announce async changes with live regions.

## Common mistakes

- `div` buttons.
- Placeholder as label.

## Example

Signup: associated errors (3.3.1), focus to first error (2.4.3), contrast fix (1.4.3).

## Reusable prompt

```text
Apply the Accessibility skill (.agents/skills/accessibility/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Implement or audit the UI against WCAG 2.2 AA with keyboard and screen reader checks.
Return: Accessible implementation or audit with WCAG references..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

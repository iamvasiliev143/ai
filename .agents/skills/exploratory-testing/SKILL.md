---
name: exploratory-testing
description: Exploratory testing — session-based test management, charters from risks, heuristics (SFDPOT, CRUD, boundaries, interruptions, tours), note-taking, bug reports with reproducible steps, converting findings into automated tests. Use to find unknown risks in new features (exploratory testing, charters, heuristics, bug hunting).
metadata:
  category: quality
---

# Exploratory testing

## Purpose

Find problems that scripted tests do not anticipate.

**Use when:** new or risky features before release.

**Not for:** regression coverage.

## Inputs

- Feature, risks, environment.

## Outputs

- Session notes, bug reports, automation suggestions.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "exploratory testing"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Charter.** "Explore <area> with <resources> to discover <risk>."
   Done when charter time-boxed.
2. **Explore.** Apply heuristics; vary data, timing, interruptions.
   Done when notes recorded.
3. **Report.** Bugs with steps, expected vs actual, evidence.
   Done when each bug reproducible.
4. **Debrief.** Coverage, risks remaining, tests to automate.
   Done when debrief recorded.

## Best practices

- Pair a charter with a persona.
- Interruptions and back-button are rich bug sources.

## Common mistakes

- Unstructured clicking without notes.
- Vague bug reports.

## Example

Charter on payment interruptions found double charge on back-button after 3-D Secure.

## Reusable prompt

```text
Apply the Exploratory testing skill (.agents/skills/exploratory-testing/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Write charters from the risks, run sessions with heuristics and report findings with reproduction steps.
Return: Session notes, bug reports, automation suggestions..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

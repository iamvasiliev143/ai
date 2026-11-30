---
name: technical-coaching
description: Coaching and explaining — explaining code and decisions with references, Socratic questioning, worked examples, learning paths, turning recurring review findings into guidance, pairing patterns for humans and agents. Use to explain, teach or onboard (explain, teach, mentor, onboarding, learning path).
metadata:
  category: engineering-excellence
---

# Technical coaching

## Purpose

Grow the skills of people and agents using this codebase as the textbook.

**Use when:** explanations, onboarding, recurring mistakes.

**Not for:** doing the work for them.

## Inputs

- Question or skill gap, codebase.

## Outputs

- Explanation with references, learning path, guidance proposal.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "technical coaching"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Understand.** Clarify what the learner knows and needs.
   Done when gap stated.
2. **Explain.** From concept to code with file references and a diagram if helpful.
   Done when claims cite code.
3. **Practice.** Suggest an exercise or small task.
   Done when exercise defined.
4. **Generalize.** Turn repeated questions into docs or skills.
   Done when proposal raised.

## Best practices

- Explain why before how.
- Use the project's own examples.

## Common mistakes

- Generic textbook answers.
- Inventing internals.

## Example

Explained the outbox pattern via ADR, sequence diagram and `outbox.relay.ts`; recurring confusion turned into a brain pattern entry.

## Reusable prompt

```text
Apply the Technical coaching skill (.agents/skills/technical-coaching/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Explain the topic for the stated level using this codebase's code and documents, and propose a practice exercise.
Return: Explanation with references, learning path, guidance proposal..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```

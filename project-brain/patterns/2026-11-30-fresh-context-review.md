---
type: pattern
title: Fresh-context independent review
status: active
date: 2026-11-30
owner: agent-engineer
tags: [review, independence, agents]
review_by: 2027-05-30
---

# Fresh-context independent review

## Context

An agent reviews the work of another agent.

## Pattern

The reviewer runs in a new session and receives only the task card, the acceptance criteria, the diff and links to the relevant ADRs and standards — never the author's conversation. The reviewer is read-only and returns a report with severity, location and scenario per finding.

## When not to use

Never skipped for merges; pairing during implementation is allowed but does not replace the review.

## Sources

- [independent-code-review skill](../../.agents/skills/independent-code-review/SKILL.md)
- [Reviewer prompt](../../prompts/review/fresh-context.md)

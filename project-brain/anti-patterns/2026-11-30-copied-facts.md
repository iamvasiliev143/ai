---
type: anti-pattern
title: The same fact copied into several documents
status: active
date: 2026-11-30
owner: documentation-curator
tags: [documentation, single source, knowledge]
review_by: 2027-05-30
---

# The same fact copied into several documents

## Symptom

A threshold, rule or command appears in a skill, a README and an agent profile; one copy gets updated, the others silently drift.

## Why it hurts

Agents load whichever copy they find first and act on stale facts with full confidence.

## Do instead

Keep the fact in its canonical document and link to it. Shared agent rules live in the agent preamble; templates in `templates/`; numbers in approved documents.

## Sources

- [CONTRIBUTING: documentation](../../CONTRIBUTING.md#documentation)
- [Agent preamble](../../.agents/agent-preamble.md)

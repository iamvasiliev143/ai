---
type: anti-pattern
title: Major decision made by a single agent
status: active
date: 2026-11-30
owner: council-facilitator
tags: [decisions, councils, architecture]
review_by: 2027-05-30
---

# Major decision made by a single agent

## Symptom

An ADR for storage, service boundaries or a new external service appears with one author and no council record; alternatives are thin; the "change nothing" option is missing.

## Why it hurts

A single agent is consistent with itself, not necessarily right. Hard-to-reverse choices then rest on one context window and one set of blind spots.

## Do instead

Classify the decision with the approval matrix; if it is major, run the council procedure (blind positions, critique, tally, recorded dissent) and send the record to the human owner.

## Sources

- [Approval matrix](../../policies/approval-matrix.md)
- [Councils](../../docs/organization/councils.md)

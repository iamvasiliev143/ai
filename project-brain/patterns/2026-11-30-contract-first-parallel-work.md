---
type: pattern
title: Contract-first parallel work
status: active
date: 2026-11-30
owner: delivery-manager
tags: [planning, contracts, parallel work, orchestration]
review_by: 2027-05-30
---

# Contract-first parallel work

## Context

Several agents (backend, frontend, QA) work on one feature at the same time.

## Pattern

Agree and commit the contract (OpenAPI, schema, event, interface) as the first task card. Only then start parallel cards, each with disjoint allowed files, all building and testing against the committed contract (mocks for the not-yet-built side). Contract changes after that point go through the contract card owner.

## When not to use

Exploratory spikes where the contract itself is the unknown — run the spike first.

## Sources

- [orchestration skill](../../.agents/skills/orchestration/SKILL.md)
- [new-feature workflow](../../workflows/new-feature.md)

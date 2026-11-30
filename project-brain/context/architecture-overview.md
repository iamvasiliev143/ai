---
type: context
title: Architecture overview
status: active
date: 2026-11-30
owner: knowledge-curator
tags: [architecture, c4, components]
review_by: 2027-05-30
---

# Architecture overview

## Summary

<One paragraph: the system's shape and its most important decisions.>

## Details

C4 container diagram (diagrams as code, per the `architecture-documentation` skill):

```mermaid
flowchart LR
  user([User]) --> web[Web app]
  web --> api[API]
  api --> db[(Database)]
```

| Container | Responsibility | Technology | ADR |
| --- | --- | --- | --- |
| <name> | <what it owns> | <stack> | <link> |

## Sources

- [ADR index](../../docs/adr/README.md)

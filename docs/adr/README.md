# Architecture decisions (ADR)

An ADR records a significant decision: context, options considered, the choice and its consequences. Format — per the `architecture-decisions` skill, document edits — per `documentation`.

## Rules

- File `docs/adr/NNNN-short-name.md`, numbers are consecutive starting at `0001` with no gaps (checked by `npm run check:docs`).
- Statuses: `proposed`, `accepted`, `superseded`, `deprecated`.
- An accepted ADR is never rewritten. In the old one only the status changes to `superseded` with a link to the replacement, or a line "Refined by: ADR NNNN" / "Partially superseded by: ADR NNNN" is added; the new one says "Refines: NNNN" / "Supersedes: NNNN". Fixing typos and broken links is allowed.
- A new ADR is added to the index below immediately.
- New dependencies, infrastructure, external services and MCP servers — only via an ADR.

## Template

```markdown
# NNNN. Short decision title

Status: proposed
Date: YYYY-MM-DD

## Context

What the problem is, which constraints and requirements apply; links to documents.

## Options

1. Option A — pros, cons, cost, risks.
2. Option B — …

## Decision

What was chosen and why.

## Consequences

What changes, what becomes harder, which checks and documents need updating.
```

## Index

| ADR | Title | Status |
| --- | --- | --- |
| — | No decisions yet | — |

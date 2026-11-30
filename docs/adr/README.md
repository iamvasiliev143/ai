# Architecture decisions (ADR)

An ADR records a significant decision: context, options considered, the choice and its consequences. Format — [ADR template](../../templates/adr.md); options analysis — [decision record](../../templates/decision-record.md); method — the `architecture-decisions` skill; document edits — `documentation`. Major decisions are prepared by a [council](../organization/councils.md) ([approval matrix](../../policies/approval-matrix.md)).

## Rules

- File `docs/adr/NNNN-short-name.md`, numbers are consecutive starting at `0001` with no gaps (checked by `npm run check:docs`). Scaffold: `npm run new -- adr "<title>"`.
- Statuses: `proposed`, `accepted`, `superseded`, `deprecated`. Only a human sets `accepted`.
- An accepted ADR is never rewritten. In the old one only the status changes to `superseded` with a link to the replacement, or a line "Refined by: ADR NNNN" / "Partially superseded by: ADR NNNN" is added; the new one says "Refines: NNNN" / "Supersedes: NNNN". Fixing typos and broken links is allowed.
- A new ADR is added to the index below immediately.
- New dependencies, infrastructure, external services and MCP servers — only via an ADR.

## Index

Decisions of this project. The framework's own decisions live separately in [framework ADRs](../framework/adr/README.md), so project numbering starts at `0001` and never collides with framework updates.

| ADR | Title | Status |
| --- | --- | --- |
| — | No decisions yet | — |

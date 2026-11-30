# Architecture decisions (ADR)

An ADR records a significant decision: context, options considered, the choice and its consequences. Format — [ADR template](../../templates/adr.md); options analysis — [decision record](../../templates/decision-record.md); method — the `architecture-decisions` skill; document edits — `documentation`. Major decisions are prepared by a [council](../organization/councils.md) ([approval matrix](../../policies/approval-matrix.md)).

## Rules

- File `docs/adr/NNNN-short-name.md`, numbers are consecutive starting at `0001` with no gaps (checked by `npm run check:docs`). Scaffold: `npm run new -- adr "<title>"`.
- Statuses: `proposed`, `accepted`, `superseded`, `deprecated`. Only a human sets `accepted`.
- An accepted ADR is never rewritten. In the old one only the status changes to `superseded` with a link to the replacement, or a line "Refined by: ADR NNNN" / "Partially superseded by: ADR NNNN" is added; the new one says "Refines: NNNN" / "Supersedes: NNNN". Fixing typos and broken links is allowed.
- A new ADR is added to the index below immediately.
- New dependencies, infrastructure, external services and MCP servers — only via an ADR.

## Index

The framework's own decisions (0001–0007) are `proposed` until the repository owner accepts them; a project adopting the template continues numbering after them.

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-ai-organization-architecture.md) | AI organization as canonical sources plus generated runtimes | proposed |
| [0002](0002-activation-profiles.md) | Activation profiles and fallback agents | proposed |
| [0003](0003-councils-and-consensus.md) | Councils and multi-agent consensus for major decisions | proposed |
| [0004](0004-project-brain.md) | Project Brain as a search layer over canonical knowledge | proposed |
| [0005](0005-quality-gates-runner.md) | Quality gates from one configuration | proposed |
| [0006](0006-no-default-mcp-servers.md) | No MCP servers by default | proposed |
| [0007](0007-runtime-layer.md) | Runtime layer: deterministic orchestration, LLM execution in agent runtimes | proposed |

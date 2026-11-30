# Planning templates

## Task card

```markdown
# <ID>. <Result in one sentence>

State: <per docs/agents.md, section "Task states">
Owner (agent): <name from docs/agents.md>. Responsible human: <role>.
Input: <specification, ADR, contract version>.
Acceptance matrix row: <number, if the project has a matrix>.

## Allowed files
- src/<module>/**

## Done when
- <observable result> — environment — evidence.

## Checks
- npm run check
- npm run check:docs (if documentation changed)
- npm run agents:check (if agents or skills changed)

## Independent review
code-reviewer; security-reviewer (authorization, secrets, external integrations, invariants); privacy-specialist (personal data).

## Dependencies
Blocked by: <ID or external: access, agreement, decision — addressee, deadline>. Unblocks: <ID>.
```

A card can be a GitHub Issue (fields are body sections, the state is a column in GitHub Projects) or a page in a Notion database (fields are properties). The project chooses the format.

## Dependency graph

```text
T-1 → T-2   (API contract before parallel work on client, server and tests)
EXT: access to the partner's test environment (addressee, deadline) → T-5
Critical path: T-1 → T-2 → T-5
```

## Status report

```markdown
## Status <date>

Done: <ID> — evidence.
In progress: <ID> — state, owner.
Blockers: <ID> — reason — to whom — decision needed.
Release risks: <risk> — impact — what we do.
Decisions needed from humans: <question> — to whom — deadline.
```

## Release checklist

- [ ] Release contents: build artifacts, migrations, configuration, procedure changes.
- [ ] Migrations and configuration are backward compatible, the rollback order is described and tested.
- [ ] The acceptance criteria the release closes have evidence per environment.
- [ ] Independent reports: code review, security review (if affected).
- [ ] Release notes and documentation are updated.
- [ ] The release decision was made by a human and recorded.
